import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres along a line from its first point, then out to the left of it, which is the street. */
const beside =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (s: number, t: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z)
    return [x + ((X - x) * s - (Z - z) * t) / d, z + ((Z - z) * s + (X - x) * t) / d]
  }
/** Fronts of Nos 2 to 16 and No. 2a Covent Garden, and Nos 1 to 5 Mackenzie Road. */
export const terrace = beside([1148.2, 392.2], [1164.1, 359]),
  factory = beside([1164.3, 357.9], [1166.8, 352.8]),
  flank = beside([1166.8, 352.8], [1155.4, 347.1]),
  mackenzie = beside([1195, 298.4], [1205, 283.4])
export const house = 36.81 / 8

/** Troughs under the front windows, by house from No. 16. The drawn footway leaves no room for more. */
export const troughs = [0, 1, 3, 4, 6].map((i): [number, Vec2, Vec2] => [
  i,
  terrace(i * house + 2.3, 0.16),
  terrace(i * house + 4.2, 0.16),
])
export const pole = terrace(6 * house, 0.2)
export const railings: Vec2[] = [factory(0.1, 1), [1168.15, 352.32], flank(2.5, 1)]
/** Garden walls in Mackenzie Road, with a gap at each door. */
export const gardens: Vec2[][] = [0, 1, 2].flatMap((i) => [
  [mackenzie(i * 6.01 + 0.1, 2.25), mackenzie(i * 6.01 + 4.05, 2.25)],
  [mackenzie(i * 6.01 + 5.1, 2.25), mackenzie(i * 6.01 + 5.95, 2.25)],
])

export default {
  bounds: [1140, 281, 1212, 404],
  homes: ['w134558508', 'w134558510', 'w134817976', 'w134817985', 'w134817987', 'w134817988', 'w134821059'],
  walls: [
    ...troughs.map(([i, a, b]): [string, Vec2[], number, number] => ['trough-' + i, [a, b], 0.3, 0.6]),
    ...gardens.map((line, i): [string, Vec2[], number, number] => ['garden-' + i, line, 0.22, 0.7]),
    ['railings', railings, 0.06, 1],
  ],
  solids: [
    ['pole', [terrace(27.45, 0.05), terrace(27.75, 0.05), terrace(27.75, 0.35), terrace(27.45, 0.35)], 8],
    ...[0, 1, 2].map((i): [string, [Vec2, Vec2, Vec2, Vec2], number] => {
      const u = i * 6.01 + 2.1
      return [
        'bay-' + i,
        [mackenzie(u - 1.1, 0), mackenzie(u + 1.1, 0), mackenzie(u + 0.75, 0.7), mackenzie(u - 0.75, 0.7)],
        5.8,
      ]
    }),
  ],
} satisfies PlacePlan
