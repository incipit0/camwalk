import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'
import { block, frame, hills } from './hillsRoadEast'

/** West side of the quadrangle from its north corner, then into the west garden. */
export const range = frame([888.9, 872.2], [914.4, 918.2])
/** Street wall by station, at a bend by the crossing. */
export const street = (s: number): Vec2 => {
  const [a, b, c]: Vec2[] = [
    [881.6, 877.4],
    [904.6, 919],
    [906.5, 922.6],
  ]
  const turn = 98.03
  return s < turn ? frame(a, b)(s - 50.5, -0.15) : frame(b, c)(s - turn, -0.15)
}
/** Openings in the wall: the garden gate, then the main gates. */
export const gate: Vec2 = [66.4, 67.5],
  gates: Vec2 = [70.6, 74.2],
  ends: Vec2 = [51.8, 102.1]
/** Low wall and hedge between the parking at the north-west corner and the garden. */
export const parking: Vec2[] = [range(9.9, 0.4), range(8.6, 8.5)]
/** Frame of 51 Hills Road: along its south side from the street, then south. */
export const claremont = frame([918, 945.4], [930.5, 939.1])
/** South front of the end house of Claremont. */
export const terrace = frame([934.7, 936.9], [945.2, 931.4])

/** Centre and turn of the raised pool in the court. */
export const pool = { at: [918.6, 880.6] as Vec2, half: 2.1 }
export const court = frame(pool.at, [pool.at[0] + 0.874, pool.at[1] - 0.486])
export const southHedge: Vec2[] = [
  [910.6, 926.7],
  [921.2, 921.1],
  [931, 929.2],
]

export default {
  bounds: [874, 857, 957, 956],
  homes: ['w134696847', 'w134696856', 'w134806818'],
  // Limes behind the wall, the court, then the south and east gardens.
  trees: [
    [887.6, 884.3, 8, 9, 'Tilia'],
    [891.8, 891.5, 8, 6, 'Tilia'],
    [897, 901.9, 7, 5, 'Tilia'],
    [903.6, 905, 8, 7, 'Tilia'],
    [902, 910.5, 8, 6, 'Tilia'],
    [908.6, 922, 8, 9, 'Tilia'],
    [896.1, 898.1, 6.2, 2, 'Cupressus'],
    [922.4, 888.5, 8.5, 9],
    [929.8, 884.2, 6, 5],
    [932.9, 912.9, 8, 10],
    [949.3, 905.7, 11, 10],
    [946.6, 841.6, 15, 15, 'Quercus'],
  ],
  walls: [
    ['street', [street(ends[0]), street(98.03), street(ends[1])], 0.3, 2],
    ['boards', [street(ends[1]), [909, 928.4]], 0.2, 1.9],
    ['parking', parking, 0.8, 1.8],
    ['south', southHedge, 0.8, 1.8],
    ['front', [terrace(-3, 2.9), terrace(1.2, 2.9)], 0.9, 1.3],
    ['side', [terrace(-3.4, -5), terrace(-3.4, 2.6)], 0.8, 1.6],
    ['bed', [claremont(0.5, 0.7), claremont(8.6, 0.7)], 0.9, 0.45],
  ],
  solids: [
    block(hills, 'cabinets', [58.6, 62.2], [-7.6, -7.05], 1.4),
    block(court, 'pool', [-pool.half, pool.half], [-pool.half, pool.half], 0.5),
  ],
} satisfies PlacePlan
