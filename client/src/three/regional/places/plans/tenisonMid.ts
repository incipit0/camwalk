import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
/** An upright solid that faces the given yaw, with its long side across. */
const block = (name: string, [x, z]: Vec2, yaw: number, wide: number, deep: number, height: number): Solid => {
  const at = (a: number, b: number): Vec2 => [
    x + (a * wide * Math.cos(yaw) + b * deep * Math.sin(yaw)) / 2,
    z + (b * deep * Math.cos(yaw) - a * wide * Math.sin(yaw)) / 2,
  ]
  return [name, [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], height]
}

/** Rail round three sides of the green. The side with the flag path is open. */
export const rail: Vec2[] = [
  [1188.9, 757],
  [1203.4, 722],
  [1207, 722],
  [1210.2, 757],
]
/** Garden wall from the house at the corner to 1 St Barnabas Road, behind the pavement. */
export const wall: Vec2[] = [
  [1235.5, 754.4],
  [1235.8, 756.86],
  [1256.6, 754.95],
]
/** Position and the direction it faces. */
export const bench: [Vec2, number] = [[1207.1, 741.5], -Math.PI / 2 - 0.09]
/** Flag path between the green and the cycle path, then the bollards at its west end. */
export const path: Vec2[] = [
  [1186.6, 763.1],
  [1210.9, 761.3],
  [1211, 763],
  [1186.7, 764.8],
]
/** The wedge between the two cycle paths at Tenison Road, a little under both. */
export const gore: Vec2[] = [
  [1210.4, 765.3],
  [1215, 765],
  [1215, 768.7],
  [1213.2, 768.5],
  [1210.4, 767],
]
export const bollards: Vec2[] = [
  [1187.6, 764.5],
  [1187.9, 767.9],
]
export const bin: Vec2 = [1207.2, 738.6]
export const boards: [Vec2, number][] = [
  [[1191.4, 758], 0.08],
  [[1194.2, 758.2], 0.08],
]

export default {
  bounds: [1186, 717, 1259, 769],
  trees: [
    [1204.7, 731.5, 16, 9, 'Platanus'],
    [1199.8, 743, 19, 12, 'Platanus'],
    [1204.9, 750.5, 18, 11, 'Platanus'],
    [1194.6, 752, 15, 9, 'Platanus'],
  ],
  walls: [
    ['rail', rail, 0.1, 0.9],
    ['garden', wall, 0.24, 1.5],
  ],
  solids: [
    block('bench', bench[0], bench[1], 1.7, 0.6, 0.85),
    block('bin', bin, 0, 0.55, 0.55, 1),
    ...boards.map(([at, yaw], i) => block('board-' + i, at, yaw, 1.5, 0.16, 2)),
  ],
} satisfies PlacePlan
