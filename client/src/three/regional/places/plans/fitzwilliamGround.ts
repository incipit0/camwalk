import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Edge 4 of w161649749 looks towards the cricket square. Measure from
// its left end, with positive out pointing towards the field.
export const front: Vec2 = [-764, -1809.4]
const dx = -7.1,
  dz = 8.5
export const width = Math.hypot(dx, dz)
export const yaw = Math.atan2(-dz, dx)
export const point = (u: number, out: number): Vec2 => [
  front[0] + (u * dx - out * dz) / width,
  front[1] + (u * dz + out * dx) / width,
]

export const posts = [0.2, 3.74, 7.34, 10.88]
export const seats = [1.92, 9.15]
export const fieldEdge: Vec2[] = [point(-21, -13), point(-5, -12.75), point(12, -13)]
type Solid = NonNullable<PlacePlan['solids']>[number]
function solid(name: string, u: number, out: number, w: number, d: number, h: number): Solid {
  return [
    name,
    [
      point(u - w / 2, out - d / 2),
      point(u + w / 2, out - d / 2),
      point(u + w / 2, out + d / 2),
      point(u - w / 2, out + d / 2),
    ],
    h,
  ]
}

// Private service drive. Keep the gap between the seats and the approach
// at the southwest end clear. Both are visible from the field.
export default {
  homes: ['w161649749'],
  bounds: [-776, -1819, -739, -1790],
  walls: [['field', fieldEdge, 0.58, 2.05]],
  solids: [
    ...posts.map((u, i) => solid('post-' + i, u, 1.57, 0.18, 0.18, 2.48)),
    ...seats.map((u, i) => solid('bench-' + i, u, 0.53, 2.44, 0.51, 0.87)),
  ],
} satisfies PlacePlan
