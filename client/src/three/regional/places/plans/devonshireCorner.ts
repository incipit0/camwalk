import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres along a line from its first point, then out to the right of travel. */
const along =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, out: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z)
    return [x + ((X - x) * u - (Z - z) * out) / d, z + ((Z - z) * u + (X - x) * out) / d]
  }
// Fronts on Mill Road, each measured from its left end as seen from the street.
const box = along([1508.2, 546.9], [1503.5, 544.4]),
  mansard = along([1513.2, 549.5], [1508.2, 546.9]),
  west = along([1518.2, 552.1], [1513.2, 549.5]),
  east = along([1522.7, 554.5], [1518.2, 552.1])
export const flats = along([1534.8, 567.5], [1520.6, 560.1]),
  cottages = along([1578.2, 592.3], [1534.7, 570.2]),
  /** The service road behind the flats, with its bays on the right. */
  yard = along([1524.7, 582.4], [1570.5, 606.3])

type Solid = NonNullable<PlacePlan['solids']>[number]
const slab = (name: string, at: typeof box, [l, r]: Vec2, [near, far]: Vec2, height: number): Solid => [
  name,
  [at(l, near), at(r, near), at(r, far), at(l, far)],
  height,
]
/** Low brick walls in front of the houses, then the open doorways between them. */
export const frontWalls: Vec2[][] = [
  [east(0, 0.05), east(0, 0.79), east(3.3, 1.08)],
  [west(1.8, 1.25), west(5.6, 1.48)],
  [mansard(1.9, 1.32), mansard(5.6, 1.05)],
]
export const signWall = [flats(6.3, 4.2), flats(10.2, 4.2)]
/** Picket fences behind the cottages, between the gates. */
export const pickets = [
  [0.3, 7.8],
  [9, 13.6],
  [14.8, 15.8],
  [19.9, 22],
  [23.2, 25.2],
  [29.6, 30.6],
  [31.8, 40.8],
  [42, 48.5],
].map((run) => run.map((u) => cottages(u, -11)))
export const palisade: Vec2[] = [
  [1581.6, 621.6],
  [1549, 692.8],
]
export const rearHedge = [flats(4, -13.75), flats(15.6, -14.5)]
/** Second and fifth of six bays. */
export const cars = [1, 4].map((i) => yard(5.25 + i * 2.5, 4.1))
export const bins: [at: Vec2, tint: string, size: number, wide: number][] = [
  [[1490.1, 570.6], '#2c62a8', 1.05, 1.1],
  [[1490.95, 570.9], '#7a2f63', 1, 0.95],
  [[1492.1, 571.3], '#7a2f63', 1.2, 2.05],
  [[1516.5, 573.6], '#26292b', 1, 1],
  [[1516.2, 574.3], '#2f5c43', 1, 1],
]
/** Lamps that stand on open paving. */
export const lamps: Vec2[] = [
  [1502.9, 543.05],
  [1530.4, 547.3],
]

export default {
  bounds: [1484, 536, 1638, 695],
  homes: [
    'w134949672',
    'w135009407',
    'w135009399',
    'w135009384',
    'w135009385',
    'w135009390',
    'w134949673',
    'w1044437816',
    'w1306123011',
    'w1306123012',
    'w225279123',
    'w1337816014',
    'w1183464760',
  ],
  ways: ['w135001640', 'w135001641'],
  closed: ['w135001640', 'w135001641'],
  trees: [
    [1542.2, 569.4, 10, 7, 'Robinia'],
    // A dark evergreen, taken for a holly. Taxus gives the nearest shape.
    [1547.2, 570.6, 6, 4.2, 'Taxus'],
    [1573, 584.6, 8, 4],
    // The first crown is drawn narrower than surveyed, to clear the raised footway.
    [1565, 564.2, 15, 5.6, 'Acer'],
    [1574.2, 561.2, 13, 7, 'Acer'],
    [1571, 552, 15, 9, 'Acer'],
    [1519, 587.4, 9, 5],
  ],
  walls: [
    ...frontWalls.map((line, i): [string, Vec2[], number, number] => ['front-' + i, line, 0.2, 0.7]),
    ['sign', signWall, 0.24, 1.2],
    ['hedge', rearHedge, 0.5, 1.1],
    ['planting', [cottages(1.5, 2.5), cottages(46, 2.7)], 0.6, 0.9],
    ['palisade', palisade, 0.1, 1.8],
    ...pickets.map((line, i): [string, Vec2[], number, number] => ['picket-' + i, line, 0.08, 0.9]),
  ],
  solids: [
    slab('shop', box, [0, 5.32], [0, 0.72], 2.8),
    slab('planter', box, [3.5, 5.7], [0.84, 1.22], 0.9),
    slab('bay-384', mansard, [2.6, 4.9], [0, 0.78], 2.6),
    slab('bay-385', west, [2.74, 5.04], [0, 0.78], 2.6),
    slab('bay-390', east, [1.15, 3.45], [0, 0.78], 2.6),
    slab('steps-east', flats, [3.86, 6.04], [0, 4.45], 3.5),
    slab('steps-west', flats, [10.48, 12.66], [0, 4.45], 3.5),
    ...[5.25 + 2.5, 5.25 + 10].map((s, i) => slab('car-' + i, yard, [s - 0.9, s + 0.9], [2, 6.2], 1.45)),
    ...bins.map(
      ([[x, z], , size, wide], i): Solid => [
        'bin-' + i,
        [
          [x - 0.3 * size * wide, z - 0.36 * size],
          [x + 0.3 * size * wide, z - 0.36 * size],
          [x + 0.3 * size * wide, z + 0.36 * size],
          [x - 0.3 * size * wide, z + 0.36 * size],
        ],
        1.05 * size,
      ]
    ),
    ...lamps.map(
      ([x, z], i): Solid => [
        'lamp-' + i,
        [
          [x - 0.1, z - 0.1],
          [x + 0.1, z - 0.1],
          [x + 0.1, z + 0.1],
          [x - 0.1, z + 0.1],
        ],
        8,
      ]
    ),
    // The bench on the bridge, with its back to the painted wall.
    [
      'bench',
      [
        [1599.75, 592.9],
        [1601.45, 593.7],
        [1601.2, 594.25],
        [1599.5, 593.45],
      ],
      0.8,
      'deck',
    ],
  ],
} satisfies PlacePlan
