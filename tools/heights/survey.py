"""Compute elevations in metres above terrain from the 2022 Environment Agency composites.

Run from the project root in the geospatial environment documented in README.md.
Only a trimmed numeric table is shipped in the client. No raster is served at runtime.
"""
import base64
import hashlib
import json
import math
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

import numpy as np
import pyproj
import rasterio
from rasterio.windows import Window
import shapely

ROOT = Path(__file__).resolve().parents[2]
GEO = ROOT / 'client/src/geo'
CACHE = Path(__file__).resolve().parent / '.venv'
OSTN = 'uk_os_OSTN15_NTv2_OSGBtoETRS.tif'
SURVEY = 'https://environment.data.gov.uk/tiles/collections/survey'
HASH = {
    'dtm-TL4055.zip': '2b0c38f8cb210283df63a1b8be94fe2ffa282cce1ff2708ce9ef4a295ced3d83',
    'dtm-TL4555.zip': '44e5b41b11cec89522f5c9742f691d5313859df4622c25c700de8ae0534f4803',
    'last_return_dsm-TL4055.zip': 'bad60df2f3d0fc13028fa96e48853e8f6f3547cb43cb24cd7e51897ce2e658d6',
    'last_return_dsm-TL4555.zip': 'af00a672710b62dcb86933ecfdab63a642f09c0791d01f8cb82a720fe98f4496',
    OSTN: '5d6ed64d2119952c4c559fa1fccbc594b6520fc3ec3ef2fc10be13202c4384fa',
}


def fetch(name, source):
    path = CACHE / name
    if not path.exists():
        print('Downloading', name, flush=True)
        with urlopen(source, timeout=120) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest() != HASH[name]:
            raise ValueError(f'Changed data from {source}. Check the edition and attribution.')
        path.write_bytes(data)
    with path.open('rb') as f:
        if hashlib.file_digest(f, 'sha256').hexdigest() != HASH[name]:
            raise ValueError(f'Cached data mismatch for {path}')
    return path


# British National Grid bounds of the city plus a margin. The map straddles
# the 545000 easting grid line between TL45nw and TL45ne.
WEST, NORTH = 544130, 259000


def tile(product, grid):
    path = fetch(f'{product}-{grid}.zip',
                 f'{SURVEY}/lidar_composite_{product}/2022/1/{grid}')
    with ZipFile(path) as f:
        name, = [s for s in f.namelist() if s.endswith('.tif')]
    with rasterio.open(f'zip://{path.as_posix()}!{name}') as dataset:
        left, right = (WEST, 545000) if grid == 'TL4055' else (545000, 545450)
        assert dataset.crs.to_epsg() == 27700 and dataset.res == (1, 1)
        row, col = dataset.index(left, NORTH)
        return dataset.read(1, window=Window(col, row, right - left, 1300), masked=True).filled(np.nan)


def layer(product):
    return np.hstack([tile(product, grid) for grid in ('TL4055', 'TL4555')])


def fit(building, project, heights):
    # Convert the actual building rings, including courtyards, into survey grid coordinates.
    def ring(coords):
        xs, zs = np.asarray(coords).T
        return np.column_stack(project(xs, zs))

    outline = shapely.Polygon(ring(building['points']), [ring(h) for h in building.get('holes', [])])
    if not outline.is_valid:
        outline = shapely.make_valid(outline)
    if outline.area < 12 or building['tags']['building'] in ('roof', 'construction', 'bridge'):
        return
    x0, y0, x1, y1 = outline.bounds
    # Leave a one-cell border for interpolation. Elevations are at cell centres.
    xmin, ymin = math.floor(x0) - 1, math.floor(y0) - 1
    xmax, ymax = math.ceil(x1) + 1, math.ceil(y1) + 1
    if xmin < WEST or ymax > NORTH or xmax > WEST + heights.shape[1] or ymin < NORTH - heights.shape[0]:
        raise ValueError(f"Building {building['id']} is outside the survey. Adjust the survey bounds.")
    rows, cols = np.mgrid[ymax-1:ymin-1:-1, xmin:xmax]
    inside = shapely.contains_xy(outline, cols + .5, rows + .5)
    level = heights[NORTH - 1 - rows, cols - WEST]
    usable = inside & (level >= 2.5) & (level < 60)
    if usable.sum() < max(9, .53 * inside.sum()):
        return

    # Edges tend to include pavement or the next building because the two
    # surveys were recorded at different dates and have nonzero positional error.
    # Prefer samples at least 1 m inside the footprint when available.
    inset = shapely.contains_xy(outline.buffer(-1), cols + .5, rows + .5) & usable
    core = level[inset] if inset.sum() >= 12 else level[usable]
    reference = np.median(core)
    # Reject ground returns and low lean-tos relative to the main volume.
    roof = usable & (level >= reference * .65)
    if roof.sum() < max(8, .42 * inside.sum()):
        return
    samples = level[roof]
    # A robust lower envelope approximates the eaves. Exclude isolated tall
    # returns (flues, antennas and overhanging vegetation) from the ridge estimate.
    eaves, ridge = np.percentile(samples, [18, 94])
    eaves = max(float(eaves), float(reference) - 3.2)
    ridge = min(float(ridge), float(reference) + 5)
    if eaves < 2.9 or ridge < eaves:
        return
    if ridge - eaves < .85 or building['tags'].get('roof:shape') == 'flat':
        flat = round(float(np.median(samples)) * 10)
        return [flat, flat]

    # Smooth local outliers without letting hollow quadrangles or adjacent
    # taller blocks contribute to the roof. Keep uncovered cells at the eaves.
    dm = np.clip(level - eaves, 0, ridge - eaves)
    dm = np.where(roof, dm, 0)
    smooth = dm.copy()
    neighbours = np.lib.stride_tricks.sliding_window_view(dm, (3, 3))
    smooth[1:-1, 1:-1] = .65 * dm[1:-1, 1:-1] + .35 * np.median(neighbours, axis=(-1, -2))
    smooth[~inside] = 0
    # Resample into game coordinates once, keeping runtime interpolation local.
    points = np.asarray(building['points'])
    left, top = np.floor(points.min(0)).astype(int).tolist()
    right, bottom = np.ceil(points.max(0)).astype(int).tolist()
    z, x = np.mgrid[top:bottom+1, left:right+1]
    east, north = project(x, z)
    u = np.clip(east - xmin - .5, 0, smooth.shape[1] - 1.001)
    v = np.clip(ymax - north - .5, 0, smooth.shape[0] - 1.001)
    a, b = u.astype(int), v.astype(int)
    fu, fv = u - a, v - b
    section = ((1 - fv) * ((1 - fu) * smooth[b, a] + fu * smooth[b, a+1]) +
               fv * ((1 - fu) * smooth[b+1, a] + fu * smooth[b+1, a+1]))
    peak, base = round(ridge * 10), round(eaves * 10)
    relative = np.clip(np.rint(section * 10), 0, peak - base).astype('uint8')
    return [base, peak, left, top, right-left+1, base64.b64encode(relative).decode('ascii')]


def main():
    CACHE.mkdir(exist_ok=True)
    fetch(OSTN, 'https://cdn.proj.org/' + OSTN)
    pyproj.datadir.append_data_dir(str(CACHE))
    proj = pyproj.Transformer.from_crs(4326, 27700, always_xy=True, accuracy=1, allow_ballpark=False)
    city = json.loads((GEO / 'city.json').read_text(encoding='utf-8'))
    p = city['projection']

    def project(x, z):
        return proj.transform(p['lon'] + x / p['east'], p['lat'] - z / p['north'])

    # Do not silently use a lower-accuracy datum conversion without OSTN15.
    assert np.allclose(project(0, 0), [544796.94, 258308.27], rtol=0, atol=.05)
    heights = layer('last_return_dsm') - layer('dtm')
    result = {}
    for building in city['buildings']:
        entry = fit(building, project, heights)
        if entry:
            if building['id'] in result:
                raise ValueError('Duplicate building id ' + building['id'])
            result[building['id']] = entry
    assert len(result) > 475 and 135 <= result['w5094870'][1] <= 150
    payload = json.dumps(result, sort_keys=True, separators=(',', ':')) + '\n'
    (GEO / 'heights.json').write_text(payload, encoding='utf-8', newline='\n')
    profiles = sum(len(entry) == 6 for entry in result.values())
    print(len(result), 'height estimates,', profiles, 'roof profiles,', len(payload), 'bytes')


if __name__ == '__main__':
    main()
