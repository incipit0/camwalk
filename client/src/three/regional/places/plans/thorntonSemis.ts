import type { PlacePlan } from '../../places'

type Vec2 = [number, number]

// Metres along the last segment of w4076056, then metres to its right. These
// homes stand on its left, so their distances are negative. The line is the
// same as in ./thorntonGardens.ts, which continues the road edge from 222 m.
const origin: Vec2 = [-2056.3, -2851.8],
  [ux, uz] = [0.79230571, 0.6101243]
export const at = (s: number, r: number): Vec2 => [origin[0] + ux * s - uz * r, origin[1] + uz * s + ux * r]
export const yaw = Math.atan2(-uz, ux)

export type Hedge = [height: number, depth: number, leaf: number, ...line: Vec2[]]
export const hedges: Hedge[] = [
  // Along the footway
  [1.6, 0.7, 0, [198.2, -6.05], [203.6, -6.05]],
  [0.9, 0.6, 1, [210.9, -6.05], [218.2, -6.05]],
  [1.15, 0.65, 0, [222.9, -6.05], [226.5, -6.05]],
  [2.3, 0.9, 2, [230.7, -6.15], [239.9, -6.15]],
  [1.2, 0.65, 1, [252.4, -6.05], [255.7, -6.05]],
  [1.8, 0.8, 0, [257.1, -6.1], [260.7, -6.1]],
  // Between front gardens
  [1, 0.55, 1, [215.2, -12.4], [215.2, -6.7]],
  [1.2, 0.55, 2, [233.4, -13.4], [233.4, -7]],
  [1, 0.55, 0, [253.2, -13.4], [253.2, -6.7]],
  [1.3, 0.6, 2, [261.5, -13.6], [261.5, -6.8]],
  // Large shrub in the survey, by the shared line of 57 and 59
  [2.8, 2, 2, [234.6, -10.9], [234.8, -8.8]],
  // Back gardens
  [2.5, 1.1, 2, [197.2, -38], [197.2, -26.4]],
  [2.6, 1.2, 0, [224.1, -43], [224.1, -33]],
  [2.6, 1.1, 2, [241.6, -43], [242.4, -33.6]],
]
export const fences: [height: number, ...line: Vec2[]][] = [
  [0.95, [206.75, -13], [206.75, -6.2]],
  [1.05, [224.6, -13.4], [224.6, -6.6]],
  [0.95, [244.1, -14.4], [244.1, -6.2]],
  [1.8, [206.7, -42.5], [206.7, -25.9]],
  [1.8, [215.2, -42.5], [215.2, -25.9]],
  [1.8, [233.4, -42.5], [233.4, -27.1]],
  [1.8, [253.2, -42.5], [253.2, -24.4]],
  [1.8, [263.9, -42.5], [263.9, -29.7]],
]
/** Tall fence between two homes, with a gate centred at the last number. */
export const gates: [from: number, to: number, r: number, gate?: number][] = [
  [206.24, 207.04, -16],
  [224.56, 226.47, -16.4, 225.5],
  [243.17, 245.03, -16.4, 244.1],
  [263.3, 264.96, -17.85, 264.13],
]
/** Occupancy and paint are illustrative. */
export const cars: [s: number, r: number, turn: 1 | -1, paint: number][] = [
  [220.4, -8.9, 1, 6],
  [246.6, -9.1, -1, 1],
]
export const lamp: Vec2 = [212.6, -5.38]
/** Low trees behind 59, with their trunks clear of the lawn path. */
export const saplings: [s: number, r: number, height: number, crown: number][] = [
  [212.4, -36.5, 3.8, 3],
  [236.4, -34.6, 3.6, 2.8],
  [248.6, -34, 4.2, 3.2],
  [258.4, -38, 3.4, 2.8],
]

/** Borders under the front windows and by the footway: middle, half length and height. */
export const beds: [s: number, r: number, half: number, height: number, leaf: number][] = [
  [199.8, -12.6, 1.2, 0.7, 0],
  [213.2, -12.6, 1.2, 0.6, 1],
  [217.1, -12.6, 1.2, 0.7, 0],
  [231.4, -13.6, 1.1, 0.75, 1],
  [236, -13.6, 1.3, 0.6, 0],
  [251.4, -13.7, 1.1, 0.65, 2],
  [254.7, -13.7, 0.9, 0.7, 0],
  [270.2, -12.3, 1.1, 0.75, 1],
  [200.6, -9.4, 0.5, 1.1, 2],
  [213, -9, 0.4, 1, 0],
  [226, -8.6, 0.4, 0.9, 1],
  [238, -9.4, 0.5, 1.2, 0],
  [252, -9.2, 0.35, 0.9, 1],
  [259, -9.6, 0.5, 1.2, 2],
  [271.1, -7.8, 0.3, 0.9, 0],
]

type Four = [Vec2, Vec2, Vec2, Vec2]
const block = (s: number, S: number, r: number, R: number): Four => [at(s, r), at(S, r), at(S, R), at(s, R)]
/** A front bay by its centre, on a wall this far north-east of the road. */
const bay = (number: number, s: number, wall: number): [string, Four, number] => [
  'bay-' + number,
  block(s - 1.4, s + 1.4, -wall, 0.55 - wall),
  5,
]
const path = (line: Vec2[]) => line.map(([s, r]) => at(s, r))

export default {
  bounds: [-1898, -2763, -1821, -2690],
  homes: [
    'w171767432',
    'w1366971542',
    'w171767397',
    'w1366971533',
    'w171767405',
    'w171767402',
    'w1366971531',
    'w171767453',
  ],
  walls: [
    ...hedges.map(([height, depth, , ...line], i) => ['hedge-' + i, path(line), depth, height] as const),
    ...fences.map(([height, ...line], i) => ['fence-' + i, path(line), 0.14, height] as const),
    ...gates.map(([s, S, r], i) => ['gate-' + i, [at(s, r), at(S, r)], 0.16, 1.8] as const),
  ].map(([...wall]) => wall as [string, Vec2[], number, number]),
  solids: [
    bay(51, 199.82, 13.9),
    bay(53, 213.22, 13.9),
    bay(55, 217.22, 13.9),
    bay(57, 231.47, 14.95),
    bay(59, 235.47, 14.95),
    bay(61, 251.23, 15),
    bay(63, 255.23, 15.1),
    bay(65, 269.95, 13.65),
    ...beds.map(([s, r, half, height], i): [string, Four, number] => [
      'bed-' + i,
      block(s - half - 0.1, s + half + 0.1, r - 0.35, r + 0.35),
      height,
    ]),
    ...cars.map(([s, r], i): [string, Four, number] => [
      'car-' + i,
      block(s - 0.9, s + 0.9, r - 2.2, r + 2.2),
      1.45,
    ]),
    ['lamp', block(lamp[0] - 0.08, lamp[0] + 0.08, lamp[1] - 0.08, lamp[1] + 0.08), 6],
    ...saplings.map(([s, r], i): [string, Four, number] => [
      'stem-' + i,
      block(s - 0.14, s + 0.14, r - 0.14, r + 0.14),
      3,
    ]),
  ],
} satisfies PlacePlan
