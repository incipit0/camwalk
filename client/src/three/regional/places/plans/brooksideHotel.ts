import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Point by metres north along the front of the hotel and metres out to the street. */
export const at = (u: number, v: number): Vec2 => [
  +(306.3 - 0.2343 * u + 0.9722 * v).toFixed(2),
  +(708 - 0.9722 * u - 0.2343 * v).toFixed(2),
]
/** Doors along the front, with the porch at the mapped path. */
export const doors = [7.5, 19.5, 37.6, 46.6, 55.6]
export const edge = 4.9
/** Railings of the forecourt between the ways to the doors. */
export const rails: [from: number, to: number][] = [
  [0.8, 6.5],
  [8.5, 18.5],
  [20.5, 35.4],
  [39.8, 45.6],
  [47.6, 54.6],
  [56.6, 59.6],
]
export default {
  bounds: [291, 648, 312, 709],
  walls: rails.map(([a, b], i): [string, Vec2[], number, number] => [
    'rail-' + i,
    [at(a, edge), at(b, edge)],
    0.12,
    1.1,
  ]),
} satisfies PlacePlan
