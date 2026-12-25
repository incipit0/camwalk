import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Map points by their distance along a front, from its left end, and out from it. */
const from =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, out: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [c, s] = [(X - x) / d, (Z - z) / d]
    return [x + c * u - s * out, z + s * u + c * out]
  }
export const terrace = from([455.2, 667], [418.1, 670.2]),
  hotel = from([418.1, 670.2], [398.5, 672.2])

/** Middles of the three pairs of doors, along the front of Downing Terrace. */
export const doors = [6.22, 18.63, 31.04]
/** Garden wall and clipped hedge between the paths to the doors. */
export const fronts: Vec2[] = [
  [0, 4.75],
  [7.7, 17.15],
  [20.1, 29.55],
  [32.5, 37],
]
/** Low wall with railings before the older half of the hotel, on both sides of its path. */
export const rails: Vec2[] = [
  [0.3, 3.5],
  [5.6, 9],
]
export const line = 6.7

export default {
  bounds: [396, 629, 482, 674],
  homes: ['w159704087'],
  walls: [
    ...fronts.map(([a, b], i): [string, Vec2[], number, number] => [
      'hedge-' + i,
      [terrace(a, line - 0.3), terrace(b, line - 0.3)],
      0.95,
      1.45,
    ]),
    ...[12.42, 24.83].map((u, i): [string, Vec2[], number, number] => [
      'divider-' + i,
      [terrace(u, 1), terrace(u, line - 0.8)],
      0.6,
      1.3,
    ]),
    ['corner', [terrace(-0.1, 0.2), terrace(-0.1, line)], 0.3, 1.5],
    ['side', [terrace(37.1, 0.3), terrace(37.1, line)], 0.5, 1.3],
    ...rails.map(([a, b], i): [string, Vec2[], number, number] => [
      'rail-' + i,
      [hotel(a, line), hotel(b, line)],
      0.3,
      1.25,
    ]),
    ['forecourt', [hotel(9.15, 0.4), hotel(9.15, line)], 0.2, 1.25],
  ],
  solids: [
    ...doors.map((u, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'steps-' + i,
      [terrace(u - 1.3, 0), terrace(u + 1.3, 0), terrace(u + 1.3, 1.75), terrace(u - 1.3, 1.75)],
      1.1,
    ]),
    ['steps-hotel', [hotel(3.75, 0), hotel(5.35, 0), hotel(5.35, 2), hotel(3.75, 2)], 1.1],
    ['steps-pair', [hotel(14.7, 0), hotel(17.3, 0), hotel(17.3, 1.75), hotel(14.7, 1.75)], 1.1],
  ],
} satisfies PlacePlan
