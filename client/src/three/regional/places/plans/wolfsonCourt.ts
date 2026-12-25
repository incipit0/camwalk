import type { PlacePlan } from '../../places'
import { turned } from './wolfson'

type Vec2 = [number, number]
type Box = [Vec2, Vec2, Vec2, Vec2]
const corner = turned([-1058.5, 563.9], 9.14)
/** Metres south of the north end of the entrance front of the Lee Hall, and out from it. */
export const front = (u: number, v: number): Vec2 => corner(-v, u)
const box = (u: number, U: number, v: number, V: number): Box => [
  front(u, v),
  front(U, v),
  front(U, V),
  front(u, V),
]
const square = ([x, z]: Vec2, r: number): Box => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export const gravel = [
  [1.6, 1.85],
  [9.8, 1.85],
  [15, 5.1],
  [15, 7.9],
  [12.4, 11.4],
  [10.3, 13.4],
  [1.8, 13.6],
  [0.6, 10.5],
  [-1.2, 8],
  [-1.2, 6.2],
].map(([u, v]) => front(u, v))
/** Raised beds: from, to along the front, then near and far. */
export const beds: [number, number, number, number][] = [
  [1.5, 4.3, 4.6, 6.6],
  [9.7, 12.7, 5.6, 7.4],
]
export const horse = front(-4.7, -15.5)
/** Middle of the pergola. It runs north from the corner of the hall. */
export const pergola = front(-4.6, -3.3)
export const ivy: Vec2[] = [front(-1.5, -5), front(-7.8, -5)]
export const statue: Vec2 = [-1068.4, 599]
export const seat = front(47, 10.8)
/** The two stone figures before the clock tower, drawn with the library. */
const figures: Vec2[] = [
  [-1064.1, 618.4],
  [-1064.4, 620.4],
]

// The maple in the right bed and the round evergreen on the lawn of Lee Court are seen in
// photographs. Their sizes are estimates.
export default {
  bounds: [-1079, 554, -1039, 612],
  walls: [['ivy', ivy, 0.8, 0.8]],
  solids: [
    ...beds.map((b, i): NonNullable<PlacePlan['solids']>[number] => ['bed' + i, box(...b), 0.45]),
    ['horse', box(-5.2, -4.2, -16.6, -14.4), 1.9],
    ['statue', square(statue, 0.55), 2.6],
    ['seat', square(seat, 0.6), 0.9],
    ...figures.map((at, i): NonNullable<PlacePlan['solids']>[number] => ['figure' + i, square(at, 0.4), 2.7]),
    ...[-7.4, -5.55, -3.7, -1.85].flatMap((u) =>
      [-4.3, -2.3].map((v): NonNullable<PlacePlan['solids']>[number] => [
        'post' + -u + -v,
        square(front(u, v), 0.1),
        2.4,
      ])
    ),
  ],
  trees: [
    [...front(11.2, 6.5), 3.4, 2.6, 'Acer'],
    [-1073.2, 601.2, 4.8, 4.4],
  ],
} satisfies PlacePlan
