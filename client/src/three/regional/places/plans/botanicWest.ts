import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along the main glasshouses from the west, then south of their north side. */
export const range = (u: number, v: number): Vec2 => [
  +(548 + 0.991 * u + 0.134 * v).toFixed(2),
  +(1054 - 0.134 * u + 0.991 * v).toFixed(2),
]
const block = (l: number, b: number, r: number, f: number): Quad => [
  range(l, f),
  range(r, f),
  range(r, b),
  range(l, b),
]
/** Low houses on the south side of the corridor: middle, half width, eaves and ridge. */
export const low: [at: number, half: number, eaves: number, ridge: number][] = [
  [26, 2.35, 1.9, 3.1],
  [31, 2.35, 1.9, 3.1],
  [36, 2.35, 1.9, 3.2],
  [45, 2.9, 1.9, 3.3],
  [70, 2.6, 1.9, 3.1],
  [79, 2.7, 1.8, 2.9],
  [88, 2.7, 1.8, 3],
]
export const front = 27.7

export default {
  bounds: [557, 1045, 645, 1083],
  homes: [
    'w138142283',
    'w138142289',
    'w138142290',
    'w138142291',
    'w138142292',
    'w138142293',
    'w138142294',
    'w138142295',
    'w141329838',
    'w141329903',
    'w141329916',
  ],
  solids: [
    ['corridor', block(10, 9, 91, 13), 4.4],
    ['teak', block(9.8, 12.8, 18.8, 26.6), 6.6],
    ['tropical', block(50, 13, 67, 25), 8],
    ['tropical-porch', block(54.6, 25, 60.4, 28.3), 5],
    ['sheds', block(58, 5, 76, 9), 2.4],
    ...low.map(([at, half, , ridge], i): [string, Quad, number] => [
      'low-' + i,
      block(at - half, 13, at + half, front),
      ridge,
    ]),
  ],
} satisfies PlacePlan
