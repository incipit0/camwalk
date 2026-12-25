import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const turned =
  ([x, z]: Vec2, degrees: number) =>
  (u: number, v: number): Vec2 => {
    const t = (degrees * Math.PI) / 180
    return [x + u * Math.cos(t) - v * Math.sin(t), z + u * Math.sin(t) + v * Math.cos(t)]
  }
/** Metres east and south of the north-west corner of Leckhampton House, on its own grid. */
export const house = turned([-1119, 272.3], 11)
/** The same for the dining hall, from the corner of its west wing. */
export const hall = turned([-1148.8, 270.3], 10.6)

const box = (at: typeof house, u: number, U: number, v: number, V: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(u, v),
  at(U, v),
  at(U, V),
  at(u, V),
]
/** Half-barrels along the edge of the terrace, and the seat before the arches. */
export const tubs = [8.1, 10.6, 13.1, 15.6].map((u): Vec2 => house(u, 15.2))
export const seat = house(9.2, 11.3)

// Heights and crowns are read from the Environment Agency lidar of December 2019,
// 2 m west of where it shows them, as for the buildings. The kinds are not known.
export default {
  bounds: [-1141, 274.5, -1095, 298],
  homes: ['w148617057', 'w148617058'],
  ways: ['w148617084'],
  trees: [
    // Along Cranmer Road
    [-1180, 176.5, 20, 11],
    [-1132.2, 185.5, 17, 10],
    [-1067.5, 157, 21, 9],
    [-1156.8, 181, 12, 7],
    [-1094.5, 176.5, 9, 5],
    [-1036.5, 186, 11, 7],
    [-1051.5, 164.5, 10, 6],
    [-1185.5, 215, 19, 10],
    [-1207, 209, 16, 10],
    [-979, 171, 8.5, 6],
    [-997, 213.2, 10, 6],
    // Between the gardens of the street and Leckhampton
    [-1150.5, 229.5, 14, 9],
    [-1139.5, 235, 14, 8],
    [-1100.5, 221.5, 13, 8],
    [-1102.5, 243, 13, 7],
    [-1087, 242.5, 19, 11],
    [-1078.5, 229, 13, 9],
    [-1064.5, 251, 18, 11],
    [-1092.5, 259.5, 19, 8],
    [-1117, 253, 12, 6],
    [-1036.5, 262, 11, 6],
    [-1022, 259.5, 16, 10],
    [-1000, 241.5, 15, 9],
    [-981, 262, 17, 11],
    [-990, 246.5, 13, 9],
    // Round the lawns
    [-1084, 288, 21, 12],
    [-1091.5, 305.5, 20, 12],
    [-1131.5, 306.5, 17, 12],
    [-1086.5, 321, 18, 12],
    [-1173.5, 296.5, 12, 8],
    [-1176, 309, 10, 7],
    [-1176, 321, 13, 8],
    [-1148.5, 333.5, 15, 11],
    // Magnolia against the west wing of the house
    [...house(6.9, 13.9), 6.2, 4.6, 'Magnolia'],
  ],
  solids: [
    ...tubs.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'tub-' + i,
      [
        [x - 0.35, z - 0.35],
        [x + 0.35, z - 0.35],
        [x + 0.35, z + 0.35],
        [x - 0.35, z + 0.35],
      ],
      1,
    ]),
    ['seat', box(house, 8.4, 10, 11, 11.6), 0.9],
  ],
} satisfies PlacePlan
