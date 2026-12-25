import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]

// Mapped axes, so that cars and posts keep their place beside the kerb.
export const streets = {
  argyle: [
    [1677.5, 627.1],
    [1650.4, 696.5],
    [1648.5, 707.5],
    [1648.2, 718],
    [1648.5, 727],
    [1649.9, 736.3],
    [1651.4, 743.1],
    [1654, 750],
    [1658.4, 757.8],
    [1663.5, 764.3],
    [1669.2, 770.7],
    [1673.7, 774.5],
    [1684.7, 780.8],
    [1700.2, 786.8],
  ],
  david: [
    [1669.2, 770.7],
    [1665.6, 776.2],
    [1646.9, 821.3],
  ],
  swann: [
    [1648.2, 718],
    [1617.7, 719],
  ],
  fletcher: [
    [1653.2, 689.7],
    [1625.3, 676.9],
  ],
} satisfies Record<string, Vec2[]>
export type Street = keyof typeof streets

/** A point s metres along a street and r to the right of its axis. Local +X then runs along it. */
export function beside(street: Street, s: number, r: number) {
  const line = streets[street]
  let i = 1
  for (; i < line.length - 1; i++) {
    const d = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    if (s <= d) break
    s -= d
  }
  const [a, b] = [line[i - 1], line[i]],
    d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return { x: a[0] + u * s - v * r, z: a[1] + v * s + u * r, yaw: Math.atan2(-v, u) }
}
const at = (street: Street, s: number, r: number): Vec2 => {
  const { x, z } = beside(street, s, r)
  return [x, z]
}
const block = (name: string, street: Street, [s, S]: Vec2, [r, R]: Vec2, height: number): Solid => [
  name,
  [at(street, s, r), at(street, S, r), at(street, S, R), at(street, s, R)],
  height,
]

/** Middle of each car, then its paint. A negative offset is the left side of the street. */
export const cars: [Street, s: number, r: number, paint: number][] = [
  ['argyle', 27, -1.98, 2],
  ['argyle', 32.3, -1.98, 6],
  ['argyle', 48.6, -1.98, 4],
  ['argyle', 54, -1.98, 0],
  ['argyle', 59.3, -1.98, 3],
  ['argyle', 80.6, -1.98, 3],
  ['argyle', 86, -1.98, 2],
  ['argyle', 106.6, -1.98, 1],
  ['argyle', 112, -1.98, 6],
  ['argyle', 123.4, -1.98, 6],
  ['argyle', 128.7, -1.98, 5],
  ['argyle', 141, -1.98, 7],
  ['argyle', 168.6, -1.98, 0],
  ['argyle', 174, -1.98, 6],
  ['argyle', 38.7, 1.98, 1],
  ['argyle', 104.6, 1.98, 2],
  ['argyle', 117, 1.98, 4],
  ['argyle', 135.4, 1.98, 3],
  ['argyle', 181.2, 1.98, 4],
  ['argyle', 186.6, 1.98, 1],
  ['david', 11.4, 0.46, 2],
  ['david', 17, 0.46, 6],
  ['david', 29.6, 0.46, 4],
  ['david', 41, 0.46, 1],
  ['fletcher', 13.6, -1.98, 6],
  ['fletcher', 19, -1.98, 6],
]
/** Telegraph poles and lamp columns at the back of the pavement. */
export const poles: Vec2[] = [
  at('argyle', 41, -3.9),
  [1644.4, 712.3],
  at('argyle', 147.8, 4.3),
  at('david', 23.4, -5.05),
]
export const lamps: [Street, s: number, r: number][] = [
  ['argyle', 23.4, -4.2],
  ['argyle', 63, -4.2],
  ['argyle', 90.4, 4.2],
  ['argyle', 126, 4.2],
  ['argyle', 160.6, -4.1],
  ['argyle', 178, 4.25],
  ['fletcher', 23.5, -4.2],
  ['david', 38, -5.2],
]
/** Wheeled bins in a row along the street. */
export const bins: [Street, s: number, r: number, count: number][] = [
  ['argyle', 21.3, -2.3, 3],
  ['swann', 11.6, -1.05, 2],
  ['david', 48.2, -5.1, 2],
]
const rack = [14.4, 18.8] as const
export const hoops = Array.from({ length: 5 }, (_, i) => rack[0] + (i * (rack[1] - rack[0])) / 4)

const curve: Vec2[] = [
  [1648.9, 752.6],
  [1647.3, 748.4],
  [1644.9, 740],
  [1643.3, 730.4],
  [1642.2, 719.7],
]
/** A point along the front of the inner row from its south end, and out towards the street. */
export function inner(s: number, out: number): Vec2 {
  let i = 1
  for (; i < curve.length - 1; i++) {
    const d = Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1])
    if (s <= d) break
    s -= d
  }
  const [a, b] = [curve[i - 1], curve[i]],
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return [
    a[0] + ((b[0] - a[0]) * s - (b[1] - a[1]) * out) / d,
    a[1] + ((b[1] - a[1]) * s + (b[0] - a[0]) * out) / d,
  ]
}
/** Garden walls stand in front of each pair of bays and leave the doors open. */
export const gardens: Vec2[] = [
  [0.1, 3.5],
  [6.1, 13.15],
  [15.7, 22.8],
  [25.3, 32.3],
]
export const wing: [Vec2, Vec2, Vec2, Vec2] = [
  [1709.1, 803.9],
  [1708.1, 806.4],
  [1705.7, 805.4],
  [1706.7, 802.9],
]

// The first word of each name tells ../argyleCurve.ts what to draw.
export const walls: Wall[] = [
  ...gardens.map(
    ([s, S], i): Wall => [
      'garden-' + i,
      [inner(s, 0.05), inner(s, 1.02), inner(S, 1.02), inner(S, 0.05)],
      0.22,
      0.8,
    ]
  ),
  [
    'board-north',
    [
      [1656, 695.5],
      [1653.3, 705.7],
    ],
    0.1,
    1.8,
  ],
  [
    'board-122',
    [
      [1664.7, 673.5],
      [1664.5, 675],
    ],
    0.1,
    1.9,
  ],
  [
    'board-129',
    [
      [1662.7, 679.9],
      [1662.1, 681.4],
    ],
    0.1,
    1.9,
  ],
  [
    'render-rosa',
    [
      [1680.3, 774.3],
      [1686.5, 776.65],
    ],
    0.24,
    2.2,
  ],
  [
    'green-rosa',
    [
      [1686.5, 776.65],
      [1687.4, 777],
    ],
    0.1,
    2.1,
  ],
  [
    'black-yard',
    [
      [1649.6, 753.7],
      [1651.1, 756.1],
    ],
    0.12,
    2,
  ],
  [
    'brick-shop',
    [
      [1651.1, 756.1],
      [1654, 760.7],
      [1657.8, 766.1],
    ],
    0.24,
    1.95,
  ],
  [
    'brick-pier',
    [
      [1648.95, 752.7],
      [1649.6, 753.7],
    ],
    0.3,
    2.2,
  ],
  [
    'brick-david',
    [
      [1667.4, 786],
      [1663.33, 795.8],
    ],
    0.24,
    1.9,
  ],
  [
    'board-alley',
    [
      [1663.33, 795.8],
      [1682.34, 804.42],
      [1703.57, 814.74],
    ],
    0.1,
    1.8,
  ],
  [
    'board-charles',
    [
      [1703.57, 814.74],
      [1707, 805.94],
    ],
    0.1,
    1.8,
  ],
  [
    'board-south',
    [
      [1668.4, 802.5],
      [1680.86, 807.6],
      [1697.3, 816.2],
    ],
    0.1,
    1.8,
  ],
  ['board-swann', [at('swann', 8.6, 5.25), at('swann', 29, 5.25)], 0.1, 1.8],
  [
    'board-yard',
    [
      [1635.2, 720.15],
      [1621.4, 720.6],
      [1621.4, 736],
    ],
    0.1,
    1.8,
  ],
  [
    'palisade-railway',
    [
      [1605.3, 669.7],
      [1603.5, 676.3],
    ],
    0.12,
    2,
  ],
  ['hedge-david', [at('david', 58.5, -5.2), at('david', 58.5, 1.2)], 0.8, 1.7],
  ['hedge-fletcher', [at('argyle', 72, 5.2), at('argyle', 77.6, 5)], 0.9, 2.1],
]

export default {
  bounds: [1603, 630, 1710, 828],
  homes: [
    'w133171374',
    'w133171366',
    'w775148870',
    'w133172081',
    'w133169122',
    'w133169129',
    'w133169130',
    'w133172084',
    'w133171369',
    'w1447352070',
    'w1447352071',
    'w1447352072',
    'w1447352073',
    'w1447352074',
    'w1447352075',
    'w1447352076',
    'w1447352077',
    'w1447352078',
    'w133171371',
  ],
  ways: ['w4196778', 'w4196782'],
  unraised: ['w4196778', 'w4196782'],
  // Surveyed crowns, with growth since 2019. The small one beside Swann's Terrace is from a photograph.
  trees: [
    [1688, 728, 13, 10],
    [1680, 741, 7, 4],
    [1638, 752, 6.5, 3.5],
    [1633, 731, 6.8, 3.5],
    [1651, 772.5, 7, 5],
    [1642, 798, 6.4, 3.3],
    [1698, 808, 7.5, 3],
    [1642.7, 712.5, 5.5, 3.2],
  ],
  walls,
  solids: [
    ...cars.map(([street, s, r], i) =>
      block('car-' + i, street, [s - 2.1, s + 2.1], [r - 0.87, r + 0.87], 1.45)
    ),
    ...bins.map(([street, s, r, n], i) =>
      block('bins-' + i, street, [s - n * 0.33, s + n * 0.33], [r - 0.36, r + 0.36], 1.1)
    ),
    block('rack', 'argyle', [rack[0] - 0.1, rack[1] + 0.1], [-2.6, -1.8], 0.85),
    ['wing', wing, 4.8],
    ...poles.map(
      ([x, z], i): Solid => [
        'pole-' + i,
        [
          [x - 0.13, z - 0.13],
          [x + 0.13, z - 0.13],
          [x + 0.13, z + 0.13],
          [x - 0.13, z + 0.13],
        ],
        8,
      ]
    ),
  ],
} satisfies PlacePlan
