import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// From the middle of the library's west wall, positive x is towards Blinco
// Grove and positive z towards Rock Road. The gate faces the south wing.
export function at(x: number, z: number): Vec2 {
  return [1683.15 + 0.15483 * x - 0.98794 * z, 1968.8 + 0.98794 * x + 0.15483 * z]
}

export default {
  bounds: [1674, 1955, 1726, 1978],
  walls: [
    ['front', [at(-6.72, 6.32), at(4.22, 6.32)], 0.28, 1.26],
    ['gate', [at(6.2, 6.32), at(6.75, 6.32)], 0.28, 1.26],
    ['side', [at(6.75, 6.32), at(6.75, 0.14)], 0.16, 1.1],
    ['garden', [at(-6.1, -26.2), at(-6.1, -39.5), at(6.18, -39.5), at(6.18, -28.3)], 0.58, 1.43],
  ],
  trees: [
    [...at(-4.13, 3.61), 4.7, 3.2],
    [...at(3.7, -36.93), 7.6, 5.1],
    [...at(-4.01, -32.3), 5.1, 3.9],
  ],
} satisfies PlacePlan
