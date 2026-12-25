import { box, on, posts, ranges, type Cover } from '../../churchillCollegeGrids'
import type { PlacePlan } from '../../places'

type Vec2 = [number, number]

export const covers: Cover[] = [
  // North Court to the west end of the ranges
  { from: [-41.2, -13.6], to: [-41.2, 0], level: 9 },
  { from: [-42.86, 1.6], to: [-0.2, 1.6], level: 8.66 },
  // Dining Hall range to the entrance range, then on to East Court
  { from: [50.75, -17.6], to: [50.75, 3.9], level: 8.36 },
  { from: [51.2, 12.1], to: [51.2, 30.8], level: 7.84 },
  // Buttery to Wolfson Hall
  { from: [1.4, 14.3], to: [1.4, 24.1], level: 8.2 },
  { from: [1.4, 24.1], to: [1.4, 33.6], level: 7.85 },
]
/** Middle of each sculpture and its turn: Four-Square on the west lawn, then the folded leaf. */
export const fourSquare = { at: on(ranges, -21.3, 13.4), yaw: -0.75 }
export const leaf = { at: on(ranges, 74.6, 22.4), yaw: -0.3657 }
/** Tables on the lawn between Wolfson Hall and East Court. */
export const tables: [u: number, v: number, turn: number][] = [
  [21, 36, 0.1],
  [27.5, 33.5, -0.2],
  [28.5, 40.5, 0.3],
  [21.5, 43.5, 0],
  [35, 37.5, 0.15],
  [35.5, 45, -0.1],
]
/** Yew hedge between the lawn and the covered way. */
export const yew: Vec2[] = [on(ranges, 54.9, 27.6), on(ranges, 69.4, 27.6)]

/** Low concrete walls round the two ponds of the forecourt. */
export const pondWalls: Vec2[][] = [
  [82.5, 15.1, 87.8, 30.5],
  [82.8, -15.6, 87.9, 5.7],
].map(([u, v, U, V]) => {
  const [a, b, c, d] = box(ranges, u, v, U, V)
  return [a, b, c, d, a]
})

const square = ([x, z]: Vec2, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export default {
  bounds: [-1043, -1021.5, -910, -929.5],
  // Tops and crowns from the height survey of December 2019. Kinds are not known. Six more are mapped.
  trees: [
    // Lawn west of the ranges
    [-1006, -1052, 16.3, 7.5],
    [-1063, -1019, 10, 10],
    [-1006.5, -1015.5, 19.2, 7],
    [-1081, -991, 7.4, 6.5],
    [-1062, -985, 13, 7],
    [-1104.5, -994.5, 9.5, 8.5],
    // Library and the southern lawns
    [-1066, -953.5, 18.2, 10],
    [-1083.5, -926.5, 15, 5.5],
    [-1043.5, -920, 15.6, 6.5],
    [-1029, -913, 14.3, 5.5],
    [-1006.5, -913, 10.9, 5],
    // Towards Storey's Way
    [-933.5, -912.5, 7.5, 6.5],
    [-931.5, -873, 12.3, 6],
    [-956, -927.5, 6, 4],
    // In the courts
    [-1038, -890, 9.5, 7.5],
    [-977, -880.5, 13.5, 9.5],
    [-966, -989, 12, 5],
    [-942.5, -982, 10.7, 6],
    [-939, -972, 10.2, 6],
    // Birches of Cowan Court
    [-1159.5, -923.5, 7.6, 3, 'Betula'],
    [-1152, -921.5, 6.6, 2.6, 'Betula'],
    [-1156, -921, 5.8, 2.2, 'Betula'],
    [-1161.5, -920.5, 7, 2.6, 'Betula'],
    [-1153.5, -917, 7.2, 2.8, 'Betula'],
    [-1157.5, -915.5, 6.2, 2.4, 'Betula'],
    [-1149.5, -914.5, 5, 2.2, 'Betula'],
    [-1160.5, -913, 6.4, 2.6, 'Betula'],
    // Belt along Madingley Road
    [-1014, -881, 14.9, 8],
    [-1005, -880.5, 14.8, 8],
    [-1151.5, -885, 12.5, 6],
    [-1140, -878, 17.8, 8],
    [-1159.5, -876.5, 16.4, 11],
    [-1149, -869.5, 16, 7],
    [-1124, -869, 16.6, 5.5],
    [-1132.5, -866, 13.9, 6],
    [-1116.5, -861.5, 16.4, 8],
    [-1094.5, -852, 21.6, 9],
  ],
  walls: [
    ['yew hedge', yew, 1.1, 1.55],
    ...pondWalls.map((line, i): [string, Vec2[], number, number] => ['pond wall ' + i, line, 0.3, 0.42]),
  ],
  solids: [
    ...covers.flatMap((c) =>
      posts(c).map(([u, v]): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
        'post of the covered way',
        box(ranges, u - 0.16, v - 0.16, u + 0.16, v + 0.16),
        2.5,
      ])
    ),
    ['Four-Square', square(fourSquare.at, 1.5), 4.3],
    ['folded leaf', square(leaf.at, 1.55), 3.4],
    ...tables.map(([u, v]): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'table on the lawn',
      box(ranges, u - 1.4, v - 1.05, u + 1.4, v + 1.05),
      0.78,
    ]),
  ],
} satisfies PlacePlan
