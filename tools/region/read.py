"""Read the regional OSM extract once into a disposable local cache."""
import json
from pathlib import Path
import sys

import osmium

geo = Path('client/src/geo')
projection = json.loads((geo / 'city.json').read_text(encoding='utf8'))['projection']


def project(p):
    return (round((p.lon - projection['lon']) * projection['east'], 2),
            round((projection['lat'] - p.lat) * projection['north'], 2))


def nearby(p):
    # Include the 2.1 km map context south of Homerton and the start
    # of ways which cross into it from Trumpington and Addenbrooke’s.
    return -.003 < p.lon < .207 and 52.16 < p.lat < 52.261


def read(path):
    source = osmium.FileProcessor(path).with_locations().with_areas()
    for obj in source:
        if obj.is_relation() or not obj.tags:
            continue
        if obj.is_node():
            if not nearby(obj.location):
                continue
            if obj.tags.get('natural') == 'tree' or obj.tags.get('name'):
                yield ('node', 'n'+str(obj.id), dict(obj.tags), project(obj.location), [])
        elif obj.is_way():
            if not (obj.tags.get('highway') or obj.tags.get('railway') or obj.tags.get('waterway')):
                continue
            if len(obj.nodes) < 2 or not obj.nodes[0].location.valid() or not nearby(obj.nodes[0].location):
                continue
            points = [project(n.location) for n in obj.nodes if n.location.valid()]
            if len(points) >= 2:
                yield ('line', 'w'+str(obj.id), dict(obj.tags), points, [])
        elif obj.is_area():
            for outer in obj.outer_rings():
                if not nearby(outer[0].location):
                    continue
                uid = ('w' if obj.from_way() else 'r') + str(obj.orig_id())
                points = [project(n.location) for n in outer]
                holes = [[project(n.location) for n in ring] for ring in obj.inner_rings(outer)]
                yield ('area', uid, dict(obj.tags), points, holes)


if __name__ == '__main__':
    with open(sys.argv[2], 'w', encoding='utf8') as out:
        for record in read(sys.argv[1]):
            print(json.dumps(record, ensure_ascii=False, separators=(',', ':')), file=out)
