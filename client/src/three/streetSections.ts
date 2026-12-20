import type { Vec2 } from '../geo'

type Point = [number, number, number]
export type Section = { along: number; centre: Vec2; point: (offset: number, y: number) => Point }

// Use the same mitre for a stone course and the rail fixed to it.
// The offset is positive to the west on a southbound street.
export function streetSections(points: Vec2[]) {
  const normals = points.slice(1).map(([x, z], i) => {
    const [x0, z0] = points[i],
      d = Math.hypot(x - x0, z - z0)
    return [(z0 - z) / d, (x - x0) / d]
  })
  let along = 0
  return points.map((centre, i): Section => {
    const u = normals[i - 1] ?? normals[0],
      v = normals[i] ?? normals[i - 1]
    const q = Math.max(0.84, 1 + u[0] * v[0] + u[1] * v[1])
    if (i) along += Math.hypot(centre[0] - points[i - 1][0], centre[1] - points[i - 1][1])
    return {
      along,
      centre,
      point: (x, y) => [centre[0] + (x * (u[0] + v[0])) / q, y, centre[1] + (x * (u[1] + v[1])) / q],
    }
  })
}
