import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Four = [Vec2, Vec2, Vec2, Vec2]
const from =
  ([x, z]: Vec2, [c, s]: Vec2) =>
  (u: number, v: number): Vec2 => [x + c * u + s * v, z + s * u - c * v]
/** Metres west along the Music Centre, then south from its north front. */
export const music = from([-1095, -1111.2], [-0.8701, -0.4929])
/** Metres west along the wall between the Study Centre and the Pavilion, then south of it. */
export const study = from([-1102.6, -1086.2], [-0.9152, -0.4031])
/** Metres south along the service path beside the cafe terrace, then east of its middle. */
export const cafe = (s: number, t: number): Vec2 => [
  -1140.2 - 0.4239 * s + 0.9057 * t,
  -1140.1 + 0.9057 * s + 0.4239 * t,
]
const box = (at: typeof cafe, u: number, U: number, v: number, V: number): Four => [
  at(u, v),
  at(U, v),
  at(U, V),
  at(u, V),
]
const spot = (at: typeof cafe, [u, v]: Vec2, half: number) => box(at, u - half, u + half, v - half, v + half)

// Tables keep 1.1 m clear of the service path.
export const tables = [11.2, 13.9, 16.6, 19.3, 21.9].map((s): Vec2 => [s, 3.72])
export const planters: Vec2[] = [
  [9.75, 3.3],
  [23.3, 3.1],
  [23.3, 4.5],
]
export const pathLights = [7, 13, 19].map((s): Vec2 => [s, -2.2])
export const bollards = [2.4, 6.6, 10.8, 15].map((u): Vec2 => [u, 16.75])
export const laurels: Vec2[] = [
  [-1161.2, -1094.6],
  [-1164.7, -1097],
  [-1168.6, -1092.4],
  [-1169.8, -1096.6],
  [-1174.3, -1095.4],
]
const each = (name: string, at: typeof cafe, points: Vec2[], half: number, height: number) =>
  points.map((p, i): [string, Four, number] => [name + i, spot(at, p, half), height])

export default {
  bounds: [-1178, -1138, -1086, -1089],
  ways: ['w148315413', 'w148315430', 'w148315435', 'w148315438', 'w148315456'],
  closed: ['w148315413', 'w148315430', 'w148315435'],
  trees: [
    [-1092, -1091, 16, 8],
    [-1098, -1087, 15.8, 7],
    [-1096.5, -1080.5, 15.3, 5],
    [-1100.5, -1079.5, 14.6, 5.5],
    [-1089, -1088, 10, 6, 'Liquidambar'],
    [-1163, -1096, 7.6, 7, 'Prunus'],
    [-1166.5, -1093.5, 7.3, 5, 'Prunus'],
    [-1173, -1097, 5.7, 4, 'Prunus'],
  ],
  walls: [
    ['hedge-north', [cafe(5.5, -3.05), cafe(12.2, -3.05)], 0.9, 1.8],
    ['hedge-south', [cafe(13.5, -3.05), cafe(21.5, -3.05)], 0.9, 1.8],
  ],
  solids: [
    // Raised terrace with its ramp, steps and grass bank
    ['ramp-wall', box(music, -3.35, -2.77, 0.3, 6.2), 1.7],
    ['ramp', box(music, -5.6, -3.07, 1.8, 6.2), 0.6],
    ['ramp-bank', [music(-5.6, 1.8), music(-5.6, 9.2), music(-7.1, 9.2), music(-5.85, 1.8)], 0.6],
    ['bank', box(music, -7.1, -5.6, 9.2, 15.4), 0.7],
    ['bank-south', box(music, -5.6, -1.7, 13.9, 15.4), 0.7],
    ['steps', box(music, -2.77, 0, 3.2, 4.3), 0.6],
    ['deck-step', box(study, 20.3, 54, 15.7, 16.05), 0.3],
    ['ivy', box(study, 51.7, 52.45, -3.3, -1.85), 3.8],
    ['bamboo', box(study, 8.3, 15.6, -5.7, -3.8), 2.8],
    ...tables.map(([s, t], i): [string, Four, number] => [
      'table-' + i,
      box(cafe, s - 0.95, s + 0.95, t - 0.6, t + 0.6),
      0.8,
    ]),
    ...each('planter-', cafe, planters, 0.2, 1.2),
    ...each('light-', cafe, pathLights, 0.07, 0.75),
    ...each('bollard-', music, bollards, 0.07, 0.6),
    ...laurels.map(([x, z], i): [string, Four, number] => [
      'laurel-' + i,
      [
        [x - 0.8, z - 0.8],
        [x + 0.8, z - 0.8],
        [x + 0.8, z + 0.8],
        [x - 0.8, z + 0.8],
      ],
      2,
    ]),
  ],
} satisfies PlacePlan
