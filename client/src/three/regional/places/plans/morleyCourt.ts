import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// From the Blinco / Baldock corner, u along the row, z towards Baldock Way.
export function at(u: number, z: number): Vec2 {
  return [1852.3 + 0.20333 * u - 0.97911 * z, 1987 + 0.97911 * u + 0.20333 * z]
}
export default {
  homes: ['w177322331', 'w176973582', 'w177322328', 'w177322332'],
  bounds: [1851, 1985, 1879, 2028],
  walls: [
    ['back', [at(17.05, -10.23), at(17.05, -17.52), at(39.76, -17.52)], 0.53, 1.15],
    ['end', [at(40.11, -17.36), at(40.11, -2.21)], 0.56, 0.92],
    // Short clipped sections below the west windows. The doors are on
    // the opposite side of the flats and around the low southern end.
    ['north', [at(2.77, 0.6), at(5.81, 0.6)], 0.6, 0.62],
    ['middle', [at(11.45, 0.6), at(14.52, 0.6)], 0.6, 0.54],
    ['south', [at(20.25, 0.6), at(23.14, 0.6)], 0.6, 0.59],
    ['house', [at(27.28, 0.6), at(30.56, 0.6)], 0.6, 0.51],
  ],
} satisfies PlacePlan
