import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Box = [Vec2, Vec2, Vec2, Vec2]
type Front = (u: number, v: number) => Vec2
/** Distances along a front from its left end and out from it. */
const front = ([x, z]: Vec2, [X, Z]: Vec2): Front => {
  const d = Math.hypot(X - x, Z - z),
    [i, j] = [(X - x) / d, (Z - z) / d]
  return (u, v) => [x + u * i - v * j, z + u * j + v * i]
}
/** The sports centre, the YMCA and the hotel, each along its side towards Parker's Piece. */
export const sports = front([880.8, 288.5], [860.1, 322.7])
export const ymca = front([840.5, 353.3], [826.5, 376.1])
export const hotel = front([775.2, 437.5], [745.2, 466.3])

// North-east pavement of Gresham Road: its axis bends at two points of the map.
const bend = front([942.7, 579.3], [902.9, 535.4]),
  far = front([989.4, 620], [964.6, 600.9])
const back = 6.4
/** Old gault wall between the tennis courts and the pavement, with ways in to the ground and the club. */
export const courtWall: Vec2[][] = [
  [bend(16.2, back), bend(9, back)],
  [bend(5.6, back), [947.3, 574.9], [968.8, 596.1], far(28.4, back)],
  [far(26.6, back), far(1, back)],
]
export const courtHigh = 2.4

/** Low walls behind the pavement, open where the map and the photographs have the two entrances. */
export const hotelWall: Vec2[][] = [
  [hotel(11.8, 16.6), hotel(27.5, 16.6)],
  [hotel(33, 16.4), hotel(44, 16.2)],
]
export const hotelPiers = [hotel(11.8, 16.6), hotel(27.5, 16.6), hotel(33, 16.4), hotel(44, 16.2)]
/** Brick walls round the yard of the hotel and the garden of Gresham House, with their heights. */
export const yardWalls: { line: Vec2[]; high: number }[] = [
  {
    line: [hotel(6, 16.6), hotel(-3.4, 16.6), [784.5, 400], [807.2, 421.7], [808.2, 427.6], [815.3, 435.4]],
    high: 2,
  },
  {
    line: [
      [817.4, 437.8],
      [830.1, 451.6],
      [837.4, 460.4],
      [842.3, 467.4],
      [829.5, 476.9],
    ],
    high: 2,
  },
  {
    line: [
      [829.5, 476.9],
      [814.4, 481.7],
      [787.8, 499.4],
      [784.4, 500.2],
    ],
    high: 2.5,
  },
  {
    line: [
      [779.6, 503.6],
      [776.5, 503.2],
      [765.5, 491.5],
      [741.6, 466.2],
      [732.3, 456.4],
    ],
    high: 1.8,
  },
]
/** Closed gates of Gresham House, and of the back way into Drosier Road. */
export const gates: [Vec2, Vec2][] = [
  [
    [815.3, 435.4],
    [817.4, 437.8],
  ],
  [
    [779.6, 503.6],
    [784.4, 500.2],
  ],
]
/** Hedge between the forecourt and the garden. */
export const gardenHedge: Vec2[] = [hotel(-3.6, 15.8), hotel(-3.6, -1)]
/** Asphalt behind the hotel, and between Gresham Court and the houses behind it. */
export const yards: Vec2[][] = [
  [
    hotel(-3, 0),
    hotel(0, 0),
    [785.3, 447.9],
    [782.2, 450.9],
    [796.1, 465.2],
    [769.1, 491.1],
    [745.2, 466.3],
    hotel(43, 0),
    [741.6, 466.2],
    [765.5, 491.5],
    [776.5, 503.2],
    [779.6, 503.6],
    [784.4, 500.2],
    [787.8, 499.4],
    [814.4, 481.7],
    [800, 463],
    [795, 451],
  ],
  [
    [829.6, 415.2],
    [836.5, 417.7],
    [844.6, 409.6],
    [839.6, 404.6],
    [846.4, 398],
    [857.6, 407.4],
    [853.7, 412.1],
    [851.5, 417],
    [849.6, 421.6],
    [847.8, 426],
    [846, 430.4],
    [840, 429.6],
    [833.2, 423.2],
    [826.5, 419.6],
  ],
]
/** Middles of parked cars, the way they face and their paint. */
export const cars: { at: Vec2; to: Vec2; paint: number }[] = [
  { at: hotel(13.4, 13.6), to: hotel(13.4, 16), paint: 2 },
  { at: hotel(16.2, 13.6), to: hotel(16.2, 16), paint: 0 },
  { at: hotel(34.4, 3.1), to: hotel(34.4, 1), paint: 5 },
  { at: hotel(37.2, 3.1), to: hotel(37.2, 1), paint: 1 },
  { at: [842.8, 404.2], to: [842.1, 403.5], paint: 0 },
]
export const ymcaWall: Vec2[] = [ymca(9, 10.6), ymca(21.5, 10.6)]
export const ymcaHedges: Vec2[][] = [
  [ymca(9.2, 9.9), ymca(21.3, 9.9)],
  [ymca(1.2, 3.6), ymca(4.4, 3.6)],
  [ymca(11.4, 1.4), ymca(25.5, 1.4)],
]
/** Planting between Queen Anne Terrace and the main pavement, and against the car park. */
export const sportsHedges: Vec2[][] = [
  [sports(8, 11.6), sports(17, 11.6)],
  [sports(20, 11.6), sports(31, 11.4)],
  [sports(20.5, 1.7), sports(38.5, 1.7)],
]
/** Clipped beech in front of the flats. */
export const lawnHedges: Vec2[][] = [
  [
    [873.2, 487.3],
    [884.2, 500.8],
  ],
  [
    [886.1, 503.1],
    [898.8, 518.7],
  ],
]
/** Feet of the posts under the three entrance canopies. */
export const posts = [
  ...[19.93, 25.83].flatMap((u) => [hotel(u, 0.35), hotel(u, 2.95)]),
  ymca(5.2, 1.55),
  ymca(9, 1.55),
  ...[2.5, 9.4].flatMap((u) => [sports(u, 1.6), sports(u, 2.1)]),
]
export const phone = sports(5.4, 10.4)
/** Bollards before the entrance, with a wide gap where the mapped path goes in. */
export const bollards = [1.2, 2.9, 4.6, 7.6, 9.3].map((u) => sports(u, 3.9))

const square = ([x, z]: Vec2, r: number): Box => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]
const box = (at: Front, u: number, U: number, v: number, V: number): Box => [
  at(u, v),
  at(U, v),
  at(U, V),
  at(u, V),
]

// Trees: the crowns of the height survey of December 2019, with trunks set clear of the pavements.
// Planes show in photographs of the hotel and of Gresham Road. Other kinds and all widths are estimates.
export default {
  bounds: [730, 283, 995, 617],
  homes: ['w137151168'],
  trees: [
    [902.6, 544.9, 18.5, 12, 'Platanus'],
    [868.8, 503.7, 15, 9, 'Platanus'],
    [888.9, 528.3, 14.8, 10, 'Platanus'],
    [912, 555.3, 12, 8],
    [917.6, 541.7, 13.6, 8],
    [863.2, 466.1, 10.9, 7],
    [808, 429.5, 10.2, 7],
    [844.6, 445.2, 7.1, 5],
    [943.6, 590, 8.1, 6],
    [953.9, 599.6, 7.7, 6],
    [823.7, 424.9, 7.6, 5],
    [848.6, 484.4, 8.8, 6],
    [841.7, 327.4, 9.3, 6],
    [864.1, 293.2, 8.7, 6],
    [821.9, 370.1, 6.6, 5],
    [743.5, 443.1, 19.5, 14, 'Platanus'],
    [751.3, 445, 18, 12, 'Platanus'],
    [739.5, 451.7, 18.3, 12, 'Platanus'],
    [791.9, 410.4, 15.5, 10],
    [791.6, 396.7, 12.6, 8],
  ],
  walls: [
    ...courtWall.map((line, i): [string, Vec2[], number, number] => ['courts-' + i, line, 0.32, courtHigh]),
    ...hotelWall.map((line, i): [string, Vec2[], number, number] => ['hotel-' + i, line, 0.3, 1.1]),
    ...yardWalls.map(({ line, high }, i): [string, Vec2[], number, number] => ['yard-' + i, line, 0.32, high]),
    ...gates.map((line, i): [string, Vec2[], number, number] => ['gate-' + i, line, 0.12, 1.9]),
    ['garden-hedge', gardenHedge, 0.9, 1.9],
    ['ymca-wall', ymcaWall, 0.25, 1.1],
    ...ymcaHedges.map((line, i): [string, Vec2[], number, number] => ['ymca-' + i, line, 0.7, 1.2]),
    ...sportsHedges.map((line, i): [string, Vec2[], number, number] => ['sports-' + i, line, 0.8, 1.1]),
    ...lawnHedges.map((line, i): [string, Vec2[], number, number] => ['lawn-' + i, line, 0.6, 1]),
  ],
  solids: [
    ['restaurant', box(hotel, 0.3, 13, 0, 1.4), 3.4],
    ['phone', square(phone, 0.45), 2.4],
    ...hotelPiers.map((at, i): [string, Box, number] => ['pier-' + i, square(at, 0.26), 1.5]),
    ...posts.map((at, i): [string, Box, number] => ['post-' + i, square(at, 0.1), 2.8]),
    ...bollards.map((at, i): [string, Box, number] => ['bollard-' + i, square(at, 0.09), 1]),
    ...cars.map(({ at, to }, i): [string, Box, number] => [
      'car-' + i,
      box(front(at, to), -2.1, 2.1, -0.9, 0.9),
      1.5,
    ]),
  ],
} satisfies PlacePlan
