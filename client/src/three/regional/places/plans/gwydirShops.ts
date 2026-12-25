import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Garden wall of No. 97 along Gwydir Street, up to the first shop on that side. */
export const gardenLine: Vec2[] = [
  [1429.55, 457.55],
  [1429.45, 450.1],
]

export default {
  bounds: [1374, 432, 1434, 485],
  homes: ['w134913961', 'w134913962', 'w134913963', 'w134913964', 'w134913965'],
  walls: [['garden', gardenLine, 0.24, 1.8]],
  // Scholars House: the stair tower stands half a metre in front of the mapped wall.
  solids: [
    [
      'tower',
      [
        [1390.6, 460.74],
        [1392.66, 462.16],
        [1392.38, 462.57],
        [1390.32, 461.15],
      ],
      5,
    ],
  ],
} satisfies PlacePlan
