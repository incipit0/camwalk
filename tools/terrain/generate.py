"""Build nested, north-up triangle grids of Cambridge ground relative to the Cam.

Run with the same pinned Python environment as tools/heights/survey.py.
All sampling, water conditioning and grid transitions are performed offline.
"""
import argparse
from functools import cache
import gzip
import json
from pathlib import Path
import sys
from zipfile import ZipFile

import numpy as np
import pyproj
import rasterio
from rasterio.features import rasterize
from rasterio.fill import fillnodata
from rasterio.windows import from_bounds
import shapely
from hydro import ALPHABET, ROOT, channel, points, regional

sys.path.insert(0, str(ROOT / 'tools/heights'))
import survey

DATUM = 5.38  # m ODN, lower Cam by Queens' College
DOWNSTREAM = 3.83  # m ODN, median below Jesus Lock
SCALE = 40
GRIDS = (
    (-3344, -3632, 3264, 2720, 16),
    (-512, -512, 432, 400, 4),
    (-312, 108, -36, 372, 2),
    # Individual metres distinguish the floating kiosk on Mill Lane
    # from the adjacent carriageway and its retaining wall.
    (-112, 264, -96, 284, 1),
)
# Small grids set straight into the outer one, where 16 m cells lose a landform.
MOUND = (-1888, -1520, -1840, -1472, 2)  # Ridgeway, beside Storey's Field
POND = (-1920, -528, -1840, -480, 1)  # Hauser Forum
WEST, SOUTH, EAST, NORTH = 541250, 255350, 548350, 262200
NORTH_TILES = {
    'dtm-TL4060.zip': 'f9d45670e93eef604c09cbb25cd2a0abbb44ecd6bec65094e773b34a12ba25f9',
    'dtm-TL4560.zip': 'e4a571ab50500fe3760778105b7218a4b00755dd7bf4d3ef01065063fc41483c',
}


def projection():
    survey.CACHE.mkdir(exist_ok=True)
    survey.fetch(survey.OSTN, 'https://cdn.proj.org/' + survey.OSTN)
    pyproj.datadir.append_data_dir(str(survey.CACHE))
    proj = pyproj.Transformer.from_crs(4326, 27700, always_xy=True, accuracy=1, allow_ballpark=False)
    p = json.loads((survey.GEO / 'city.json').read_text(encoding='utf-8'))['projection']

    def project(x, z):
        return proj.transform(p['lon'] + x / p['east'], p['lat'] - z / p['north'])

    if not np.allclose(project(0, 0), [544796.94, 258308.27], rtol=0, atol=.05):
        raise ValueError('British National Grid transform requires OSTN15')
    return project


def mosaic():
    survey.HASH.update(NORTH_TILES)
    dtm = np.full((NORTH - SOUTH, EAST - WEST), np.nan, dtype=np.float32)
    for key in ('TL4055', 'TL4555', 'TL4060', 'TL4560'):
        path = survey.fetch(f'dtm-{key}.zip', f'{survey.SURVEY}/lidar_composite_dtm/2022/1/{key}')
        with ZipFile(path) as archive:
            name, = [n for n in archive.namelist() if n.endswith('.tif')]
        with rasterio.open(f'zip://{path.as_posix()}!{name}') as ds:
            if ds.crs.to_epsg() != 27700 or ds.res != (1, 1):
                raise ValueError(f'Unexpected ground survey grid for {key}')
            l, b, r, t = map(int, ds.bounds)
            l, b, r, t = max(WEST, l), max(SOUTH, b), min(EAST, r), min(NORTH, t)
            window = from_bounds(l, b, r, t, ds.transform)
            dtm[NORTH-t:NORTH-b, l-WEST:r-WEST] = ds.read(1, window=window, masked=True).filled(np.nan)
    if not np.isfinite(dtm).all():
        raise ValueError('Survey coverage incomplete')
    return dtm


def banks(dtm, project):
    if tuple(map(int, rasterio.__gdal_version__.split('.')[:2])) < (3, 9):
        raise ValueError('Nearest-neighbour bank fill requires GDAL >= 3.9')
    water, _, _ = channel()
    area = shapely.transform(water, project, interleaved=False).buffer(1.25)
    l, b, r, t = np.round(area.bounds).astype(int) + [-50, -50, 50, 50]
    if l < WEST or b < SOUTH or r > EAST or t > NORTH:
        raise ValueError('The Cam extends past the survey. Increase the mosaic bounds.')
    cells = dtm[NORTH-t:NORTH-b, l-WEST:r-WEST]
    wet = rasterize([area], cells.shape, transform=rasterio.transform.from_origin(l, t, 1, 1))
    cells[:] = fillnodata(cells, mask=1-wet, max_search_distance=100, interpolation='nearest')


def smooth(y):
    a = np.pad(y, 1, mode='edge')
    v = (a[:-2, :] + 2*a[1:-1, :] + a[2:, :]) * .25
    return (v[:, :-2] + 2*v[:, 1:-1] + v[:, 2:]) * .25


def ramp(x):
    t = np.clip(x, 0, 1)
    return t*t*(3 - 2*t)


@cache
def upstream_reach():
    # This polygon ends at Jesus Lock. Its nearly uniform 3.95 m
    # raster return begins at Magdalene Bridge, upstream of the lock.
    for row in map_layer('region.json')['water']:
        if row.startswith('w144555410 '):
            return regional(row)
    raise ValueError('Missing upper reach at Jesus Lock')


def upstream_bank(x, z):
    # Hold both banks to the central datum up to the physical lock
    # n612997462. Cross the lock along the normal to footbridge
    # w30335817. Leave room inland for the low plain of Jesus Green.
    reach = upstream_reach()
    x, z = np.broadcast_arrays(x, z)
    west, north, east, south = reach.bounds
    near = (x >= west-64) & (x <= east+64) & (z >= north-64) & (z <= south+64)
    distance = shapely.distance(reach, shapely.points(x[near], z[near]))
    side = (x[near] - 223.3) - .486 * (z[near] + 975.4)
    weight = np.zeros(x.shape)
    weight[near] = (1-ramp((distance-8)/56)) * (1-ramp((side+48)/96))
    return weight


def relative_height(x, z, odn):
    # A flat water plane would submerge much of the low floodplain.
    # Ease in the observed head difference over the northern low ground.
    lowland = ramp((9.2 - odn) / 4)
    plain = ramp((-z - 544) / 144) * ramp(((x + 75) - (z + 640) + 32) / 144)
    downstream = plain * (1 - upstream_bank(x, z))
    return odn - DATUM + downstream * lowland * (DATUM - DOWNSTREAM)


def survey_levels(dtm, project, rect):
    x0, z0, x1, z1, step = rect
    z, x = np.mgrid[z0:z1+1:step, x0:x1+1:step]
    e, n = project(x, z)
    u, v = e - WEST - .5, NORTH - n - .5
    assert u.min() > step and v.min() > step
    assert u.max() < dtm.shape[1]-step and v.max() < dtm.shape[0]-step

    # Reject isolated returns at kerbs and at the edge of building masks.
    column, row = u.astype(int), v.astype(int)
    fu, fv = u - column, v - row
    reach = max(1, step // 4)
    taps = []
    for i in (-reach, 0, reach):
        for j in (-reach, 0, reach):
            a, b = column + i, row + j
            taps.append((1 - fv) * ((1 - fu) * dtm[b, a] + fu * dtm[b, a+1])
                        + fv * ((1 - fu) * dtm[b+1, a] + fu * dtm[b+1, a+1]))
    return x, z, relative_height(x, z, np.median(taps, axis=0))


def sample(dtm, project, rect):
    x, z, y = survey_levels(dtm, project, rect)
    step = rect[-1]
    ground = condition(np.maximum(.15, .45*y + .55*smooth(y)), rect)
    if step == 16:
        # Castle Mound (n314662327) has a genuine steep crest approached
        # by steps w32243383. Street smoothing removes about 10 m of it.
        # Keep the measured summit and taper back before the buildings.
        distance = np.hypot(x + 189.9, z + 896)
        ground += ramp((24 - distance) / 14) * np.maximum(y - ground, 0)
        # Restore the dry approaches on the coarse grid. The shoreline
        # controls at (-64, -640) and (-64, -656) use estimates from both
        # road approaches. Taper the north landing to the mapped lock steps.
        for u, v, odn in (
            # Magdalene Bridge w3992971, Bridge Street and Magdalene Street
            (-48, -640, 7.55), (-64, -624, 7.45), (-64, -640, 7.40),
            (-64, -656, 7.15), (-80, -656, 7.40), (-80, -672, 7.45),
            # Jesus Lock w30335817, Chesterton Road and steps w96443899
            (192, -1008, 8.38), (208, -1008, 7.73),
            (208, -1024, 8.37), (224, -1024, 8.25),
        ):
            ground[(x == u) & (z == v)] = odn - DATUM
        # Lammas Land, w431162577. The DTM removes this untagged span.
        # Support the intersecting paths and road on the same 7.98 m ODN
        # plane fitted to the last-return DSM. The visible river stays below.
        for u, v in [(-208, 672), (-192, 672), (-192, 688)]:
            ground[(x == u) & (z == v)] = 7.98 - DATUM
    return ground


# Ground at both ends of mapped bridges, where the DTM interpolates across the
# removed deck. The measured deck height is in metres above the Cam. A 36 mm
# allowance leaves the asphalt and paving above the bare ground at the ends.
# IDs and chainage run in the original mapped order. See README.md.
APPROACHES = {
    #             half-width, deck at t=0, deck at t=1
    'w12727892':  (2.62, 3.47, 3.57),  # King's
    'w13488289':  (4.73, 3.01, 2.95),  # Silver Street
    'w25757308':  (2.90, 3.12, 2.66),  # Clare
    'w26201064':  (1.85, 2.57, 2.38),  # Wren
    'w143623493': (1.90, 2.34, 3.14),  # Garret Hostel
    'w148215555': (1.40, 2.15, 2.22),  # Mathematical Bridge
    'w166155996': (2.15, 2.28, 2.53),  # Trinity
}


@cache
def map_layer(name):
    return json.loads((survey.GEO / name).read_text(encoding='utf-8'))


@cache
def controlled_spans():
    spans = {f['id']: f['points'] for f in map_layer('landscape.json')['bridges']}
    for row in map_layer('region.json')['roads']:
        key, _, encoded = row.split(' ', 2)
        if key in APPROACHES:
            spans[key] = points(encoded)
    missing = APPROACHES.keys() - spans.keys()
    if missing:
        raise ValueError(f'Unmapped bridge approaches {sorted(missing)}')
    return {key: path for key, path in spans.items() if key in APPROACHES}


def approaches(rect, y):
    x0, z0, x1, z1, step = rect
    fixed = np.zeros_like(y, dtype=bool)
    if step > 4:
        return fixed
    z, x = np.mgrid[z0:z1+1:step, x0:x1+1:step]
    for key, path in controlled_spans().items():
        width, a, b = APPROACHES[key]
        (ax, az), (bx, bz) = path[0], path[-1]
        length = np.hypot(bx-ax, bz-az)
        c, s = (bx-ax)/length, (bz-az)/length
        t = ((x-ax)*c + (z-az)*s) / length
        v = (z-az)*c - (x-ax)*s
        a, b = a - .036, b - .036
        profile = [(0, a), (1, b)]
        if key == 'w13488289':
            v += .54
            profile = [(-.7, 2.99), (-.6, 2.96), (-.35, 2.98), (0, a),
                       (1, b), (1.3, 2.83), (1.6, 2.71), (1.7, 2.72)]
        if key == 'w143623493':
            # Extend the steep approaches across all triangles supporting the
            # ends. The centre of the span lies over the river cutout.
            profile = [(-.3, 1.57), (.2, a + (a-1.57)*2/3),
                       (.8, b + (b-2.22)*2/3), (1.3, 2.22), (1.5, 1.82)]
        target = np.interp(t, *zip(*profile))
        # Include the support of the triangular interpolation at both ends.
        along = length * np.maximum(0, np.maximum(profile[0][0]-t, t-profile[-1][0]))
        across = np.maximum(0, np.abs(v)-width-.3)
        margin = np.hypot(along, across) - step*1.35
        weight = np.clip(1 - margin / 9, 0, 1)
        y += weight * (target - y)
        fixed |= margin <= 0
    return fixed


def street_grade(rect, shape):
    # Reduce the influence of verges and ditches on a cambered carriageway.
    # The intersections and pavements still use exactly the same vertices.
    x, z, _, _, step = rect
    kinds = {'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
    roads = map_layer('landscape.json')['roads']
    lines = [shapely.LineString(f['points']) for f in roads if f['tags'].get('highway') in kinds]
    if step >= 4:
        region = map_layer('region.json')
        for row in region['roads']:
            _, prop, encoded = row.split(' ', 2)
            if region['properties'][int(prop)].get('highway') in kinds:
                lines.append(shapely.LineString(points(encoded)))
    transform = rasterio.Affine(step, 0, x - step/2, 0, step, z - step/2)
    mask = rasterize(lines, shape, all_touched=True, transform=transform)
    return step * np.where(smooth(mask) > 0, .04, .095)


def condition(y, rect):
    # The native terrain grid interpolates beneath missing buildings, railings
    # and overhangs. Diffuse only sharp edges, preserving normal street grades.
    fixed = approaches(rect, y)
    limits = street_grade(rect, y.shape)
    for _ in range(24):
        correction = np.zeros_like(y)
        for a, b in ((np.s_[:-1, :], np.s_[1:, :]), (np.s_[:, :-1], np.s_[:, 1:])):
            diff = y[b]-y[a]
            bound = np.maximum(limits[a], limits[b])
            change = .23 * (diff - np.clip(diff, -bound, bound))
            correction[a] += change
            correction[b] -= change
        y[~fixed] += correction[~fixed]
    return np.where(fixed, y, .8*y + .2*smooth(y))


def parent_plane(region, shape, ratio):
    # Reconstruct the exact triangle plane (north-west to south-east
    # diagonal), not a bilinear patch.
    h, w = np.subtract(region.shape, 1)
    j, i = np.indices(shape)
    u, v = np.minimum(i // ratio, w-1), np.minimum(j // ratio, h-1)
    fx, fz = i / ratio - u, j / ratio - v
    a, b = region[v, u], region[v, u+1]
    c, d = region[v+1, u], region[v+1, u+1]
    return a + (b-a)*fx + (c-a)*fz + (a-b-c+d)*np.minimum(fx, fz)


def parent_region(coarse, parent, rect):
    p, q, r, s, step = parent
    x0, z0, x1, z1, child = rect
    if not (p < x0 < x1 < r and q < z0 < z1 < s):
        raise ValueError('A refinement must lie inside its parent')
    if step % child or any(edge % step for edge in (x0-p, x1-p, z0-q, z1-q)):
        raise ValueError('Refinement edges must align to the parent grid')
    x, z = (x0-p)//step, (z0-q)//step
    return coarse[z:z+(z1-z0)//step+1, x:x+(x1-x0)//step+1], step // child


def fit_edge(coarse, parent, rect, heights):
    # Snap the child perimeter to the parent triangulation. Reserve whole integer
    # sub-steps on the parent border so all intermediate samples are exact too.
    region, ratio = parent_region(coarse, parent, rect)
    h, w = np.subtract(region.shape, 1) * ratio
    assert (h+1, w+1) == heights.shape
    for line in (region[0], region[-1], region[:, 0], region[:, -1]):
        line[:] = np.rint(line / ratio) * ratio
    # Feather the transition over one coarse cell.
    j, i = np.indices(heights.shape)
    weight = np.minimum.reduce((i, j, w-i, h-j)) / ratio
    heights[:] = np.rint(heights + np.maximum(0, 1-weight)*(parent_plane(region, heights.shape, ratio)-heights))


@cache
def mapped(layer, key):
    row = next(row for row in map_layer('region.json')[layer] if row.startswith(key + ' '))
    if layer == 'roads':
        return shapely.LineString(points(row.split(' ', 2)[2]))
    return regional(row)


def hollow(x, z, y, ground):
    # Lower the mapped pond and wetland to the survey. Outside them, and below
    # the ramp and boards, everything stands on the outer grid. Keep each cell
    # there whole, so its triangles do not move. Only the cafe reaches into
    # the pond. Its floor comes from corners on the land.
    pond, wetland = mapped('water', 'w164021979'), mapped('grass', 'w437731468')
    cafe = mapped('buildings', 'w116077923')
    decks = [mapped('roads', key).buffer(width) for key, width in (
        ('w164021957', 2.25), ('w355465878', 2.25), ('w164021964', 2.25),
        ('w164021977', 1.46), ('w164021978', 1.46))]
    wet = shapely.union_all([pond, wetland]).difference(shapely.union_all(decks))
    # The cafe deck hides part of the north pool from the air. Continue the
    # open water below it, to 1 m behind the stone baskets.
    pool = shapely.Polygon([(-1906, -519.5), (-1893.2, -514.2), (-1876.4, -512.8), (-1876.4, -508), (-1906, -511.2)])
    level = np.where(shapely.contains_xy(pool, x, z), 8.8, y)
    # Laser pulses stop at the water. Estimate a bed 30 cm below it.
    level -= .3 * ramp((9.1-level) / .3) * shapely.contains_xy(pond.difference(cafe.buffer(-1)), x, z)
    cells = shapely.contains(wet, shapely.box(x[:-1, :-1], z[:-1, :-1], x[1:, 1:], z[1:, 1:]))
    free = np.pad(cells, 1)
    free = free[1:, 1:] & free[1:, :-1] & free[:-1, 1:] & free[:-1, :-1]
    return np.where(free, np.minimum(level, ground), ground)


def inset(dtm, project, coarse, parent, rect):
    # Leave the outer grid exactly as it is. The decoder takes the perimeter
    # from its triangles, so nothing changes outside and the seam stays shut.
    region, ratio = parent_region(coarse, parent, rect)
    x, z, y = survey_levels(dtm, project, rect)
    ground = parent_plane(region, y.shape, ratio) / SCALE
    if rect == POND:
        y = hollow(x, z, y, ground)
    y[[0, -1]], y[:, [0, -1]] = ground[[0, -1]], ground[:, [0, -1]]
    return y


def encode(heights):
    """West-to-east deltas, reset at each row, like the regional point codec."""
    delta = np.diff(heights.astype(np.int32), axis=1, prepend=0)
    chars = []
    for value in np.where(delta < 0, -2*delta-1, 2*delta).ravel().tolist():
        while value >= 32:
            chars.append(ALPHABET[(value & 31) + 32])
            value >>= 5
        chars.append(ALPHABET[value])
    return ''.join(chars)


def generate():
    project = projection()
    dtm = mosaic()
    banks(dtm, project)
    heights = []
    for i, rect in enumerate(GRIDS):
        y = sample(dtm, project, rect)
        if not np.all((y > 0) & (y * SCALE < np.iinfo(np.int16).max)):
            raise ValueError('Ground levels outside representable range')
        units = 2 if i == 0 else 1
        data = np.rint(y * SCALE / units).astype('<i2') * units
        if i:
            fit_edge(heights[-1], GRIDS[i-1], rect, data)
        heights.append(data)
    layout = [(rect, i-1) for i, rect in enumerate(GRIDS)]
    for rect in (MOUND, POND):
        heights.append(np.rint(inset(dtm, project, heights[0], GRIDS[0], rect) * SCALE).astype('<i2'))
        layout.append((rect, 0))
    grids = []
    for ((x, z, _, _, step), parent), data in zip(layout, heights):
        height, width = data.shape
        grids.append(dict(x=x, z=z, step=step, width=width, height=height, parent=parent, data=encode(data)))
        print(f'{step:2} m mesh {width} x {height}, min {data.min()/SCALE:.2f}, max {data.max()/SCALE:.2f}')
    return dict(datum=DATUM, scale=SCALE, codec='z64', grids=grids)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=ROOT / 'shared/terrainData.json')
    parser.add_argument('--check', action='store_true', help='compare with the existing output without writing')
    args = parser.parse_args()
    target = args.out
    payload = json.dumps(generate(), separators=(',', ':')) + '\n'
    if args.check:
        if target.read_text(encoding='ascii') != payload:
            raise SystemExit(f'{target} is out of date')
    else:
        target.write_text(payload, encoding='ascii', newline='\n')
    print(target, len(payload), 'bytes, gzip', len(gzip.compress(payload.encode(), compresslevel=6)))
