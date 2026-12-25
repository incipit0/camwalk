import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Railings each side of the door of Nos 16 to 18, in metres from the south end of its front. */
export const railings: Vec2[] = [
  [8.95, 12.35],
  [14.25, 17.9],
]
/** A point by its distance along a street front and out from it. */
const from =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, v: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [c, s] = [(X - x) / d, (Z - z) / d]
    return [x + c * u - s * v, z + s * u + c * v]
  }
const town = from([511.5, 250.2], [501.6, 231.5]),
  tudor = from([497, 220.5], [491.7, 211.4])
const box = (at: typeof town, [l, r]: Vec2, [back, front]: Vec2): [Vec2, Vec2, Vec2, Vec2] => [
  at(l, back),
  at(r, back),
  at(r, front),
  at(l, front),
]

export default {
  homes: [
    'w191546292',
    'w191546264',
    'w191546290',
    'w191546281',
    'w227825138',
    'w28364576',
    'w131625064',
    'w131625135',
  ],
  solids: [
    ...railings.map((run, i): NonNullable<PlacePlan['solids']>[number] => [
      'railings-' + i,
      box(town, run, [0, 1.12]),
      1.1,
    ]),
    ['bench', box(tudor, [2.45, 4.15], [0, 0.66]), 0.5],
    ['planters', box(tudor, [5.2, 7.6], [0, 0.66]), 0.6],
  ],
} satisfies PlacePlan
