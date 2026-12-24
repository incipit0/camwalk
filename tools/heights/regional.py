"""Fit compact regional roof dimensions offline from the EA 1 m composite.

Run in the environment documented in tools/heights/README.md. Core uses
survey.py for metre profiles. The region stores a few numbers per footprint.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import sys
from urllib.request import urlopen
from zipfile import ZipFile

import numpy as np
import rasterio
import shapely

import survey

sys.path.insert(0, str(survey.ROOT / 'tools/terrain'))
import generate as terrain
from hydro import regional

# North of 260000 m the playable city occupies only part of TL4060 and
# TL4560. Request integer metre edges to keep exact cell centres. Check
# canonical elevation values, since TIFF padding and headers can vary.
COVERAGE = (
    'https://environment.data.gov.uk/spatialdata/'
    'lidar-composite-digital-surface-model-last-return-dsm-1m/wcs'
    '?service=WCS&version=2.0.1&coverageId='
    '9ba4d5ac-d596-445a-9056-dae3ddec0178__Lidar_Composite_Elevation_LZ_DSM_1m'
    '&request=GetCoverage&format=image%2Ftiff'
)
NORTH = {
    (541800, 260200, 542500, 261000): 'f589e3c3688015813ef20ab5528f6b9ff929b657f4195bfc4ba2cc1f6399b588',
    (542500, 260000, 543500, 261000): '5144836bf9e70561a4b4f3de51f614bc6c27d0e237582722138be9caeafde02a',
    (543500, 260000, 544500, 260900): '2dcf3e848582384a07ddefaaba82f472af75979af6f94a08a3fe92ca34f85224',
    (544500, 260000, 545500, 260600): '39a47362340dcb63fd639da3c5e3c20d6d5337ec411242b470443bc78d85afa6',
    (545500, 260000, 546500, 260400): '016f2728b8b9aabd80e89b19b90ce23384e9e966d53516b4d5eea2054f8748a0',
    (546500, 260000, 547300, 260200): '0d9591464a1e1a3c2a800b4f4348fc1e5857793f0d2e7f05a934caed336194c8',
    (541800, 261000, 542500, 261800): 'f9d5edf543cd35f37e6c321bb9a68024dd14703d8a6ca01469f1a51db26e8310',
    (542500, 261000, 543400, 261800): 'b37a427e9dcd955392071fd2a43ead7917b6335db23e400af507f901a750b819',
}


def northern(bounds, digest):
    x, y, u, v = bounds
    path = survey.CACHE / f'dsm-{x}-{y}-{u}-{v}.tif'
    if path.exists():
        data = path.read_bytes()
    else:
        print('Downloading surface', bounds, flush=True)
        with urlopen(f'{COVERAGE}&subset=E({x},{u})&subset=N({y},{v})', timeout=120) as response:
            data = response.read(8_000_000)
    with rasterio.MemoryFile(data) as mem, mem.open() as tile:
        if (tile.crs.to_epsg() != 27700 or tile.res != (1, 1) or tuple(tile.bounds) != bounds
                or tile.count != 1 or tile.dtypes != ('float32',)):
            raise ValueError(f'Unexpected 1 m survey grid for {bounds}')
        pixels = tile.read(1)
    if hashlib.sha256(pixels.astype('<f4', copy=False).tobytes()).hexdigest() != digest:
        raise ValueError(f'Changed surface for {bounds}. Check the edition and attribution.')
    if not path.exists():
        path.write_bytes(data)
    return pixels


def relief():
    # Use the original terrain before any smoothing or bank filling. A
    # missing crop is unknown, never zero metres above sea level.
    ground = terrain.mosaic()
    layer = np.full_like(ground, np.nan)

    def add(x, y, pixels):
        i, j = terrain.NORTH - y, x - terrain.WEST
        h, w = pixels.shape
        section = np.s_[i:i+h, j:j+w]
        layer[section] = pixels - ground[section]

    for key in ('TL4055', 'TL4555'):
        path = survey.fetch(f'last_return_dsm-{key}.zip',
                            f'{survey.SURVEY}/lidar_composite_last_return_dsm/2022/1/{key}')
        with ZipFile(path) as archive:
            name, = [n for n in archive.namelist() if n.endswith('.tif')]
        with rasterio.open(f'zip://{path.as_posix()}!{name}') as ds:
            if ds.crs.to_epsg() != 27700 or ds.res != (1, 1):
                raise ValueError(f'Unexpected surface grid for {key}')
            l, b, r, t = map(int, ds.bounds)
            l, b, r = max(terrain.WEST, l), max(terrain.SOUTH, b), min(terrain.EAST, r)
            add(l, t, ds.read(1, window=ds.window(l, b, r, t), masked=True).filled(np.nan))
    for bounds, digest in NORTH.items():
        add(bounds[0], bounds[3], northern(bounds, digest))
    return layer


def pitch(outline, x, y, heights):
    """Try both eave directions on simple quadrangles, keeping a sound pair of slopes."""
    if len(outline.exterior.coords) != 5 or len(outline.interiors) or len(heights) < 24:
        return None
    points = np.asarray(outline.exterior.coords[:4])
    q = np.column_stack((x, y))
    best = None
    for i in (0, 1):
        a, b, c, d = np.roll(points, -i, axis=0)
        v = b - a
        width = np.linalg.norm(v)
        if width < 3:
            continue
        side = v / width
        normal = np.array([-side[1], side[0]])
        left, right = d-a, c-b
        span = normal @ ((left+right) / 2)
        if not 4.5 <= abs(span) <= 20 or max(abs(side @ left), abs(side @ right)) > .42:
            continue
        if abs(normal @ (left-right)) > .6:
            continue
        t = (q-a) @ normal / span
        # Narrow samples on one slope cannot determine a gable.
        if any(np.sum(mask) < 3 for mask in (t < .28, t > .72, abs(t-.5) < .16)):
            continue
        u = 1 - abs(2*t-1)
        # Trim the residuals once. A chimney on one end should not turn a
        # level roof into a gable, nor a neighbour narrow the main span.

        def line(keep):
            xx, yy = u[keep], heights[keep]
            dx = xx - xx.mean()
            rise = (dx @ (yy - yy.mean())) / max(dx @ dx, 1e-6)
            return yy.mean() - rise * xx.mean(), rise

        eaves, rise = line(slice(None))
        residual = abs(heights - eaves - rise * u)
        keep = residual <= .72
        if keep.sum() < len(t) * .7:
            continue
        eaves, rise = line(keep)
        err = abs(heights - eaves - rise * u)
        if not (2.9 <= eaves and 1 <= rise <= min(6, abs(span)*.74) and eaves+rise <= 60):
            continue
        error = np.percentile(err, 75)
        if error > min(.44, rise*.24) or (best and error >= best[0]):
            continue
        best = (error, round(eaves*10), round((eaves+rise)*10), i+1)
    return list(best[1:]) if best else None


def estimate(outline, layer):
    if outline.is_empty or not outline.is_valid or outline.area < 15:
        return 'small', None
    x0, y0, x1, y1 = outline.bounds
    x = np.arange(np.floor(x0), np.ceil(x1), dtype=int)
    y = np.arange(np.floor(y0), np.ceil(y1), dtype=int)
    if x[0] < terrain.WEST or x[-1] >= terrain.EAST or y[0] < terrain.SOUTH or y[-1] >= terrain.NORTH:
        raise ValueError('Footprint outside the projected terrain grid')
    inside = shapely.contains_xy(outline, x + .5, y[:, None] + .5)
    j, i = np.nonzero(inside)
    if len(i) < 14:
        return 'small', None
    values = layer[terrain.NORTH-1-y[j], x[i]-terrain.WEST]
    if not np.isfinite(values).all():
        raise ValueError('Missing surface cells. Review the survey crop after a map update.')
    valid = (values >= 2.5) & (values <= 62)
    if valid.sum() < max(12, .53 * len(values)):
        return 'sparse', None
    # The first ring of pixels may mix low pavements and the adjoining
    # wall. Require coverage inside the building as well as across it.
    px, py = x[i] + .5, y[j] + .5
    inner = shapely.contains_xy(outline.buffer(-.8), px, py)
    if inner.sum() >= 12:
        if (inner & valid).sum() < .74 * inner.sum():
            return 'sparse', None
        centre = np.median(values[inner & valid])
    else:
        if valid.sum() < .68 * len(values):
            return 'sparse', None
        centre = np.median(values[valid])
    # Keep roof edges for the eaves fit after removing lower structures.
    valid &= (values >= centre*.65) & (values <= centre+6)
    if valid.sum() < max(12, .48 * len(values)):
        return 'mixed', None
    px, py, z = px[valid], py[valid], values[valid]
    # Suppress low lean-tos, returns from the ground, vegetation and flues.
    low, base, median, top, high = np.percentile(z, [8, 18, 50, 94, 97])
    if abs(median - centre) > 1.65:
        return 'mixed', None
    if median < 2.9:
        return 'low', None
    middle = round(median*10)
    if top-base <= .8 and high-low <= 1.8:
        return 'flat', [middle, middle]
    fit = pitch(outline, px, py, z)
    if fit:
        return 'gable', fit
    # On more complex sites retain only robust height bounds. Do not guess
    # a roof direction from a courtyard, a tree, or a lower rear extension.
    core = z[(z >= median*.68) & (z <= median+5)]
    if core.size < max(12, .78 * len(z)):
        return 'mixed', None
    base, top = np.percentile(core, [18, 94])
    if base < max(2.9, median-3.2) or top > 62 or top-base > 6:
        return 'mixed', None
    if top-base < .85:
        return 'flat', [middle, middle]
    return 'bounds', [round(base*10), round(top*10)]


def regional_heights():
    data = json.loads((survey.GEO/'region.json').read_text(encoding='utf-8'))
    rows = data['buildings']
    if len(set(r.split(' ', 1)[0] for r in rows)) != len(rows):
        raise ValueError('Duplicate footprint ID')
    outlines = shapely.transform(
        np.asarray([regional(row) for row in rows], dtype=object),
        terrain.projection(), interleaved=False)
    layer = relief()
    table = {}
    reasons = Counter()
    for row, outline in zip(rows, outlines, strict=True):
        key = row.split(' ', 1)[0]
        reason, estimate_dm = estimate(outline, layer)
        reasons[reason] += 1
        if estimate_dm is not None:
            table[key] = estimate_dm
    print('Surveyed', len(table), 'of', len(rows), 'footprints', dict(sorted(reasons.items())))
    # One export keeps the bundler from creating a variable per footprint.
    return json.dumps({'roofs': table}, sort_keys=True, separators=(',', ':')) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=survey.GEO/'regionalHeights.json')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = regional_heights()
    if args.check:
        if args.out.read_text(encoding='utf-8') != result:
            raise SystemExit(f'{args.out} is stale')
    else:
        args.out.write_text(result, encoding='utf-8', newline='\n')
    print(args.out, len(result), 'bytes')


if __name__ == '__main__':
    main()
