"""Combine overlapping central lawns into convex patches for grid clipping."""
import argparse
import base64
import gzip
import json
from pathlib import Path
import struct

import shapely as s

from hydro import GEO

AGGREGATE = 'w229900115'  # All Saints' Garden has its own surface finish.


def convex_parts(polygon):
    """Remove internal diagonals wherever their two neighbours stay convex."""
    parts = list(s.get_parts(s.constrained_delaunay_triangles(polygon)))
    parent = list(range(len(parts)))
    edges = {}
    pairs = []
    for i, part in enumerate(parts):
        ring = list(part.exterior.coords)
        for a, b in zip(ring, ring[1:]):
            edge = tuple(sorted((a, b)))
            if edge in edges:
                # Prioritise diagonals that would cut the most terrain
                # columns, rows and NW–SE diagonals at any resolution.
                dx, dz = a[0] - b[0], a[1] - b[1]
                cost = abs(dx) + abs(dz) + abs(dx - dz)
                pairs.append((cost, edge, i, edges[edge]))
            else:
                edges[edge] = i

    def find(i):
        while parent[i] != i:
            i = parent[i]
        return i

    for _, _, i, j in sorted(pairs, reverse=True):
        a, b = find(i), find(j)
        if a == b:
            continue
        hull = s.convex_hull(s.GeometryCollection([parts[a], parts[b]]))
        if abs(hull.area - (parts[a].area + parts[b].area)) < 1e-9:
            parent[b] = a
            parts[a] = hull
    for i, part in enumerate(parts):
        if parent[i] == i:
            # Clockwise in X,Z gives upward-facing triangles in Three.
            ring = list(s.orient_polygons(part, exterior_cw=True).exterior.coords)[:-1]
            first = ring.index(min(ring))
            yield ring[first:] + ring[:first]


def generate():
    grass = json.loads((GEO / 'landscape.json').read_text(encoding='utf8'))['grass']
    # One OSM relation can have several disconnected outlines with the
    # same id (r28817). Retain every outline and its original vertex order.
    source = [tuple(p) for f in grass for r in [f['points'], *f.get('holes', [])] for p in r]
    polygons = [s.Polygon(f['points'], f.get('holes')) for f in grass if f['id'] != AGGREGATE]
    # The r19384781 ring touches itself. Repair before taking the union.
    mask = s.union_all([p if p.is_valid else s.make_valid(p) for p in polygons])
    rings = sorted(r for p in s.get_parts(mask) if p.geom_type == 'Polygon' for r in convex_parts(p))
    check = [s.Polygon(r) for r in rings]
    difference = mask.symmetric_difference(s.union_all(check)).area
    if difference > 1e-6 or abs(sum(p.area for p in check) - mask.area) > 1e-6:
        raise ValueError('Lawn coverage changed or patches overlap')
    print(f'{len(polygons)} lawns, {len(rings)} convex patches, {mask.area:.6f} m², '
          f'{difference:.9f} m² symmetric difference')

    # Each little-endian word indexes an existing map point or an added
    # boundary intersection. Bit 15 terminates the current patch.
    lookup = {p: i for i, p in enumerate(source)}
    extra = sorted({p for ring in rings for p in ring if p not in lookup})
    lookup.update({p: len(source) + i for i, p in enumerate(extra)})
    if len(source) + len(extra) > 0x8000:
        raise ValueError('Too many lawn vertices for 15-bit indices')
    indices = bytearray()
    for ring in rings:
        for i, p in enumerate(ring):
            word = lookup[p] | (0x8000 if i + 1 == len(ring) else 0)
            indices.extend(struct.pack('<H', word))
    return dict(extra=extra, rings=base64.b64encode(indices).decode('ascii'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=GEO / 'coreLawns.json')
    target = parser.parse_args().out
    payload = json.dumps(generate(), separators=(',', ':')) + '\n'
    target.write_text(payload, encoding='ascii', newline='\n')
    print(target, len(payload), 'bytes, gzip', len(gzip.compress(payload.encode(), compresslevel=6)))
