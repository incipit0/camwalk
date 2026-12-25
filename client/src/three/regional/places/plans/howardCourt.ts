import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Points by their distance along a wall and out from it. Out is on the left of the line. */
const from =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, out: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [c, s] = [(X - x) / d, (Z - z) / d]
    return [x + c * u - s * out, z + s * u + c * out]
  }
export const lodge = from([365.3, 450], [345.3, 411.2]),
  theatre = from([389.6, 428.8], [364.1, 443.4]),
  range = from([386.3, 406], [408.6, 443.3]),
  squash = from([365.9, 457.3], [354.7, 462.6])

/**
 * Columns of Howard Lodge by their distance along its court front. They stand 1.9 m
 * out. The mapped path ends between the third and the fourth.
 */
export const columns = [0.3, 3.65, 7, 11.55, ...Array.from({ length: 8 }, (_, i) => 15.75 + 3.943 * i)]
/** Loggia of Howard Theatre: its columns, their distance from the wall and its ends. */
export const loggia = {
  columns: Array.from({ length: 6 }, (_, i) => 4.35 + 4.1 * i),
  out: 2.8,
  reach: [3.95, 25.25] as Vec2,
}
/**
 * Planted borders: the wall, then their two ends along it and their two edges out from it.
 * The gaps at the doors and in the corner are wide enough for the walking routes.
 */
export const borders: [at: typeof lodge, along: Vec2, out: Vec2][] = [
  [lodge, [15.3, 20.3], [2.45, 3.9]],
  [lodge, [23.4, 32.2], [2.45, 3.9]],
  [lodge, [35.3, 43.2], [2.45, 3.9]],
  [theatre, [1.7, 9.2], [3.4, 4.9]],
  [theatre, [19.9, 25.6], [3.4, 4.9]],
  [range, [3.4, 11.3], [0.3, 2.3]],
  [range, [13.9, 21.3], [0.3, 2.3]],
]
/** Teak benches facing the lawn: wall, distance along it and distance of the back out from it. */
export const benches: [at: typeof lodge, u: number, out: number][] = [
  [theatre, 7.4, 7.6],
  [theatre, 21, 7.6],
  [lodge, 25, 6.4],
  [lodge, 36.5, 6.4],
]
/** Small tables between the theatre wall and the path below its loggia. */
export const tables = [5.4, 23.8]
export const lawn: Vec2[] = [
  [365.9, 432.4],
  [380.2, 423.9],
  [368.4, 403.1],
  [354, 411.2],
]

const box = (at: typeof lodge, [a, b]: Vec2, [near, far]: Vec2): Quad => [
  at(a, near),
  at(b, near),
  at(b, far),
  at(a, far),
]
const post = (at: typeof lodge, u: number, out: number, size: number) =>
  box(at, [u - size / 2, u + size / 2], [out - size / 2, out + size / 2])

export default {
  bounds: [344, 402, 413, 496],
  homes: ['w13221340'],
  ways: [
    'w134800807',
    'w134800809',
    'w134800821',
    'w134800804',
    'w134800805',
    'w134800806',
    'w134800808',
    'w134800811',
    'w134800817',
    'w134800844',
  ],
  solids: [
    ...columns.map((u, i): [string, Quad, number] => ['lodge-' + i, post(lodge, u, 1.9, 0.5), 3.3]),
    ...loggia.columns.map((u, i): [string, Quad, number] => [
      'theatre-' + i,
      post(theatre, u, loggia.out, 0.55),
      3.3,
    ]),
    ...borders.map(([at, along, out], i): [string, Quad, number] => ['border-' + i, box(at, along, out), 0.6]),
    ...benches.map(([at, u, out], i): [string, Quad, number] => [
      'bench-' + i,
      box(at, [u - 0.85, u + 0.85], [out, out + 0.6]),
      0.9,
    ]),
    ...tables.map((u, i): [string, Quad, number] => [
      'table-' + i,
      box(theatre, [u - 1, u + 1], [0.05, 0.75]),
      0.75,
    ]),
    ['bins', box(squash, [2.6, 6.2], [0.1, 0.9]), 1.1],
  ],
} satisfies PlacePlan
