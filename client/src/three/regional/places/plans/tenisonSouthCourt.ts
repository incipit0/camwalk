import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/**
 * A point beside the community building: metres along its east wall from the south end, then
 * metres out towards Tenison Road.
 */
export const at = (u: number, out: number): Vec2 => [
  +(1174.4 + 0.2242 * u + 0.9746 * out).toFixed(2),
  +(942.1 - 0.9746 * u + 0.2242 * out).toFixed(2),
]
/** The low wing at the north end and the bin store in the corner before it. */
export const wing = { from: 10.3, to: 13.3, front: -0.9, back: -5.4 }
export const store = { from: 10.3, to: 11.7, front: 0.35, back: -0.9 }
const box = ({ from, to, front, back }: typeof wing) =>
  [at(from, front), at(to, front), at(to, back), at(from, back)] as [Vec2, Vec2, Vec2, Vec2]
export const hedge: Vec2[] = [at(14.1, -1.2), at(14.1, -5.6)]
export const bollards = [2.6, 4.2, 5.8, 7.4].map((u) => at(u, 3.1))

export default {
  bounds: [1170, 926, 1182, 945],
  walls: [['hedge', hedge, 0.8, 1.2]],
  solids: [
    ['wing', box(wing), 3.2],
    ['store', box(store), 1.7],
    ...bollards.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'bollard-' + i,
      [
        [x - 0.08, z - 0.08],
        [x + 0.08, z - 0.08],
        [x + 0.08, z + 0.08],
        [x - 0.08, z + 0.08],
      ],
      1,
    ]),
  ],
} satisfies PlacePlan
