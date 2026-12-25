"""Cut the Cam out of the terrain grid offline. Run after generate.py."""
import argparse
import base64
import gzip
import json
from pathlib import Path
import struct

import numpy as np
import shapely as s

from hydro import GEO, ROOT, channel, regional


def clipped_grass(surface):
    """Trim the few regional meadows extending across the water polygon."""
    region = json.loads((GEO / 'region.json').read_text(encoding='utf8'))
    clipped = {}
    for row in region['grass']:
        shape = regional(row)
        if not s.intersects(surface, shape):
            continue
        if not shape.is_valid:
            shape = s.make_valid(shape)
        if shape.intersection(surface).area < .001:
            continue
        dry = s.set_precision(shape.difference(surface), .001)
        parts = []
        for part in s.get_parts(dry):
            if part.geom_type == 'Polygon':
                parts.append([list(ring.coords)[:-1] for ring in (part.exterior, *part.interiors)])
        clipped[row.split(' ', 1)[0]] = parts
    return clipped


def millimetres(delta):
    # Opposite cell clips can land on either side of the same half-mm
    # tie. Remove sub-nanometre noise before snapping to the shared edge.
    return round(round(delta * 1000, 6))


def cut(x, z, step, surface):
    """Keep the same NW–SE diagonal as the ground height interpolation."""
    faces, shores = [], []
    nw, ne, sw, se = (x, z), (x + step, z), (x, z + step), (x + step, z + step)

    def point(a, b):
        return millimetres(a - x), millimetres(b - z)

    for corner in (sw, ne):
        half = s.Polygon((nw, se, corner))
        dry = half.difference(surface)
        for triangle in s.get_parts(s.constrained_delaunay_triangles(dry)):
            a, b, c = sorted(point(*p) for p in triangle.exterior.coords[:-1])
            sign = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])
            if sign:
                faces.append((a, b, c) if sign > 0 else (a, c, b))
        for line in s.get_parts(half.intersection(surface.boundary)):
            points = [point(*p) for p in line.coords]
            for a, b in zip(points, points[1:]):
                if a != b:
                    shores.append(tuple(sorted((a, b))))

    # Signed metre origin, then counts of points, dry faces and shore
    # segments. Millimetres within each cell fit in two bytes per axis.
    # A fully wet cell only needs its seven-byte header.
    coords = sorted({p for part in faces + shores for p in part})
    indices = {p: i for i, p in enumerate(coords)}
    data = bytearray(struct.pack('<hhBBB', x, z, len(coords), len(faces), len(shores)))
    for u, v in coords:
        data.extend(struct.pack('<HH', u, v))
    for part in sorted(faces) + sorted(shores):
        data.extend(indices[p] for p in part)
    return data


def generate():
    # Read the delivered dimensions directly. Rebuilding the cutouts
    # alone doesn't require the raster stack or original LiDAR archives.
    survey = json.loads((ROOT / 'shared/terrainData.json').read_text(encoding='utf8'))
    grids = [(g['x'], g['z'], g['x'] + (g['width'] - 1) * g['step'],
              g['z'] + (g['height'] - 1) * g['step'], g['step']) for g in survey['grids']]
    surface, ids, islands = channel()
    s.prepare(surface)
    data = bytearray()
    for i, (west, north, east, south, step) in enumerate(grids):
        count = 0
        for v in range(north, south, step):
            x = np.arange(west, east, step)
            for finer, (left, top, right, bottom, _) in zip(survey['grids'], grids):
                if finer['parent'] == i and top <= v < bottom:
                    x = x[(x < left) | (x >= right)]
            wet = s.intersects(surface, s.box(x, v, x + step, v + step))
            count += wet.sum()
            for u in x[wet].tolist():
                box = s.box(u, v, u + step, v + step)
                # Cut locally for speed but keep the real polygon boundary,
                # including shores that lie exactly on a cell edge.
                nearby = surface.intersection(box.buffer(.02, join_style='mitre'))
                data.extend(cut(u, v, step, nearby))
        print(f'{step} m grid, {count} cells intersect the Cam')
    grass = clipped_grass(surface)
    print(f'{len(grass)} grass polygons trimmed at the river')
    return dict(water=ids, islands=islands, grass=grass, cells=base64.b64encode(data).decode('ascii'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=GEO / 'terrainShore.json')
    target = parser.parse_args().out
    payload = json.dumps(generate(), separators=(',', ':')) + '\n'
    target.write_text(payload, encoding='ascii', newline='\n')
    print(target, len(payload), 'bytes, gzip', len(gzip.compress(payload.encode(), compresslevel=6)))
