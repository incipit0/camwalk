import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** The plaza grid in metres. X runs east and Z south from the kerb of the north beds. */
export const origin: Vec2 = [-1895.7, -734.1]
export const turn = -0.1263
export const toMap = ([x, z]: Vec2): Vec2 => [
  origin[0] + x * Math.cos(turn) + z * Math.sin(turn),
  origin[1] - x * Math.sin(turn) + z * Math.cos(turn),
]

/** The beds of the 2024 paving, as mapped. The last lies on the avenue corner. */
export const beds: Record<
  'west' | 'middle' | 'east' | 'lawn' | 'hub1' | 'hub2' | 'hub3' | 'hub4' | 'avenue',
  Vec2[]
> = {
  west: [
    [-25.4, 0],
    [-25.3, -5.9],
    [-18.1, -5.5],
    [-18.3, 0.2],
  ],
  middle: [
    [-11.4, 0],
    [-11.4, -5.3],
    [-3.2, -5.1],
    [-3.3, 0],
  ],
  east: [
    [3.7, -0.1],
    [3.9, -4.9],
    [17, -4.5],
    [16.9, 0],
  ],
  lawn: [
    [23.7, 0.1],
    [23.7, -6.6],
    [27.5, -8.4],
    [31.5, -9.4],
    [34.6, -8.8],
    [34, -5.8],
    [31.4, -2],
    [27.6, 0.4],
  ],
  hub1: [
    [-43.8, 16.4],
    [-43.8, 8.9],
    [-35.5, 8.8],
    [-35.4, 16.2],
  ],
  hub2: [
    [-25.9, 16.6],
    [-26.1, 9.1],
    [-17.6, 9],
    [-17.6, 16.5],
  ],
  hub3: [
    [-11.8, 16.5],
    [-11.9, 8.9],
    [-3.5, 8.9],
    [-3.4, 16.3],
  ],
  hub4: [
    [3.3, 16.5],
    [3.1, 8.9],
    [16.8, 8.7],
    [16.8, 12.3],
    [9.5, 16.3],
  ],
  avenue: [
    [55.1, 20.8],
    [47.4, 9],
    [58.2, 9.1],
    [56.57, 21.5],
  ],
}

/** Centre and turn of each long axis. The two by the oval lawn are placed by eye. */
export const benches: [x: number, z: number, turn: number][] = [
  [-12.5, -2.5, Math.PI / 2],
  [-2.2, -2.4, Math.PI / 2],
  [29.8, 1.4, 1.35],
  [43.3, -6.6, 1.95],
  [46.8, 0.8, 0],
  [-16.6, 12.6, Math.PI / 2],
  [2.3, 12.6, Math.PI / 2],
]
/** Pairs stand along the kerb of a bed. */
export const bins: Vec2[] = [
  [3.2, -1.3],
  [-17.8, -1.2],
  [17.5, -1.2],
  [-26.7, 10.6],
]
export const lamps: Vec2[] = [-43.4, -33, -22.6, -12.2, -1.6, 8.8, 18.6, 27.5].map((x) => [x, 1.1])
/** The gaps at the avenue line up with the two paths that cross it. */
export const bollards = Array.from({ length: 14 }, (_, i): Vec2 => [58.23 + i * 0.197, 6.65 - i * 1.485])

/** Pairs of cycle hoops along the south wing, spaced as in the June 2024 view. */
export const wall = -0.1294
export const hoops = [86, 84.3, 82.6, 74, 67, 63.3, 61.2, 52.2, 50, 40.7, 38.3, 33.6, 28.5, 26.3].map(
  (v): Vec2 => {
    const x = 38.4 - (v - 21.2) * 0.991
    return [x, -31.6 - (x - 38.4) * Math.tan(wall)]
  }
)

/** North edge of the lawn, from the west, and the low blocks that retain it. */
export const lawnEdge: Vec2[] = [
  [-31.9, -37.1],
  [-9.3, -34.5],
  [0.8, -30.7],
  [12.9, -31.1],
  [34, -27.4],
  [34.6, -23.4],
]
export const blocks: [a: Vec2, b: Vec2][] = [
  [
    [-7.6, -33.9],
    [-3.2, -32.2],
  ],
  [
    [6, -30.9],
    [11.4, -31.1],
  ],
  [
    [27.4, -28.6],
    [33.4, -27.5],
  ],
]

/**
 * Third Nature, in columns from the west and each from the south. Crowns are wider
 * than the photographed foliage, which the tree renderer draws inside them.
 */
const lawn: PlacePlan['trees'] = [
  [-1910, -746.5, 4, 4, 'Malus'],
  [-1908.4, -754.9, 10, 5.6, 'Betula'],
  [-1907.2, -764.6, 4, 3.2, 'Catalpa'],
  [-1901.2, -745.2, 6, 6.6, 'Pinus'],
  [-1899.3, -753.4, 9, 4, 'Ginkgo'],
  [-1898, -763.1, 10, 5.2, 'Salix'],
  [-1892.3, -743.9, 8, 2.8, 'Cordyline'],
  [-1891.1, -752.4, 11, 3, 'Cupressus'],
  [-1889.2, -761.6, 6, 4, 'Magnolia'],
  [-1883.6, -742.1, 5, 3.8, 'Crataegus'],
  [-1882.4, -751, 5, 4.6, 'Rhus'],
  [-1880.9, -759.6, 5, 4.2, 'Prunus'],
  [-1874.6, -741.2, 8, 5.6, 'Cupressus nootkatensis'],
  [-1873.3, -749.5, 6, 3.6, 'Trachycarpus'],
  [-1871.8, -757.8, 4, 4, 'Taxus'],
]

type Quad = [Vec2, Vec2, Vec2, Vec2]
function quad(x: number, z: number, along: number, across: number, spin = 0): Quad {
  const [c, s] = [Math.cos(spin) / 2, Math.sin(spin) / 2]
  const corner = (i: number, j: number) =>
    toMap([x + i * along * c + j * across * s, z - i * along * s + j * across * c])
  return [corner(-1, 1), corner(-1, -1), corner(1, -1), corner(1, 1)]
}
// A bed stops a walker just inside its kerb.
function planted(points: Vec2[]): Quad {
  const [x, z] = [0, 1].map((i) => points.reduce((sum, p) => sum + p[i], 0) / points.length)
  return points.map(([u, v]) => toMap([u + (x - u) * 0.06, v + (z - v) * 0.06])) as Quad
}
const { lawn: long, hub4: angled, ...plain } = beds
const parts = {
  ...plain,
  long1: [long[0], long[1], long[2], long[7]],
  long2: [long[7], long[2], long[4], long[6]],
  angled1: [angled[0], angled[1], [9.5, 8.8] as Vec2, angled[4]],
  angled2: [angled[4], [9.5, 8.8] as Vec2, angled[2], angled[3]],
}

export default {
  bounds: [-1951, -779, -1832, -705],
  ways: [
    'w1442632621',
    'w1154731433',
    'w1302270339',
    'w1385836031',
    'w1302270335',
    'w1302270342',
    'w1385836032',
    'w1575395931',
    'w1526188606',
    'w1302272673',
    'w1302272674',
    'w1302270343',
    'w1442632620',
    'w1302278426',
  ],
  trees: lawn,
  solids: [
    ...Object.entries(parts).map(([name, points]): [string, Quad, number] => [
      'bed-' + name,
      planted(points),
      0.9,
    ]),
    ...benches.map(([x, z, spin], i): [string, Quad, number] => [
      'bench-' + i,
      quad(x, z, 3.5, 0.8, spin),
      0.46,
    ]),
    ...bins.map(([x, z], i): [string, Quad, number] => ['bins-' + i, quad(x, z, 0.5, 1.36), 1.25]),
    ...hoops.map(([x, z], i): [string, Quad, number] => ['hoops-' + i, quad(x, z, 1, 0.8, wall), 0.8]),
    ...lamps.map(([x, z], i): [string, Quad, number] => ['lamp-' + i, quad(x, z, 0.18, 0.18), 4]),
    ...bollards.map(([x, z], i): [string, Quad, number] => ['bollard-' + i, quad(x, z, 0.12, 0.12), 1]),
    ...blocks.map(([[a, b], [c, d]], i): [string, Quad, number] => [
      'block-' + i,
      quad((a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b), 0.45, Math.atan2(b - d, c - a)),
      0.4,
    ]),
  ],
} satisfies PlacePlan
