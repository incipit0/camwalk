"""Measure conservative western tree crowns from aligned 1 m EA surfaces, entirely offline."""
import argparse
import gzip
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

import numpy as np
import pyproj
import rasterio
from rasterio.windows import Window
import shapely as s
from hydro import ROOT

sys.path.insert(0, str(ROOT / 'tools/heights'))
import survey

VEG = ROOT / 'client/src/three/vegetation'
FIRST = VEG / '.venv/TL4055.zip'
FIRST_HASH = 'fdaa5b1a466417f6999f8b0c587ea1d6b2e395da857a74c78fda41f12318eb08'
# British National Grid, including a margin around the complete street corridors.
LEFT, TOP, WIDTH, HEIGHT = 543860, 259100, 780, 1280


def checked(path):
    if not path.is_file():
        raise FileNotFoundError(f'Missing {path}. See tools/terrain/README.md for the offline inputs.')
    digest = FIRST_HASH if path == FIRST else survey.HASH[path.name]
    with path.open('rb') as stream:
        if hashlib.file_digest(stream, 'sha256').hexdigest() != digest:
            raise ValueError(f'Unexpected survey edition in {path}')


def sample(path):
    checked(path)
    with ZipFile(path) as archive:
        name, = [item for item in archive.namelist() if item.endswith('.tif')]
    with rasterio.open(f'zip://{path.as_posix()}!{name}') as src:
        i, j = src.index(LEFT, TOP)
        if (src.crs.to_epsg() != 27700 or src.res != (1, 1)
                or src.xy(i, j, offset='ul') != (LEFT, TOP)):
            raise ValueError(f'Unaligned survey {name}')
        data = src.read(1, window=Window(j, i, WIDTH, HEIGHT), masked=True)
        if data.shape != (HEIGHT, WIDTH) or np.ma.getmaskarray(data).any() or not np.isfinite(data.data).all():
            raise ValueError(f'Incomplete survey {name}')
        return data.data


def smooth(field, sigma):
    # Separable Gaussian filter within the crop. Discard edge cells below.
    kernel = np.exp(-0.5 * (np.arange(-7, 8, dtype='float32') / sigma) ** 2)
    kernel /= kernel.sum()
    for axis in (0, 1):
        field = np.apply_along_axis(np.convolve, axis, field, kernel, 'same')
    return field


def peaks(crown, gap):
    # A tall first return alone also selects roofs. Require many nearby
    # cells with a vertical separation between first and last returns.
    multi = (gap > 1.6) & (crown > 0)
    score = smooth(crown, 1.7)
    density = smooth(multi, 2.0)
    top = score
    for axis in (0, 1):
        top = np.lib.stride_tricks.sliding_window_view(top, 11, axis=axis).max(axis=-1)
    high = (score > 6.8) & (density >= .61)
    high[5:-5, 5:-5] &= score[5:-5, 5:-5] == top
    high[:14] = high[-14:] = high[:, :14] = high[:, -14:] = False
    # Use the same 16 radial cuts and height-dependent radius caps as
    # the central canopy survey. Stop after a second gap on each ray.
    angle, d = np.mgrid[0:2*np.pi:16j, 1:13]
    di, dj = np.rint(np.sin(angle)*d).astype(int), np.rint(np.cos(angle)*d).astype(int)
    for i, j in np.argwhere(high):
        local = np.s_[i-3:i+4, j-3:j+4]
        if (np.count_nonzero(gap[local] > 4) < 26
                or np.count_nonzero(multi[local] & (crown[local] > 6)) < 28):
            continue
        height = float(np.percentile(crown[local], 90))
        if not 9 <= round(height, 1) < 35:
            continue
        cuts = crown[i+di, j+dj] > .48*height
        reach = np.maximum.accumulate(cuts[:, ::-1], axis=1)[:, ::-1]
        rays = np.cumprod(reach & (np.cumsum(~cuts, axis=1) < 2), axis=1).sum(axis=1)
        q25, radius = np.percentile(rays, [25, 50])
        if q25 >= 2 and radius >= 3:
            radius = round(float(np.clip(radius, height*.18, min(height*.44, 9.5))), 1)
            yield (-round(float(score[i, j]), 3), i, j, round(height, 1), radius)


def select(geo, project, candidates):
    # Check the centre against both layers of the map. Moving a rejected
    # peak onto the verge would invent a stem position.
    def polygons(key):
        return [s.Polygon(shell, holes).buffer(0) for shell, holes in geo[key]]

    def keep_away(shapes):
        tree = s.STRtree(shapes)
        return lambda pt, margin: not tree.query(pt, predicate='dwithin', distance=margin).size

    corridor = s.MultiLineString(geo['corridors'])
    buildings = keep_away(polygons('buildings'))
    previous = keep_away([s.Point(p) for p in geo['trees']])
    forbidden = [s.LineString(points).buffer(margin) for points, margin in geo['streets']]
    forbidden += [s.LineString(points).buffer(1.6) for points in geo['walls']]
    forbidden += [s.LineString(points).buffer(4) for points in geo['rivers']]
    forbidden += [p.buffer(2.5) for p in polygons('water')]
    forbidden += [p.buffer(1.7) for p in polygons('plazas')]
    forbidden += [s.Point(p).buffer(2.5) for p in geo['objects']]
    clear = keep_away(forbidden)
    accepted = []
    for _, i, j, height, radius in sorted(candidates):
        x, z = project(LEFT+j+.5, TOP-i-.5)
        p = s.Point(x, z)
        if (p.distance(corridor) > 28 or not clear(p, 0)
                or not buildings(p, max(3.8, radius))
                or not previous(p, max(6.5, 1.33*radius))):
            continue
        if any(math.hypot(x-u, z-v) < max(7, 1.33*max(radius, r)) for u, v, _, r in accepted):
            continue
        accepted.append((x, z, height, radius))
    return sorted([round(v*10) for v in row] for row in accepted)


def generate(geo):
    checked(survey.CACHE / survey.OSTN)
    pyproj.datadir.append_data_dir(str(survey.CACHE))
    proj = pyproj.Transformer.from_crs(4326, 27700, always_xy=True, accuracy=1, allow_ballpark=False)
    origin = geo['projection']

    def world(east, north):
        lon, lat = proj.transform(east, north, direction='INVERSE')
        return round((lon-origin['lon'])*origin['east'], 1), round((origin['lat']-lat)*origin['north'], 1)

    with rasterio.Env(GDAL_CACHEMAX=4*1024*1024):
        dtm = sample(survey.CACHE / 'dtm-TL4055.zip')
        first = sample(FIRST)
        last = sample(survey.CACHE / 'last_return_dsm-TL4055.zip')
    crown = first - dtm
    crown[(crown <= 3.2) | (crown >= 39)] = 0
    return select(geo, world, peaks(crown, first-last))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=VEG / 'westCanopy.json')
    parser.add_argument('--check', action='store_true', help='compare with the existing output without writing')
    args = parser.parse_args()
    inputs = subprocess.check_output(['node', '--import', 'tsx', 'tools/terrain/west-mask.mts'], cwd=ROOT)
    rows = generate(json.loads(inputs))
    if not rows:
        raise ValueError('No western crowns. Check projection and survey inputs.')
    payload = json.dumps(rows, separators=(',', ':')) + '\n'
    if args.check:
        if args.out.read_text(encoding='ascii') != payload:
            raise SystemExit(f'{args.out} is out of date')
    else:
        args.out.write_text(payload, encoding='ascii', newline='\n')
    print(args.out, len(rows), 'crowns,', len(payload), 'bytes, gzip', len(gzip.compress(payload.encode(), 6)))
