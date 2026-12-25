import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres east of the middle of the veranda of Wychfield House, then north of its front edge. */
export const beside = (x: number, d: number): Vec2 => [
  -873.5 + 0.9991 * x + 0.0416 * d,
  -1336.75 + 0.0416 * x - 0.9991 * d,
]
const row = (d: number, x: number, X: number): Vec2[] => [beside(x, d), beside(X, d)]
const cross = (x: number): Vec2[] => [beside(x, -3.7), beside(x, -7.5)]

/** Garden wall on the west side of Wychfield Lane. */
export const wall: Vec2[] = [
  [-885.4, -1218.9],
  [-873.4, -1242.1],
  [-825.6, -1334],
  [-817.2, -1350],
]
/** Timber bollards at the turn to Herrick House. */
export const bollards: Vec2[] = [
  [-937.7, -1292.2],
  [-937, -1293.8],
  [-936.3, -1295.4],
]
/** Benches, with the way they face. */
export const benches: [Vec2, number][] = [
  [[-882.5, -1302.7], Math.PI],
  [[-847.6, -1312.5], -1.45],
  [[-888.3, -1321.2], 0.03],
]
const box = ([x, z]: Vec2, w: number, d = w): [Vec2, Vec2, Vec2, Vec2] => [
  [x - w, z - d],
  [x + w, z - d],
  [x + w, z + d],
  [x - w, z + d],
]

// The first word of each name tells ../wychfieldGarden.ts what to draw.
export default {
  bounds: [-945, -1356, -815, -1169],
  homes: ['w103374557', 'w165746358'],
  ways: ['w100307859', 'w4938001', 'w4938010', 'w4938272', 'w4938274', 'w4938283', 'w126213442'],
  trees: [
    [-859.5, -1301.9, 25.1, 20],
    [-891.5, -1306.4, 19.6, 10],
    [-886.5, -1302.8, 16.2, 9],
    [-833.5, -1328.6, 20.6, 12],
    [-842.5, -1315.2, 12.4, 16],
    [-846.5, -1308, 12, 14],
    [-852.5, -1285.2, 12.5, 14],
    [-859.5, -1272.2, 15.9, 10],
    [-863.5, -1264.2, 14.9, 11],
    [-868, -1255.6, 12.4, 12],
    [-875.5, -1256.2, 12.7, 12],
    [-890.5, -1236.2, 20.7, 20],
    [-886.8, -1220.4, 17.6, 12],
    [-900.5, -1244.6, 24, 12],
    [-912.5, -1249.2, 23.3, 14],
    [-905.7, -1251.4, 24.1, 14],
    [-899.5, -1253.8, 21.1, 10],
    [-923.5, -1257.2, 20.2, 14],
    [-935.5, -1255.2, 18.8, 9],
    [-872.5, -1293.2, 9.2, 11],
    [-864.5, -1281.2, 12.2, 11],
    [-911.5, -1280.2, 8.1, 8, 'Prunus'],
    [-913.5, -1301.8, 6.8, 8, 'Prunus'],
    [-911.5, -1296.2, 7.3, 6, 'Prunus'],
    [-922.5, -1292.6, 8.9, 6, 'Prunus'],
    [-928.5, -1297.2, 8.6, 6, 'Prunus'],
    [-937.5, -1281.2, 7.7, 8],
    [-935.8, -1294.4, 9, 9],
    [-942.5, -1303.2, 10.3, 9],
    [-940.5, -1321, 23, 12],
    [-926.5, -1333.2, 16.4, 11],
    [-908.5, -1320.8, 15.9, 16],
    [-905.5, -1329.2, 11.4, 14],
    [-894.5, -1315.2, 6, 6],
    [-825.5, -1339.2, 10.6, 10],
  ],
  walls: [
    ['brick', wall, 0.25, 1.8],
    // Box parterre in front of the house
    ['box-front', row(-7.5, -4.6, 20.4), 0.6, 0.55],
    ['box-back', row(-3.7, -4.6, 20.4), 0.45, 0.45],
    ...[-4.6, 0.4, 5.4, 10.4, 15.4, 20.4].map((x): [string, Vec2[], number, number] => [
      'box-' + x,
      cross(x),
      0.45,
      0.45,
    ]),
    // Evergreen masses under the trees
    [
      'laurel-lane',
      [
        [-871.6, -1250.2],
        [-852.3, -1287.3],
      ],
      2.2,
      2.4,
    ],
    [
      'laurel-corner',
      [
        [-846.8, -1298],
        [-832, -1326.4],
      ],
      2.2,
      2.7,
    ],
    [
      'laurel-south',
      [
        [-903.8, -1241.5],
        [-897.6, -1246.6],
        [-889, -1250.2],
        [-881, -1253.6],
      ],
      2,
      2.2,
    ],
    [
      'laurel-drive',
      [
        [-914.3, -1335],
        [-924.6, -1317.6],
      ],
      1.8,
      2.5,
    ],
    // Gate leaves, folded back along the lane
    [
      'gate-south',
      [
        [-910.8, -1171.7],
        [-909.3, -1174.4],
      ],
      0.12,
      1.2,
    ],
    [
      'gate-west',
      [
        [-823.9, -1330.3],
        [-822.9, -1332.1],
      ],
      0.12,
      1.2,
    ],
    [
      'gate-east',
      [
        [-820.2, -1328.2],
        [-819.2, -1330],
      ],
      0.12,
      1.2,
    ],
  ],
  solids: [
    ['twelve', box([-897.6, -1268.8], 0.6, 3.1), 1.5],
    ['porch', box(beside(5.4, 15.35), 1.15, 0.6), 3],
    ...bollards.map((p, i): [string, ReturnType<typeof box>, number] => ['bollard-' + i, box(p, 0.09), 0.9]),
    ...benches.map(([p], i): [string, ReturnType<typeof box>, number] => [
      'bench-' + i,
      box(p, i === 1 ? 0.3 : 0.8, i === 1 ? 0.8 : 0.3),
      0.9,
    ]),
  ],
} satisfies PlacePlan
