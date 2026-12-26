import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// East from the turning off Cavendish Avenue, then north into the lawn.
// The mature trees are in surveyedGardensSouth.
export const at = (u: number, n: number): Vec2 => [
  1517.3 + 0.98284 * u - 0.18445 * n,
  2161.8 - 0.18445 * u - 0.98284 * n,
]

export default {
  bounds: [1515, 2103, 1592, 2156],
  walls: [
    ['west', [at(5.89, 29.49), at(5.89, 9.48), at(8.45, 6.65), at(25.96, 6.65)], 0.68, 0.89],
    ['middle', [at(28.51, 6.65), at(61.95, 6.65)], 0.65, 0.92],
    ['east', [at(65.35, 6.65), at(75.95, 6.65)], 0.71, 0.81],
  ],
} satisfies PlacePlan
