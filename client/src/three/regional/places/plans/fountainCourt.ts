import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Outline = [Vec2, Vec2, Vec2, Vec2]
/** Every wall of the first court of New Hall runs along one grid, turned 28 degrees. */
export const turn = -0.4887
const [c, s] = [Math.cos(turn), Math.sin(turn)]
/** Map point from metres south-east and south-west of the middle of the dome. */
export const court = (x: number, z: number): Vec2 => [-610.4 + x * c + z * s, -1135.5 - x * s + z * c]
const line = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => court(flat[i * 2], flat[i * 2 + 1]))
const slab = (x: number, z: number, w: number, d: number) =>
  line(x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2) as Outline

/** Round basin in the court: its middle, then the inner radius. */
export const basin = [-29.1, 0.7, 2.6] as const
/** Pond in the Fellows' Garden. */
export const pond = line(
  -20.2,
  33.2,
  -18.6,
  31.4,
  -15.4,
  30.7,
  -12.2,
  31.5,
  -10.9,
  33.6,
  -12,
  35.9,
  -15.2,
  36.9,
  -18.8,
  36.1
)
export const summerHouse: Vec2 = [-22.7, 52.3]
export const bench: Vec2 = [-10.6, 29.7]
/** Clay tubs along the edge of the terrace. */
export const tubs = [-4.9, -2.7, -1, 0.7, 2.4].map((x): Vec2 => [x, 26.9])
/** Wicker seats round a low table on the terrace. */
export const seats: Vec2[] = [
  [-2, 24.2],
  [11.2, 23.6],
]
/** Tables in front of the common room and beside the library. */
export const tables: [x: number, z: number, along: boolean][] = [
  [-46.8, -25.6, true],
  [-46.8, -22.9, true],
  [-47.4, 18.2, true],
]

export default {
  bounds: [-719, -1185, -607, -1084],
  ways: ['w155165990', 'w155166024'],
  // Crowns in the lidar survey of December 2019. The first three stand where
  // the map has a tree of no stated size.
  trees: [
    [-690.1, -1122.1, 16, 15],
    [-676.9, -1158.3, 17.4, 15],
    [-672.3, -1170.5, 23, 12],
    [-682.5, -1113, 17, 12],
    [-676, -1108.5, 16, 12],
    [-671, -1118, 20, 15],
    [-683, -1131, 15, 11],
    [-678, -1138, 17, 13],
    [-667, -1101, 14, 9],
    [-659, -1104, 14, 12],
    [-656, -1116, 7, 7],
    [-659, -1130, 9, 6],
    [-624, -1102, 21, 12],
    [-600, -1101, 16, 11],
    [-599, -1108, 15, 9],
    // The two small maples before the garden front
    [...court(-13.4, 25.6), 6, 5.4, 'Acer'],
    [...court(-20.9, 25.2), 5.6, 4.6, 'Acer'],
  ],
  walls: [
    [
      'ring',
      line(
        -28.63,
        5.48,
        -30.67,
        5.25,
        -32.43,
        4.21,
        -33.63,
        2.55,
        -34.05,
        0.55,
        -33.63,
        -1.45,
        -32.43,
        -3.11,
        -30.67,
        -4.15,
        -28.63,
        -4.38
      ),
      0.3,
      0.6,
    ],
    ['low-north', line(-17.15, -11.9, -17, -5.6), 0.36, 0.45],
    ['low-south', line(-17.1, 6.7, -17, 12), 0.36, 0.45],
    // The big border hides the edge of the terrace. Walkers reach it from the lawn at either end.
    ['border', line(-10.4, 28.4, 3.2, 28.4), 1.5, 1],
    ['bush', line(-10.9, 25.7, -7, 25.7), 2, 1.9],
    ['foot-west', line(-43.4, 21.75, -31.6, 21.7), 1, 0.7],
    ['foot-east', line(-20.4, 21.65, -11.8, 21.6), 1, 0.7],
  ],
  solids: [
    ['basin', slab(basin[0], basin[1], 5.4, 5.4), 0.55],
    ['pond-west', [pond[7], pond[0], pond[1], pond[2]], 0.4],
    ['pond-middle', [pond[2], pond[3], pond[6], pond[7]], 0.4],
    ['pond-east', [pond[3], pond[4], pond[5], pond[6]], 0.4],
    ['summer-house', slab(...summerHouse, 3.4, 3.4), 2.3],
    ['bench', slab(...bench, 2.3, 0.8), 0.8],
    ['flue', slab(20.55, 11.4, 1, 1), 10],
    ...tubs.map((p, i): [string, Outline, number] => ['tub-' + i, slab(...p, 0.7, 0.7), 1.5]),
    ...seats.map((p, i): [string, Outline, number] => ['seats-' + i, slab(...p, 2.3, 0.9), 0.8]),
    ...tables.map(([x, z, along], i): [string, Outline, number] => [
      'table-' + i,
      slab(x, z, along ? 2 : 1.5, along ? 1.5 : 2),
      0.75,
    ]),
  ],
} satisfies PlacePlan
