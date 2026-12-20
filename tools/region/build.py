"""Assemble a compact rendering and collision layer on top of the surveyed centre."""
import json
from collections import Counter
import sys
from pathlib import Path

import shapely as s

geo = Path('client/src/geo')
load = lambda path: json.loads(Path(path).read_text(encoding='utf8'))
centre = load(geo / 'city.json') | load(geo / 'landscape.json')
boundary = s.Polygon(load('shared/boundary.json'))
assert boundary.is_valid
# Carry streets and buildings past the playable edge into the distance fog.
extent = boundary.buffer(320, quad_segs=4)
s.prepare(extent)
# Map-only continuation beyond the scenery. Detail falls away with distance.
surround = boundary.buffer(2100)
detail = boundary.buffer(800)
for area in (surround, detail):
    s.prepare(area)
backdrop = {k: [] for k in ('fields', 'water', 'buildings', 'major', 'streets', 'lanes', 'walks', 'railways')}
core = s.box(*centre['bounds'][0], *centre['bounds'][1])
layers = ['buildings', 'roads', 'grass', 'water', 'railways', 'railReserves']
existing = {k: {f['id'] for f in centre.get(k, [])} for k in layers}
alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
tags = {}
rows = {name: [] for name in layers}
parts = {name: Counter() for name in layers}
trees = []
solids = []
paths = []
tracks = []
crossings = []
places = {}
# Names and IDs selected from this extract. Include one destination per
# landmark, even where several stops and buildings carry the same name.
targets = set("""
n314662327 n612997462 n847881111 n5073034382 n12058104321
w3218253 w3987091 w3997938 w3998381 w3998385 w4235901 w23793778 w26199288
w39640956 w82608357 w112682562 w115606610 w143760224 w143760226
w147488008 w166274631 w166274632 w172147515 w225277280 w269589749
w501347128 w576816647 w1064052676 n573566827
n3415747518 n12673949098 w28629451 w135859534 w143755559
w674380818 w860708398 w626624817 w132852503
""".split())
# Keep arrival and sightline separate. A footprint centroid can be in a
# courtyard or behind the entrance. The Bridge of Sighs is viewed from
# the crossing to its south.
approaches = {
    'n573566827': ([1334, 1076], [1359, 1087]),
    'n847881111': ([584, 608], [600, 618]),
    # Hills Road pavement opposite Blinco Grove, facing the Mary Allan entrance.
    'w4235901': ([1420.3, 2073.1], [1371.2, 2087.1]),
    'w1064052676': ([-1888, -675], [-1886, -690]),
    'w115606610': ([1778, -953], [1764, -967]),
    'w166274631': ([-593, -108], [-616, -113]),
    'w166274632': ([164.08, 400.99], [152, 410.5]),
    'w576816647': ([-126.65, -450.8], [-114.45, -488.9]),
    'w674380818': ([2369, 801], [2377, 770]),
}


def encode(points):
    """Polyline deltas in decimetres. Six bits per character including continuation."""
    prev = [0, 0]
    out = []
    for point in points:
        for i in (0, 1):
            value = round(point[i] * 10)
            delta = value - prev[i]
            prev[i] = value
            n = 2 * delta if delta >= 0 else -2 * delta - 1
            while n >= 32:
                out.append(alphabet[32 + (n & 31)])
                n >>= 5
            out.append(alphabet[n])
    return ''.join(out)


def context(layer, t, shape):
    if not surround.intersects(shape):
        return
    near = detail.intersects(shape)
    if layer == 'grass':
        layer = 'fields'
    elif layer == 'roads':
        road = t['highway'].removesuffix('_link')
        if road in ('motorway', 'trunk', 'primary', 'secondary', 'tertiary'):
            layer = 'major'
        elif road in ('residential', 'living_street', 'pedestrian', 'unclassified'):
            layer = 'streets'
        elif road in ('service', 'cycleway'):
            layer = 'lanes'
        else:
            layer = 'walks'
    if not near and layer in ('walks', 'lanes', 'buildings'):
        return
    if shape.geom_type == 'Polygon':
        if shape.area < (8 if near else 100):
            return
        simplified = shape.simplify(.45 if near else 3)
        if not simplified.is_empty and simplified.geom_type == 'Polygon':
            rings = [simplified.exterior, *simplified.interiors]
            backdrop[layer].append('.'.join(encode(r.coords[:-1]) for r in rings))
    else:
        for part in s.get_parts(shape):
            if part.geom_type == 'LineString' and part.length > .5:
                backdrop[layer].append(encode(part.simplify(.6 if near else 2).coords))


def collect(layer, uid, t, shape, keys):
    # The main layer retains complete polygons but clips lines to extent.
    # Keep only the complementary geometry so roads meet without doubling.
    if not extent.intersects(shape):
        context(layer, t, shape)
        return
    if layer in ('roads', 'railways') and not extent.covers(shape):
        context(layer, t, shape.difference(extent))
    add(layer, uid, t, shape, keys)


# The mapped Riverside axis leaves just 2.17 m to the water on a 5.1 m
# road. The 1 m EA terrain also drops to water here (TL4555). Estimate
# a dry alignment for both 1.48 m pavements and carry Saxon Road to
# the same junction. Keep the extra bend on the long River Lane chord.
def riverside(uid, shape):
    path = list(shape.coords)
    join = (1540.3, -793.3)
    at = path.index((1540, -794.6))
    path[at] = join
    if uid == 'w3875326':
        if path[at+1:at+3] != [(1564.9, -804.5), (1609.8, -826.8)]:
            raise ValueError('Check Riverside against the new bank and road alignment')
        path[at+1:at+2] = [(1565.4, -803.2), (1592.3, -815.5)]
    return s.LineString(path)


def add(layer, uid, t, shape, keys):
    if uid in existing[layer] or not extent.intersects(shape):
        return
    if not shape.is_valid:
        shape = s.make_valid(shape)
    if layer in ('roads', 'railways'):
        shape = shape.intersection(extent)
    if shape.is_empty:
        return
    if shape.geom_type not in ('Polygon', 'LineString'):
        if hasattr(shape, 'geoms'):
            for part in shape.geoms:
                add(layer, uid, t, part, keys)
        return
    line = layer in ('roads', 'railways')
    if line != (shape.geom_type == 'LineString'):
        return
    if not line and shape.area < (1.5 if layer == 'buildings' else 4):
        return
    shape = s.set_precision(shape.simplify(.12 if layer == 'buildings' else .23), .1)
    if shape.is_empty:
        return
    if shape.geom_type not in ('Polygon', 'LineString'):
        for part in shape.geoms:
            add(layer, uid, t, part, keys)
        return
    if layer == 'roads' and uid in ('w3875326', 'w3875506'):
        shape = riverside(uid, shape)
    if layer == 'roads' and uid == 'w1564060112':
        # Continue the west verge of Queen's Road from the shared path
        # w80993449. Join the second node of w23659370, retaining its
        # link to the road. Estimate the curve back to Madingley Road.
        path = list(shape.coords)
        if path[:4] != [(-438.4, -527.7), (-437.7, -555.8), (-438, -584.7), (-435.7, -613.2)]:
            raise ValueError("Check the Queen's Road path against the new junction")
        path[:3] = [(-443.6, -531.7), (-441.2, -561.7), (-438.3, -586.2), (-437.8, -601.2)]
        shape = s.LineString(path)
    if line:
        coords = encode(shape.coords)
        if layer == 'railways':
            if not t.get('bridge'):
                tracks.append(shape)
        elif t.get('bridge') not in (None,'no'):
            # Leave room for pavements alongside the bridge deck.
            radius = 3 if t.get('highway') in ('steps','footway','cycleway','path') else 6
            crossings.append(shape.buffer(radius))
        if (layer == 'roads' and t.get('access') != 'private' and t.get('foot') != 'no'
                and t.get('highway') not in ('motorway', 'trunk', 'primary', 'secondary', 'motorway_link')):
            paths.append(shape)
    else:
        coords = '.'.join(encode(r.coords[:-1]) for r in [shape.exterior, *shape.interiors])
        if layer in ('buildings', 'water', 'railReserves'):
            solids.append(shape)
    props = tuple((k,t[k]) for k in keys.split() if k in t and not (k == 'bridge' and t[k] == 'no'))
    tags.setdefault(props, None)
    parts[layer][uid] += 1
    part_id = uid if parts[layer][uid] == 1 else f'{uid}.{parts[layer][uid]}'
    rows[layer].append((part_id, props, coords))


for line in open(sys.argv[1], encoding='utf8'):
    kind, uid, t, p, holes = json.loads(line)
    if kind == 'node':
        if t.get('natural') == 'tree' and s.contains_xy(extent, *p) and not s.contains_xy(core, *p):
            trees.append(p)
        if uid in targets:
            places[uid] = (s.Point(p), t)
        continue
    if kind == 'line':
        if t.get('indoor') or t.get('tunnel') == 'yes':
            continue
        if t.get('highway') and t['highway'] not in ('no','proposed','construction','corridor','platform','raceway'):
            collect('roads', uid, t, s.LineString(p),
                'name highway width bridge surface access foot sidewalk oneway junction')
        elif t.get('railway') in ('rail','light_rail','narrow_gauge'):
            collect('railways', uid, t, s.LineString(p), 'railway bridge')
        elif uid in ('w503089919', 'w784275647', 'w1029356423', 'w1029356424') and t.get('waterway') == 'stream':
            # Vicar’s Brook, Hobson’s Brook and their two open links. These
            # have only centrelines. Estimate a 2.4 m channel for the same
            # water layer used by the atlas, collision and bridge openings.
            channel = s.LineString(p).buffer(1.2, quad_segs=3, cap_style='flat')
            collect('water', uid, t, channel, 'name waterway')
        continue
    if len(p) < 4:
        continue
    poly = s.Polygon(p, holes)
    if uid in targets:
        places[uid] = (poly, t)
    if t.get('building') and t['building'] not in ('no','roof','bridge','pedestrian','carport','construction','greenhouse','shed'):
        if t.get('location') != 'underground' and t.get('layer') != '-1':
            collect('buildings', uid, t, poly, 'name building building:levels height building:material roof:shape')
    elif t.get('natural') == 'water' or t.get('waterway') == 'riverbank':
        collect('water', uid, t, poly, 'name water natural')
    elif (t.get('landuse') in ('grass','meadow','farmland','forest','recreation_ground','allotments','village_green','cemetery','orchard')
          or t.get('leisure') in ('park','garden','pitch','nature_reserve','golf_course','common')
          or t.get('natural') in ('wood','grassland','scrub','heath','wetland') or t.get('amenity')=='grave_yard'):
        collect('grass', uid, t, poly, 'name landuse leisure natural')

# The flat outer terrain represents overpasses as openings across the tracks.
# Use the same polygons for rail fences, path finding and physical barriers.
tracks_area = s.union_all([track.buffer(2.15, quad_segs=3) for track in tracks])
reserves = tracks_area.difference(s.union_all(crossings))
add('railReserves', 'rail', {}, reserves, '')

# Pick approaches by proximity to a named site, never the centre of a solid.
path_index, solid_index = s.STRtree(paths), s.STRtree(solids)
inset = boundary.buffer(-2)
pois = []
for uid in sorted(places):
    poly, t = places[uid]
    point = poly.centroid
    if not boundary.intersects(poly) or core.contains(point):
        continue
    near = path_index.query(point.buffer(350))
    for i in sorted(near, key=lambda i: paths[i].distance(point)):
        line = paths[i]
        dest = line.interpolate(line.project(point))
        if (inset.contains(dest) and not core.contains(dest)
                and not len(solid_index.query(dest.buffer(1),predicate='intersects'))):
            info = {k:t[k] for k in ['name','tourism','leisure','amenity','railway','place','historic'] if k in t}
            if uid == 'n573566827':
                info['name'] = 'Cambridge Railway Station'
            elif uid == 'w4235901':
                info['name'] = 'Homerton College'
            arrival, view = approaches.get(uid, ([round(n, 1) for n in dest.coords[0]],
                                                  [round(n, 1) for n in point.coords[0]]))
            pois.append(dict(id=uid, point=arrival, view=view, tags=info))
            if uid == 'w166274632':
                pois[-1]['pitch'] = .23
            print(uid, info['name'], arrival)
            break

# Keep existing tag indices stable when an extension adds new features early
# in the extract. Reuse only the checked-in order, never tags or geometry.
# Without a previous file, first appearance in the extract determines order.
output = geo / 'region.json'
if output.exists():
    prior = {tuple(t.items()): i for i, t in enumerate(load(output)['properties'])}
    tags = dict.fromkeys(sorted(tags, key=lambda t: prior.get(t, len(prior))))
indices = {t: i for i, t in enumerate(tags)}
for layer in layers:
    rows[layer] = [f'{uid} {indices[t]} {coords}' for uid, t, coords in rows[layer]]

# Keep one independently diffable record per line, in source order.
with output.open('w', encoding='utf8', newline='\n') as out:
    print('{', file=out)
    for name, values in [*rows.items(), ('properties', list(map(dict,tags))), ('pois',pois)]:
        print(name,len(values))
        print(f'"{name}":[',file=out)
        print(',\n'.join(json.dumps(v,ensure_ascii=False,separators=(',',':')) for v in values),file=out)
        print('],',file=out)
    print('"trees":"'+encode(trees)+'"\n}', file=out)
print('trees',len(trees))

# Contours let the map fade into the page even on very wide displays.
backdrop['contours'] = [encode(boundary.buffer(d, quad_segs=6).simplify(5).exterior.coords[:-1])
                        for d in range(400, 2101, 50)]
with (geo / 'mapContext.json').open('w', encoding='utf8', newline='\n') as out:
    json.dump(backdrop, out, indent=0)
    print(file=out)
print('map context', {k: len(v) for k, v in backdrop.items()})
