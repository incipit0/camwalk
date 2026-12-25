import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const cm = (n: number) => Math.round(n * 100) / 100
/** Metres south of the east wing of Gillian Beer House along the garden wall, then metres east of it. */
export const wallAt = (t: number, e = 0): Vec2 => [
  cm(-1222.4 - 0.193 * t + 0.981 * e),
  cm(-60 + 0.981 * t + 0.193 * e),
]
/** Metres east and then north from the south-west corner of Front Court. */
export const courtAt = (s: number, t: number): Vec2 => [
  cm(-1234 + 0.981 * s + 0.193 * t),
  cm(-82 + 0.193 * s - 0.981 * t),
]
export const birches = [
  [3, 3],
  [7.4, 3],
  [11.8, 3],
  [3, 6.8],
  [7.4, 6.8],
  [11.8, 6.8],
  [3, 10.6],
  [7.4, 10.6],
].map(([s, t]) => courtAt(s, t))

/** Low brick walls of the planters in the court of the Paul Mellon Building. */
export const planters: Vec2[][] = [
  [
    [-1265.4, -88.1],
    [-1248.8, -85.1],
    [-1247.7, -91.3],
  ],
  [
    [-1266.6, -86.4],
    [-1257.9, -84.7],
  ],
]
/** The garden wall leaves the path below the house open and carries an arch over the next one. */
export const gardenWalls: Vec2[][] = [
  [wallAt(2.4), wallAt(4.3)],
  [wallAt(6.3), wallAt(11)],
]
export const lamps: Vec2[] = [
  [-1259.6, -84.7],
  [-1267, -96.6],
  [-1246.6, -98.4],
  [-1238.9, -88.6],
  [-1221.5, -98.2],
  [-1213.6, -74.2],
]

export default {
  bounds: [-1289, -101, -1202, -48],
  homes: ['w161481379'],
  ways: [
    'w161481501',
    'w161481503',
    'w161481409',
    'w161481458',
    'w161481411',
    'w161481389',
    'w161481467',
    'w161481485',
    'w161481444',
    'w161481410',
    'w161481420',
    'w161481407',
    'w161481394',
    'w161481400',
  ],
  // Heights and places from the survey of December 2019. The birches of Front Court are estimates.
  trees: [
    ...birches.map(([x, z], i): [number, number, number, number, string] => [
      x,
      z,
      6.4 + (i % 3) * 0.5,
      2.8,
      'Betula',
    ]),
    [-1254.8, -117.5, 10.9, 5.5],
    [-1219.3, -117.5, 6.6, 5],
    [-1259.8, -116.8, 11.5, 7],
    [-1237.3, -114, 10.6, 6],
    [-1232.3, -114, 12.1, 5],
    [-1243.3, -112.9, 13.6, 7],
    [-1226.8, -110.5, 12.4, 5],
    [-1193.3, -74.5, 11.8, 5],
    [-1197.8, -67, 15, 6.5],
    [-1288.8, -52, 7.8, 4, 'Betula'],
    [-1218.8, -47, 7.5, 5],
    [-1241.8, -45.5, 6, 4.5],
    [-1259.3, -42, 13.6, 9.5],
    [-1203.8, -39, 16.7, 9, 'Pinus'],
    [-1197.8, -39, 20.4, 10, 'Pinus'],
    [-1220.8, -38.5, 9.1, 6],
    [-1226.8, -38, 8.8, 5.5],
    [-1209.8, -37.9, 10.5, 5],
    [-1230.8, -35, 8.9, 7.5],
    [-1259.8, -33, 6.7, 7],
    [-1267.8, -32, 5.9, 6.5],
    [-1286.3, -30.5, 7.5, 7],
  ],
  walls: [
    ...gardenWalls.map((line, i): [string, Vec2[], number, number] => ['garden-' + i, line, 0.34, 2.6]),
    ...planters.map((line, i): [string, Vec2[], number, number] => ['planter-' + i, line, 0.34, 0.5]),
  ],
  solids: lamps.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
    'lamp-' + i,
    [
      [x - 0.1, z - 0.1],
      [x - 0.1, z + 0.1],
      [x + 0.1, z + 0.1],
      [x + 0.1, z - 0.1],
    ],
    1.1,
  ]),
} satisfies PlacePlan
