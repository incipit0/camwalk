import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
type Solid = [name: string, outline: Quad, height: number]

/** Metres along St Luke's Church from the south-west corner of its tower, then south of that wall. */
export const church = (s: number, t: number): Vec2 => [
  -94.8 + 0.966 * s - 0.257 * t,
  -1308.5 + 0.257 * s + 0.966 * t,
]
/** Metres east along the front of the workshop from its west corner, then north from it. */
export const workshop = (u: number, v: number): Vec2 => [
  -43.1 + 0.969 * u + 0.249 * v,
  -1286.4 + 0.249 * u - 0.969 * v,
]
/** From the west along the front of the workshop, as a turn about the vertical axis. */
export const across = Math.atan2(-0.249, 0.969)

/** Churchyard wall on both sides of the gate, whose path is mapped. */
export const churchWall: Vec2[][] = [
  [
    [-96.3, -1298.3],
    [-76, -1293.5],
  ],
  [
    [-73.4, -1292.9],
    [-52, -1287.6],
  ],
]
export const piers: Vec2[] = [
  [-75.75, -1293.44],
  [-73.65, -1292.93],
]
/** The leaf of the gate stands open, inside the churchyard. */
export const leaf: Vec2[] = [
  [-73.75, -1293.3],
  [-72.7, -1294.5],
]
/** Iron railings round the corner of Stretten Avenue. */
export const rail: Vec2[] = [
  [-96.3, -1298.3],
  [-103.4, -1300.7],
  [-107, -1303.6],
  [-108.9, -1307],
  [-109, -1311.8],
  [-107.3, -1320],
  [-104.7, -1330.4],
]
export const board: Vec2 = church(17.2, 8.35)
export const shrubs: [at: Vec2, size: number, tint: number][] = [
  ...[0.4, 2.3, 4.6, 6.4, 8.6, 10.8, 12.7, 14.8, 19.2, 21, 26.2, 28.6, 31, 33.4, 36, 38.4].map(
    (s, i): [Vec2, number, number] => [
      church(s, 7.5 - 0.015 * s + 0.35 * Math.sin(i * 2.3)),
      1.55 + 0.4 * Math.sin(i * 1.9),
      i % 3,
    ]
  ),
  [church(27.2, 2.2), 1.5, 1],
  [church(30, 2.1), 1.3, 0],
  [church(-6.4, 3.4), 1.3, 1],
  [church(-8.6, 0.4), 1.1, 0],
  [church(-9.6, -5), 1.4, 2],
  [church(-8.8, -9.5), 1, 1],
]

export const forecourt: Vec2[] = [
  [-51.6, -1287.7],
  [-44.7, -1285.95],
  workshop(-0.15, 0),
  workshop(-0.15, 9),
  workshop(-5.2, 9),
  [-48.9, -1296.9],
]
/** Low wall of old bricks and the clipped bushes between it and the hall. */
export const lowWall: Vec2[] = [workshop(-1.1, -1.3), workshop(7.8, -1.1)]
export const bushes: Vec2[] = [
  workshop(-0.75, -0.5),
  workshop(0.95, -0.62),
  workshop(5.9, -0.6),
  workshop(7.3, -0.45),
]
export const cars: [at: Vec2, paint: number][] = [
  [workshop(-2.75, 2.1), 4],
  [workshop(-2.85, 7), 2],
]

const square = ([x, z]: Vec2, yaw: number, w: number, d = w): Quad => {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
  const at = (u: number, v: number): Vec2 => [x + u * c + v * s, z - u * s + v * c]
  return [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)]
}

export default {
  bounds: [-111, -1332, -33, -1282],
  trees: [
    [...church(4.4, 5.6), 11, 6.6, 'Acer'],
    [...church(11.2, 5.7), 6.5, 4.6, 'Malus'],
    [...church(18.4, 5.6), 6, 4.4, 'Malus'],
    [...church(33.6, 4.4), 8, 5, 'Acer'],
    [...church(-9, -19.5), 9, 6, 'Acer'],
  ],
  walls: [
    ...churchWall.map((line, i): [string, Vec2[], number, number] => ['churchyard-' + i, line, 0.26, 1.1]),
    ['rail', rail, 0.12, 1.3],
    ['leaf', leaf, 0.1, 1.7],
    ['low-wall', lowWall, 0.26, 0.8],
  ],
  solids: [
    ...piers.map((p, i): Solid => ['pier-' + i, square(p, -0.23, 0.55), 1.9]),
    ['board', square(board, -0.23, 1, 0.16), 1.9],
    ...shrubs.map(([p, size], i): Solid => ['shrub-' + i, square(p, 0, 0.8 * size), 0.9 * size]),
    ...bushes.map((p, i): Solid => ['bush-' + i, square(p, across, 0.7), 1.2]),
    ...cars.map(([p], i): Solid => ['car-' + i, square(p, across, 4.2, 1.8), 1.4]),
  ],
} satisfies PlacePlan
