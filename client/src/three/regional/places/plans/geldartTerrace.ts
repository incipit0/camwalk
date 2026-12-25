import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]

/** Mapped middle of Mill Road from the foot of the bridge to Cavendish Road. */
export const axis: Vec2[] = [
  [1677.5, 627.1],
  [1689.4, 632.6],
  [1693.3, 635.7],
  [1699.2, 638.6],
  [1703.7, 639.9],
  [1731.9, 653.8],
  [1756.7, 665.1],
]
/** A point s metres along Mill Road and r to the south of its middle. */
export function mill(s: number, r: number): Vec2 {
  let i = 1
  for (; i < axis.length - 1; i++) {
    const d = Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1])
    if (s <= d) break
    s -= d
  }
  return beyond(axis[i - 1], axis[i])(s, r)
}
/** Metres along a line from its first point, then to its right. */
export const beyond = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return (s: number, r: number): Vec2 => [a[0] + u * s - v * r, a[1] + v * s + u * r]
}
// Fronts of the three rows from the west, with distance out towards the road.
export const pub = beyond([1687.1, 622.8], [1692.4, 625.2]),
  yard = beyond([1691.3, 609.3], [1695.1, 599.7]),
  pair = beyond([1692.4, 625.2], [1700.7, 629.4]),
  porch = beyond([1704.8, 631.4], [1713.6, 635.8]),
  geldart = beyond([1714.4, 636.3], [1740.1, 649.1]),
  /** Along the blank gable from Mill Road, then out over the plaza. */
  plaza = beyond([1740.1, 649.1], [1743.5, 642.5])

type Garden = [name: string, at: typeof pub, line: Vec2[], height: number, depth?: number]
const pitch = 28.71 / 6
/** Front gardens and yards. Walls leave out the way to each door. */
export const gardens: Garden[] = [
  [
    'pub',
    pub,
    [
      [5.72, 0.85],
      [5.72, 2.35],
    ],
    0.95,
    0.34,
  ],
  [
    'dark-1',
    pair,
    [
      [1.35, 1.9],
      [4.9, 1.9],
    ],
    1,
  ],
  [
    'dark-2',
    pair,
    [
      [5.95, 1.9],
      [9.25, 1.9],
    ],
    1,
  ],
  [
    'cream-1',
    porch,
    [
      [0.15, 1.9],
      [2.05, 1.9],
    ],
    0.9,
  ],
  [
    'cream-2',
    porch,
    [
      [3.2, 1.9],
      [5.5, 1.9],
    ],
    0.9,
  ],
  [
    'cream-3',
    porch,
    [
      [6.6, 1.9],
      [9.7, 1.9],
      [9.7, 0.15],
    ],
    0.9,
  ],
  ...Array.from({ length: 6 }, (_, j): Garden => {
    const door = (j + 0.5) * pitch + (j % 2 ? -1.25 : 1.25)
    const [l, r] = j % 2 ? [door + 0.55, (j + 1) * pitch] : [j * pitch, door - 0.55]
    // The wall turns back to the house at the end of each pair.
    const line: Vec2[] =
      j % 2
        ? [
            [l, 1.62],
            [r - 0.12, 1.62],
            [r - 0.12, 0.1],
          ]
        : [
            [l + 0.12, 0.1],
            [l + 0.12, 1.62],
            [r, 1.62],
          ]
    return ['terrace-' + j, geldart, line, [0.75, 0.9, 0.65, 0.8, 0.9, 0.7][j]]
  }),
]
export const wallLine = ([, at, line]: Garden) => line.map(([s, r]) => at(s, r))

export const beds: Vec2[][] = [
  // Along Cavendish Road in front of the letter, then below the yard wall
  [
    [1745.19, 645.7],
    [1746.29, 646.02],
    [1747.68, 641.21],
    [1746.58, 640.9],
  ],
  [
    [1743.93, 642.05],
    [1744.62, 642.41],
    [1747.05, 637.81],
    [1746.36, 637.45],
  ],
  // Silver grasses before No. 157
  [
    [1746.9, 635.4],
    [1747.5, 637.15],
    [1748.75, 637.5],
    [1749.1, 636.1],
  ],
]
export const letter: Vec2 = [1743.9, 645.2]
export const benches: [Vec2, yaw: number][] = [
  [[1745.6, 641.1], 1.086],
  [[1741.9, 650.5], 0.02],
]
export const stands: Vec2[] = [0, 0.95, 1.9].map((s): Vec2 => [1743.1 + 0.42 * s, 652.3 - 0.9 * s])
export const island = mill(21.4, -1.55)
export const lamps: { grey: Vec2; black: Vec2 } = { grey: [1747, 641.9], black: [1690, 627.6] }
/** Wheeled bins outside the terrace, then their colour. */
export const bins: [s: number, out: number, tint: string][] = [
  [5.2, 1.05, '#26282a'],
  [9.05, 1.05, '#1f3f78'],
  [14.85, 1.05, '#2f6a3c'],
  [18.6, 1.05, '#1f3f78'],
  [22.05, 2.15, '#1f3f78'],
  [22.75, 2.15, '#26282a'],
  [25.6, 2.15, '#1f3f78'],
  [26.3, 2.15, '#1f3f78'],
  [27, 2.15, '#2f6a3c'],
]

const square = (name: string, [x, z]: Vec2, half: number, height: number): Solid => [
  name,
  [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
  ],
  height,
]
/** Rectangle about a point, with its long side at a yaw. */
const turned = (name: string, [x, z]: Vec2, yaw: number, w: number, d: number, height: number): Solid => {
  const at = beyond([x, z], [x + Math.cos(yaw), z - Math.sin(yaw)])
  return [name, [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)], height]
}
const wing = (j: number): Solid => {
  const rear = beyond([1743.5, 642.5], [1717.8, 629.7])
  const l = 28.71 / 2 + (j - 3) * pitch + 1.9
  return ['wing-' + j, [rear(l, 0.1), rear(l + 2.9, 0.1), rear(l + 2.9, 4.1), rear(l, 4.1)], 5]
}
/** The way the letter faces: a little south of east. */
export const facing = 1.448

export default {
  bounds: [1664, 573, 1767, 657],
  homes: ['w133964148', 'w133964147', 'w133964151', 'w133964153', 'w133494119', 'w133495054'],
  trees: [
    [1740.9, 651.7, 6.5, 4.4],
    // North of the letter, which stays in view from Mill Road
    [1746.4, 643.2, 3, 1.7, 'Hippophae'],
    [1746.1, 639.2, 5.5, 4.2],
    [1745, 629, 7, 3.5],
  ],
  walls: [
    ...gardens.map((g): Wall => [g[0], wallLine(g), g[4] ?? 0.22, g[3]]),
    [
      'old',
      [
        [1743.5, 642.5],
        [1746.4, 637],
      ],
      0.3,
      1.9,
    ],
    [
      'fence',
      [
        [1746.4, 637],
        [1746.3, 633.3],
      ],
      0.1,
      1.8,
    ],
    [
      'passage',
      [
        [1713.6, 635.8],
        [1714.4, 636.3],
      ],
      0.1,
      1.9,
    ],
    // Beer garden of the Earl of Beaconsfield, drawn with that building
    ['yard', [yard(2.2, 0), yard(10.2, 0)], 0.24, 2.2],
    [
      'yard-east',
      [
        [1697.8, 610],
        [1701.4, 603.2],
      ],
      0.1,
      1.8,
    ],
  ],
  solids: [
    [
      'lean-to',
      [yard(0, 0), yard(2.2, 0), beyond([1696.8, 612.1], [1691.3, 609.3])(0, 2.2), [1696.8, 612.1]],
      3.6,
    ],
    wing(0),
    wing(2),
    turned('letter', letter, facing, 2.5, 1.36, 2.9),
    ...benches.map(([at, yaw], i) => turned('bench-' + i, at, yaw, 1.8, 0.45, 0.46)),
    ...stands.map((at, i) => turned('stand-' + i, at, facing, 0.1, 0.8, 0.8)),
    turned('island', island, -0.43, 2, 0.9, 1.1),
    square('lamp-grey', lamps.grey, 0.12, 6),
    square('lamp-black', lamps.black, 0.13, 8),
    ...bins.map(([s, out], i) => square('bin-' + i, geldart(s, out), 0.3, 1.05)),
  ],
} satisfies PlacePlan
