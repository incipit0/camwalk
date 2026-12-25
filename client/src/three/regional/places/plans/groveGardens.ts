import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Wall = NonNullable<PlacePlan['walls']>[number]
type Solid = NonNullable<PlacePlan['solids']>[number]
const frame =
  (x: number, z: number, yaw: number) =>
  (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
type Frame = ReturnType<typeof frame>
/** Along the entrance front of The Grove from its east corner, then out from it. */
export const villa = frame(-761.6, -1207.7, 2.38)
/** Along the south-west side of the garden house from its west end, then out from it. */
export const shed = frame(-753.2, -1181.2, -0.4877)
/** Along the car park lane from Storey's Way, then to its east. */
export const park = frame(-793.1, -1082, 1.1095)
const line = (at: Frame, ...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => at(flat[i * 2], flat[i * 2 + 1]))
const block = (at: Frame, u: number, v: number, w: number, d: number): Solid[1] => [
  at(u - w / 2, v - d / 2),
  at(u + w / 2, v - d / 2),
  at(u + w / 2, v + d / 2),
  at(u - w / 2, v + d / 2),
]
const square = ([x, z]: Vec2, s: number): Solid[1] => [
  [x - s, z - s],
  [x + s, z - s],
  [x + s, z + s],
  [x - s, z + s],
]

/** Low pierced walls across the open sides of Wilson Court. */
export const pierced: Vec2[][] = [
  [
    [-784.6, -1155.95],
    [-791.45, -1159.4],
  ],
  [
    [-804.9, -1156.65],
    [-808, -1152.25],
  ],
  [
    [-809.65, -1149.95],
    [-810.75, -1148.4],
  ],
]
/** Middle and heading of each white bench in the court. */
export const seats: [Vec2, number][] = [
  [[-789.36, -1149.99], 2.6126],
  [[-791.7, -1151.35], 2.6126],
  [[-793.95, -1152.66], 2.6126],
  [[-804.05, -1148.35], 1.198],
  [[-801.35, -1153.9], -0.484],
]
export const pyramid: Vec2 = [-797.5, -1146.5]
export const lamps: Vec2[] = [
  [-789.4, -1159.8],
  [-781.6, -1169.1],
  [-753.6, -1200.8],
]
/** Clipped box in front of the villa and round the parterre, 45 cm high. */
export const box: Vec2[][] = [line(villa, 0.6, 1.75, 9.5, 1.75), line(villa, 12.1, 1.75, 15.4, 1.75)]
export const dial = shed(-3.53, -9.22)
/** Middles of the four beds round the sundial. Each is 2.4 m square. */
export const beds: Vec2[] = [
  [-5.35, -10.95],
  [-1.72, -10.95],
  [-5.35, -7.5],
  [-1.72, -7.5],
]
export const yew: Vec2[] = [
  [-780.6, -1221.9],
  [-777.3, -1223.3],
]
export const boundary = line(shed, 2, -11.6, 2.3, -27)
/** Iron fence beside the yew and its gate, which stands open. */
export const iron: Vec2[][] = [
  [
    [-776.1, -1223.9],
    [-773.8, -1223.1],
  ],
  [
    [-773.8, -1223.1],
    [-774.6, -1224.1],
  ],
]
export const boards: Vec2[][] = [line(shed, 0.15, -8.75, 0.15, -10.9), line(shed, 0.15, -10.9, 2, -11.5)]
export const balustrade = line(villa, 15.75, -18.95, 15.75, -20.1)
export const tables: Vec2[] = [villa(5, -24.4), villa(0.2, -23.8)]
export const benches: [Vec2, number][] = [
  [[-738.2, -1169.3], 2.65],
  [[-748.5, -1169.5], -0.49],
  [[-747.3, -1171.5], 2.65],
]
/** Beech hedges between the rows of the car park. */
export const beech: Vec2[][] = [
  [
    [-780.5, -1085.8],
    [-770.7, -1104.8],
  ],
  [
    [-764.5, -1077.2],
    [-757.3, -1091.1],
  ],
]
export const mesh: Vec2[] = [
  [-785.2, -1115.9],
  [-818.7, -1133.9],
]
/** Metres along the lane, metres to its east, and the paint of each parked car. */
export const cars: [number, number, number][] = [
  [13.1, 5.1, 3],
  [20.9, 5.2, 6],
  [15.6, 13.4, 1],
]

export default {
  bounds: [-822, -1226, -734, -1074],
  ways: ['w107105708', 'w112374504', 'w155187236'],
  homes: ['w155165983'],
  // Heights and crowns: first returns of the 1 m lidar, December 2019. The first
  // row takes the place of a tree that the map draws at the same spot. The other
  // limes of the avenue belong to fitzwilliamGatehouse.ts.
  trees: [
    [-760.4, -1118.8, 16.2, 14],
    [-761, -1182, 14, 12],
    [-760, -1162, 21, 17],
    [-778.5, -1174.5, 18, 14, 'Platanus'],
    [-793, -1176.5, 13, 9],
    [-794.5, -1168, 6, 5],
    [-796, -1200, 8, 5],
    [-806, -1196, 16, 9],
    [-810, -1202, 15, 11],
    [-807, -1168, 26, 9, 'Tilia'],
    [-818, -1163, 27, 11, 'Tilia'],
    [-814, -1171, 26, 11, 'Tilia'],
    [-799, -1118, 14, 8],
    [-776, -1134.5, 8, 5],
    [-780.8, -1115.5, 20, 13],
    [-746, -1195.5, 7, 6],
    [-739, -1195, 10, 8],
    [-732, -1181.5, 17, 11],
    [-736, -1207, 14, 8],
    [-731, -1215, 12, 6],
    // Red-leaved tree beside the entrance front, from the photograph of 2023.
    [-761.7, -1210.4, 4.2, 2.6],
  ],
  walls: [
    ...pierced.map((at, i): Wall => ['court-' + i, at, 0.24, 0.8]),
    ...box.map((at, i): Wall => ['box-' + i, at, 0.45, 0.5]),
    ...beds.map(([u, v], i): Wall => ['bed-' + i, line(shed, u - 1.2, v, u + 1.2, v), 2.4, 0.45]),
    ['yew', yew, 2.2, 3],
    ['boundary', boundary, 0.9, 1.7],
    ...iron.map((at, i): Wall => ['iron-' + i, at, 0.06, 1.1]),
    ...boards.map((at, i): Wall => ['boards-' + i, at, 0.08, 1.8]),
    ['balustrade', balustrade, 0.3, 0.8],
    ...beech.map((at, i): Wall => ['beech-' + i, at, 1, 1.6]),
    ['mesh', mesh, 0.06, 1.8],
  ],
  solids: [
    ...seats.map(([[x, z], yaw], i): Solid => ['seat-' + i, block(frame(x, z, yaw), 0, 0, 2.4, 0.5), 0.45]),
    ['pyramid', block(frame(...pyramid, 1.075), 0, 0, 1.5, 1.5), 1.2],
    ['dial', square(dial, 0.2), 1.1],
    ...lamps.map((p, i): Solid => ['lamp-' + i, square(p, 0.08), 3]),
    ...tables.map((p, i): Solid => ['table-' + i, block(frame(...p, 2.4), 0.3, 0, 2.6, 1), 0.8]),
    ...benches.map(([[x, z], yaw], i): Solid => ['bench-' + i, block(frame(x, z, yaw), 0, 0, 1.5, 0.6), 0.9]),
    ...cars.map(([s, o], i): Solid => ['car-' + i, block(park, s, o, 1.85, 4.4), 1.45]),
    // Glass wing, verandah steps and flights that stand outside the mapped outline.
    ['wing', block(villa, -3.95, -7, 7.7, 2.7), 3.7],
    ['steps-n', block(villa, 18.3, -2.7, 0.95, 3.4), 0.5],
    ['steps-s', block(villa, 18.35, -14, 0.95, 3.4), 0.5],
    ['steps-bow', block(villa, 21.4, -8.35, 0.95, 1.8), 0.4],
    ['steps-bow-n', block(frame(...villa(19.53, -5.92), 2.38 + 0.576), 0, 0.45, 1.8, 0.9), 0.4],
    ['steps-bow-s', block(frame(...villa(19.53, -10.78), 2.38 + 2.566), 0, 0.45, 1.8, 0.9), 0.4],
  ],
} satisfies PlacePlan
