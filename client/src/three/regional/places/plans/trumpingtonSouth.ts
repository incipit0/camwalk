import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres north of the bend by Lensfield Road, then east of the mapped line of Trumpington Street. */
export const street = (s: number, r: number): Vec2 => [
  308.2 - 0.25505 * s + 0.96692 * r,
  655 - 0.96692 * s - 0.25505 * r,
]
/** Direction of the street. In its frame +X runs north and +Z east. */
export const bearing = 1.82869

// Furniture on the pavement. ../trumpingtonSouth.ts draws each piece.
export const candle: Vec2 = [294.7, 586.1],
  letterBox: Vec2 = [295.3, 588.5],
  totem: Vec2 = [294.4, 584.4],
  cabinet: Vec2 = [291.6, 565],
  stands: Vec2[] = [
    [296.2, 576.4],
    [295.1, 573.6],
    [294, 570.8],
  ],
  lamps: Vec2[] = [
    [297.6, 641.2],
    [290.8, 615.1],
  ],
  signals: Vec2[] = [
    [284.6, 558.6],
    [276.4, 562],
  ],
  pier: Vec2 = [314.74, 638.42],
  roundel = street(14.2, 9.6),
  island = street(47, 0.3)
/** Garden wall of the cottage at the corner. */
export const gardenLine: Vec2[] = [
  [315.6, 650.4],
  [317.5, 657.6],
  [318.6, 658.8],
  [337.8, 657],
  [338.6, 652.8],
]
/** Point before the tall stucco pair, by its distance along the front and out from it. */
export const before = (u: number, v: number): Vec2 => [
  304.1 + 0.24077 * u - 0.97058 * v,
  590.7 + 0.97058 * u + 0.24077 * v,
]

type Solid = NonNullable<PlacePlan['solids']>[number]
const post = (name: string, [x, z]: Vec2, half: number, height: number): Solid => [
  name,
  [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
  ],
  height,
]

export default {
  bounds: [274, 543, 341, 672],
  homes: [
    'w166254830',
    'w134022573',
    'w166254831',
    'w166254829',
    'w166254839',
    'w166254838',
    'w166254837',
    'w166254832',
    'w166254833',
    'w166254841',
    'w166254840',
    'w166254834',
    'w134053928',
  ],
  ways: ['w1094374095', 'w134053915'],
  unraised: ['w1094374095'],
  mouths: { w874663932: 3.3 },
  closed: ['w134053915'],
  trees: [
    [331, 653.6, 9.1, 6, 'Taxus'],
    [335.4, 654.6, 8, 5],
  ],
  walls: [
    ['garden', gardenLine, 0.35, 1.9],
    [
      'yard',
      [
        [318.1, 637.2],
        [318.7, 639.1],
      ],
      0.12,
      1.9,
    ],
  ],
  solids: [
    // Front gardens and basement areas behind their railings, with the flights that cross them
    [
      'garden-10',
      [
        [299.4, 577.2],
        [303.4, 587.7],
        [307, 586.4],
        [302.9, 575.8],
      ],
      1.3,
    ],
    [
      'steps-10',
      [
        [301.8, 585.4],
        [302.6, 587.5],
        [303.3, 587.2],
        [302.5, 585.2],
      ],
      0.5,
    ],
    [
      'court-9',
      [
        [303.4, 587.7],
        [302.3, 591.1],
        [309.6, 589.1],
        [308.5, 585.9],
      ],
      1.1,
    ],
    ['area-7', [before(0, 0), before(0, 1.85), before(21, 1.75), before(21, 0)], 1.1],
    // The low shops stand in front of the mapped wall of No. 3
    [
      'shops-3',
      [
        [309.2, 618.4],
        [312.1, 629.6],
        [314.5, 629],
        [311.4, 617.8],
      ],
      3.1,
    ],
    [
      'area-2',
      [
        [312.6, 631.5],
        [314.3, 638.1],
        [313.5, 638.3],
        [311.8, 631.7],
      ],
      1.1,
    ],
    [
      'steps-2',
      [
        [312.2, 629.9],
        [312.6, 631.5],
        [311.8, 631.7],
        [311.4, 630.1],
      ],
      0.4,
    ],
    post('pier-2', pier, 0.34, 2.2),
    post('lantern-2', [316.3, 638.2], 0.08, 2.8),
    post('candle', candle, 0.17, 5),
    post('letter-box', letterBox, 0.34, 1.5),
    post('totem', totem, 0.2, 3),
    post('cabinet', cabinet, 0.4, 1.5),
    post('roundel', roundel, 0.06, 2.5),
    ...lamps.map((p, i) => post('lamp-' + i, p, 0.1, 5)),
    ...signals.map((p, i) => post('signal-' + i, p, 0.1, 3)),
    ...stands.map((p, i) => post('stand-' + i, p, 0.35, 0.8)),
    ['island', [street(45.7, -0.1), street(48.3, -0.1), street(48.3, 0.7), street(45.7, 0.7)], 1],
  ],
} satisfies PlacePlan
