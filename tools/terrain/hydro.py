"""Read the same mapped shoreline for the height mesh and the triangle cuts."""
import json
from pathlib import Path

import numpy as np
import shapely

ROOT = Path(__file__).resolve().parents[2]
GEO = ROOT / 'client/src/geo'
ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'


def deltas(encoded):
    """Read zigzag values using the codec in client/src/geo/region.ts."""
    n = bits = 0
    for char in encoded:
        c = ALPHABET.index(char)
        n |= (c & 31) << bits
        if c < 32:
            yield (n >> 1) ^ -(n & 1)
            n = bits = 0
        else:
            bits += 5
    if bits:
        raise ValueError('Truncated coordinate')


def points(ring):
    return np.fromiter(deltas(ring), dtype=np.int64).reshape(-1, 2).cumsum(axis=0) / 10


def regional(row):
    outer, *holes = row.split(' ', 2)[2].split('.')
    return shapely.Polygon(points(outer), [points(ring) for ring in holes])


def channel():
    city = json.loads((GEO / 'landscape.json').read_text(encoding='utf-8'))
    region = json.loads((GEO / 'region.json').read_text(encoding='utf-8'))
    water = {f['id']: shapely.Polygon(f['points'], f.get('holes')) for f in city['water']
             if f['tags'].get('water') == 'river' or f['id'] == 'r1943297'}
    water.update({r.split(' ')[0]: regional(r) for r in region['water']
                  if region['properties'][int(r.split(' ')[1])].get('water') == 'river'})
    islands = {r.split(' ')[0]: regional(r) for r in region['grass']
               if r.split(' ')[0] in ('w143469304', 'w195587325')}
    # r1943297 has no inner rings in the centre extract, but contains the
    # grass and footpaths of both First Island and Second Island.
    surface = shapely.union_all(list(water.values())).difference(shapely.union_all(list(islands.values())))
    return surface, sorted(water), sorted(islands)
