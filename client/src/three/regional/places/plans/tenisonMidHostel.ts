import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres along the front of the hostel from its north corner, then out towards Tenison Road. */
export const front = (u: number, out: number): Vec2 => [
  1228.8 - 0.3147 * u - 0.9491 * out,
  792.5 + 0.9491 * u - 0.3147 * out,
]
/** Position and size of each shrub in the bed before the brick house. */
export const shrubs: [Vec2, number][] = [
  [front(13.6, 2.6), 1.1],
  [front(15.2, 2.9), 1.4],
  [front(16.8, 2.5), 1.2],
  [front(18.3, 2.4), 1.3],
]
/** Low posts with a chain at the back of the pavement. */
export const chain: Vec2[] = [front(12.4, 4.6), front(19.4, 3.9)]
type Solid = NonNullable<PlacePlan['solids']>[number]
const square = (name: string, [x, z]: Vec2, r: number, height: number): Solid => [
  name,
  [
    [x - r, z - r],
    [x + r, z - r],
    [x + r, z + r],
    [x - r, z + r],
  ],
  height,
]

export default {
  bounds: [1217, 790, 1229, 813],
  walls: [['chain', chain, 0.1, 0.6]],
  solids: shrubs.map(([at, size], i) => square('shrub-' + i, at, size * 0.4, size)),
} satisfies PlacePlan
