import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Four = [Vec2, Vec2, Vec2, Vec2]
type Solid = [string, Four, number]

/** Metres north along the court wall of C and D from its south end, then east into the court. */
export const court = (u: number, e: number): Vec2 => [
  -970.3 + 0.456 * u + 0.89 * e,
  -1230.6 - 0.89 * u + 0.456 * e,
]
/** Metres east along the garden path from the steps of D, then south of its middle. */
export const garden = (s: number, q: number): Vec2 => court(15.69 + 0.0418 * s - q, 4.09 + s + 0.0418 * q)
/** Metres east along the south wall of the sports pavilion, then south of it. */
export const hall = (x: number, z: number): Vec2 => [
  -981.8 + 0.9897 * x + 0.1432 * z,
  -1282.6 - 0.1432 * x + 0.9897 * z,
]
const box = (at: typeof court, [a, b]: Vec2, [c, d]: Vec2): Four => [at(a, c), at(b, c), at(b, d), at(a, d)]
const post = (at: typeof court, [a, b]: Vec2, r = 0.1) => box(at, [a - r, a + r], [b - r, b + r])

/** Projection of a stair bay from the court wall, then the length of its landing and steps. */
export const projection = 1
export const flight = 2.15
/** Stairs along the court walls of B, C and D. */
const stairs = [-6.11, 6.05, 15.6]

export const bollards: Vec2[] = [
  [-11.2, -14.9],
  [-13, -14.9],
  [-14.8, -14.9],
  [-16.6, -14.9],
  [-20.6, -14.6],
  [-11.5, -22.3],
  [-14, -22.3],
  [-16.5, -22.3],
]
/** Timber bollards between the tarmac and the slabs of the pavilion. */
export const stumps: Vec2[] = [
  [10.9, 3.35],
  [10.1, 4.1],
  [9.2, 4.75],
  [8.1, 5.2],
  [6.9, 5.45],
]
/** Along the court, across it, paint, and whether the nose points west. */
export const cars: [u: number, e: number, paint: number, west: boolean][] = [
  [-27.6, -13.6, 2, true],
  [-30.4, -13.9, 6, false],
  [-4.85, -25.2, 1, true],
  [12.65, -25.3, 5, false],
  [32.2, -26.2, 4, true],
]
/** White poles for climbers in the mixed beds. */
export const poles: Vec2[] = [
  [-3.2, 6.6],
  [-5.6, 8.8],
  [-9, 8.4],
  [-4.6, 17.2],
  [-8.4, 16.6],
  [-12.2, 16.2],
]
export const cones: Vec2[] = [
  [12.2, 6.3],
  [7.4, 6.3],
  [1.6, 6.3],
]
/** Both leave about 2.5 m clear for the paths beside them, which the route grid needs. Glasshouse: middle of its west end, half width and length. The cold frames stand against its south wall. */
export const glasshouse = { u: 21.125, e: 5.1, half: 2.125, long: 14.4 }
export const frames = { u: 17.8, e: 5.3, deep: 1.2, long: 13.2 }

// The first word of each name tells ../greenhouseCourt.ts what to draw.
export default {
  bounds: [-1014, -1307, -941, -1198],
  homes: ['w4939972', 'w165746357'],
  ways: [
    'w25775211',
    'w25775212',
    'w25775216',
    'w4938289',
    'w4938302',
    'w165746367',
    'w165746368',
    'w165746369',
    'w165746373',
    'w165746378',
  ],
  closed: ['w165746367', 'w165746368', 'w165746369'],
  trees: [
    // Court
    [-955, -1237.5, 6.6, 3],
    [-964, -1223, 4.6, 4],
    [-959.4, -1217.6, 5, 4.5],
    [-957, -1221, 5.2, 4],
    [-958, -1225.5, 4.8, 3],
    [-958, -1214.8, 4.9, 3.5],
    // Around the drive
    [-994.5, -1293.5, 23.5, 15.5],
    [-962, -1279, 19.7, 8.5],
    [-963, -1263.5, 12.5, 4.5],
    [-954, -1267.5, 20.3, 7.5],
    [-947.5, -1267.5, 17.5, 7],
    [-950, -1277, 11.3, 8],
    [-949, -1292, 8.8, 7],
    [-991, -1304, 7.8, 6],
    [-997, -1242.5, 5.1, 6.5],
    [-990, -1252, 4.8, 5.5],
    // Against the white wall of the pavilion
    [...hall(8.6, 1.6), 5.5, 2.8],
  ],
  walls: [
    ['cloud', [garden(1.35, 1.95), garden(14.3, 1.95)], 1.2, 0.55],
    ['rail-field', [court(-48, -23.35), court(-10, -23.25)], 0.15, 1.6],
    ['rail-lodge', [court(-9.5, -14.6), court(-9.5, -12.5)], 0.15, 1.8],
    ['leaf', [court(-9.5, -22.2), court(-9.5, -27.8)], 0.15, 1.8],
    ['hedge-bays', [court(-9.2, -28.4), court(16.9, -28.4)], 0.7, 1.2],
    ['hedge-south', [court(17.4, -22.9), court(17.4, -37.4)], 0.7, 1.2],
    ['hedge-west', [court(17.4, -37.4), court(30.4, -37.4)], 0.7, 1.2],
    ['hedge-north', [court(30.4, -37.4), court(30.4, -22.9)], 0.7, 1.2],
    ['hedge-drive', [court(30.4, -22.9), court(26, -22.9)], 0.7, 1.2],
    ['planter', [hall(-0.05, -2.9), hall(-0.05, 0.9)], 0.5, 0.6],
  ],
  solids: [
    ...stairs.flatMap((u, i): Solid[] => [
      ['bay-' + i, box(court, [u - 2.2, u + 0.8], [0, 1.45]), 3],
      ['steps-' + i, box(court, [u - 0.72, u + 0.72], [1, projection + flight + 0.1]), 1],
    ]),
    [
      'glass',
      box(
        court,
        [glasshouse.u - glasshouse.half, glasshouse.u + glasshouse.half],
        [glasshouse.e, glasshouse.e + glasshouse.long]
      ),
      3,
    ],
    ['frames', box(court, [frames.u, frames.u + frames.deep], [frames.e, frames.e + frames.long]), 1.1],
    ['pier', box(court, [-9.75, -9.25], [-15.5, -14.6]), 2.1],
    ['lamp', post(court, [-6.4, -13.2]), 3],
    ...bollards.map((p, i): Solid => ['bollard-' + i, post(court, p), 0.8]),
    ...stumps.map((p, i): Solid => ['stump-' + i, post(hall, p), 0.9]),
    ...poles.map((p, i): Solid => ['pole-' + i, post(court, p, 0.06), 3]),
    ...cones.map((p, i): Solid => ['yew-' + i, post(court, p, 0.6), 2.5]),
    ...cars.map(([u, e], i): Solid => ['car-' + i, box(court, [u - 0.93, u + 0.93], [e - 2.2, e + 2.2]), 1.45]),
    ['stands', box(court, [31, 33.2], [-36.6, -33.2]), 0.8],
  ],
} satisfies PlacePlan
