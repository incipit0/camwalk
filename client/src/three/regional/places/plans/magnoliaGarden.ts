import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// From the front corner of the long wing, towards the west drive.
// Positive z faces Magnolia Close.
export function at(x: number, z: number): Vec2 {
  return [1949.5 - 0.9591 * x - 0.283 * z, 1984.9 + 0.283 * x - 0.9591 * z]
}
export default {
  homes: ['w172265142'],
  bounds: [1942, 1982, 1961, 1996],
  walls: [['screen', [at(1.1, 1.69), at(4.4, 1.69)], 0.27, 2.2]],
} satisfies PlacePlan
