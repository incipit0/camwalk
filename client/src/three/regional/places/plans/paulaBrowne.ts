import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Bollard lamps on the grass beside the path and the drive. */
export const lamps: Vec2[] = [
  [-671.2, -1243.6],
  [-678.6, -1245.2],
  [-679.6, -1252.8],
  [-685.2, -1259.2],
  [-693.2, -1261.2],
  [-701.4, -1258.6],
]
const post = ([x, z]: Vec2, r: number, d = r): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - d],
  [x + r, z - d],
  [x + r, z + d],
  [x - r, z + d],
]

export default {
  bounds: [-708, -1263, -668, -1236],
  ways: ['w155165992', 'w155166002'],
  trees: [
    [-693.5, -1266.2, 12, 10],
    [-701.5, -1262.2, 10, 8],
    [-679.5, -1246.6, 15.8, 10],
    [-717.9, -1240.8, 9, 4],
    [-711.9, -1253, 8.7, 4],
    [-726.5, -1221.2, 18.3, 9],
  ],
  walls: [
    // White wall outside the path, 1.4 m from its middle
    [
      'curve',
      [
        [-681.6, -1244.4],
        [-681.4, -1246.6],
        [-681.95, -1250.6],
        [-684, -1254.35],
        [-687.45, -1257.3],
        [-691.75, -1258.8],
        [-695.9, -1259.1],
        [-699.5, -1258.1],
        [-703, -1255.9],
        [-705.1, -1253.4],
      ],
      0.3,
      0.6,
    ],
    [
      'ramp',
      [
        [-678.4, -1240.6],
        [-684.3, -1241.75],
      ],
      0.36,
      0.7,
    ],
  ],
  solids: [
    ...lamps.map((p, i): [string, ReturnType<typeof post>, number] => ['lamp-' + i, post(p, 0.12), 1]),
    // Piers below the first-floor bridge to Orchard Court
    [
      'pier-west',
      [
        [-707.29, -1203.95],
        [-707.1, -1204.31],
        [-705.73, -1203.56],
        [-705.92, -1203.21],
      ],
      3,
    ],
    [
      'pier-east',
      [
        [-700.09, -1200.03],
        [-699.9, -1200.38],
        [-698.53, -1199.63],
        [-698.72, -1199.28],
      ],
      3,
    ],
  ],
} satisfies PlacePlan
