import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Inside the two wings of w135695830. U follows the central elevation,
// V is out towards the lawn and Lynfield Lane.
export const yaw = Math.atan2(12.3, 14.5)
export function court(u: number, v: number): Vec2 {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [1649.6 + u * c + v * s, -1419.1 + v * c - u * s]
}
export const pool = { x: 9.51, z: 6.468, wide: 12.785, deep: 6.357, high: 0.435 }
const { x, z, wide: w, deep: d, high } = pool
export default {
  bounds: [1649, -1432, 1673, -1408],
  solids: [
    [
      'pool',
      [
        court(x - w / 2, z - d / 2),
        court(x + w / 2, z - d / 2),
        court(x + w / 2, z + d / 2),
        court(x - w / 2, z + d / 2),
      ],
      high,
    ],
  ],
} satisfies PlacePlan
