import type { Vec2 } from '../../geo'

// Keep the collision footprint and the visible span on one axis. The
// boundary must be available to a walker before the district is drawn.
export function boundarySpan(a: Vec2, b: Vec2, depth: number | 'square') {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const width = Math.hypot(dx, dz)
  const half = (depth === 'square' ? width : depth) / 2
  const side = ([x, z]: Vec2, d: number): Vec2 => [x - (dz * d) / width, z + (dx * d) / width]
  const centre: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return {
    width,
    centre,
    yaw: Math.atan2(-dz, dx),
    points: [side(a, half), side(a, -half), side(b, -half), side(b, half)],
    tags: {},
  }
}
