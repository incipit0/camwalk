import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** From distances along the front of the University Arms to Parker's Piece, and out from it. */
const arms = ([u, v]: Vec2): Vec2 => [554.9 + 0.7701 * u + 0.638 * v, 165.3 - 0.638 * u + 0.7701 * v]
/** Railings either side of the steps up to its garden doors. */
export const hotelRail: [Vec2[], Vec2[]] = [
  (
    [
      [-61.6, 35.9],
      [-61.5, 37.6],
      [-51.2, 37.6],
      [-50.8, 35.7],
      [-45.3, 35.6],
    ] as Vec2[]
  ).map(arms),
  (
    [
      [-41.1, 35.6],
      [-36.6, 35.8],
      [-28, 34.9],
      [-23.6, 34.7],
      [-19.3, 33.4],
      [-12.9, 33.2],
      [-4.2, 32],
      [14.8, 28.6],
      [14.4, 26.4],
    ] as Vec2[]
  ).map(arms),
]
/** The same walls of the hotel, from Regent Street on. */
export const hotelWall: Vec2[] = (
  [
    [-61.6, 35.3],
    [-51.6, 36],
    [-51.4, 33.4],
    [-36.8, 33.8],
    [-25.7, 32.2],
    [-21.5, 31.6],
    [-15.2, 30.5],
    [-13, 31],
    [-10.8, 29.9],
    [-4.2, 29.8],
    [-2.3, 28.6],
    [14.2, 26.1],
  ] as Vec2[]
).map(arms)
export const hotelLamps: Vec2[] = (
  [
    [-51, 36.7],
    [-45.3, 35.6],
    [-41.1, 35.6],
    [-28, 34.9],
    [-19.3, 33.4],
    [-8.5, 32.6],
    [2, 30.9],
    [12, 29.1],
  ] as Vec2[]
).map(arms)
type Four = [Vec2, Vec2, Vec2, Vec2]

export default {
  bounds: [529, 175, 586, 235],
  homes: [
    'w137151163',
    'w137151165',
    'w192113342',
    'w137151151',
    'w137151176',
    'w137151152',
    'w137151162',
    'w137151161',
    'w137151158',
    'w137151157',
    'w137151171',
    'w137151169',
    'w1216816175',
    'w137151175',
    'w137151166',
    'w137151156',
  ],
  walls: [
    ['hotel-a', hotelRail[0], 0.24, 1.15],
    ['hotel-b', hotelRail[1], 0.24, 1.15],
    // The Regent Hotel and Devonshire House, each side of their steps
    [
      'area-a',
      [
        [554.15, 298.1],
        [554.8, 299.3],
      ],
      0.1,
      1.1,
    ],
    [
      'area-b',
      [
        [555.8, 301.1],
        [561.3, 311.1],
      ],
      0.1,
      1.1,
    ],
    [
      'area-c',
      [
        [631.3, 434.6],
        [634, 439.9],
      ],
      0.1,
      1.3,
    ],
    [
      'area-d',
      [
        [634.9, 441.6],
        [637.7, 447],
      ],
      0.1,
      1.3,
    ],
  ],
  solids: [
    ...hotelLamps.map(
      ([x, z], i) =>
        [
          'lamp-' + i,
          [
            [x - 0.2, z - 0.2],
            [x + 0.2, z - 0.2],
            [x + 0.2, z + 0.2],
            [x - 0.2, z + 0.2],
          ] as Four,
          3,
        ] as const
    ),
    [
      'steps-hotel',
      [
        [555.5, 298.9],
        [556.4, 300.6],
        [555.4, 301.2],
        [554.5, 299.4],
      ],
      1,
    ],
    [
      'steps-house',
      [
        [635.6, 439.1],
        [636.4, 440.8],
        [634.9, 441.6],
        [634, 439.9],
      ],
      1,
    ],
    [
      'steps-pavilion',
      [
        [594.3, 166.1],
        [595.2, 166.4],
        [601.1, 148.6],
        [600.2, 148.3],
      ],
      0.45,
    ],
    [
      'porch',
      [
        [651.1, 391.4],
        [651.9, 390.7],
        [650, 388.6],
        [649.3, 389.3],
      ],
      3,
    ],
  ].map((s) => s as [string, Four, number]),
} satisfies PlacePlan
