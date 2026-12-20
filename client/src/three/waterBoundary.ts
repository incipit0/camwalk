import type { Feature, Vec2 } from '../geo'

// Adjacent OSM water polygons traverse a common edge in opposite
// directions. It lies in open water, so neither the hull nor the
// player's camera should hit an invisible bank there.
export function waterBoundary(areas: readonly Feature[]) {
  const edges = new Map<string, { a: Vec2; b: Vec2; id: string }>()
  for (const { id, points } of areas) {
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % points.length]
      if (!edges.delete(`${b}:${a}`)) edges.set(`${a}:${b}`, { a, b, id })
    }
  }
  return edges.values()
}
