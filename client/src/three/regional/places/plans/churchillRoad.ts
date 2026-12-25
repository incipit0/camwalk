import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Four = [Vec2, Vec2, Vec2, Vec2]

/** Metres west along the car park from the end of its entrance, then south. */
export const lot = (p: number, q: number): Vec2 => [
  -1163.5 - 0.9133 * p - 0.4074 * q,
  -1134.8 - 0.4074 * p + 0.9133 * q,
]
/** Metres down Churchill Road from Storey's Way, then to the north of its middle. */
export const mouth = (s: number, r: number): Vec2 => [
  -881.3 - 0.9131 * s + 0.4076 * r,
  -1026.1 - 0.4076 * s - 0.9131 * r,
]
const box = (put: typeof lot, [p, P]: Vec2, [q, Q]: Vec2): Four => [put(p, q), put(P, q), put(P, Q), put(p, Q)]
const post = ([x, z]: Vec2, w = 0.06): Four => [
  [x - w, z - w],
  [x + w, z - w],
  [x + w, z + w],
  [x - w, z + w],
]

/** Planted islands: their limits along the car park, then across it. */
export const islands: [along: Vec2, across: Vec2][] = [
  [
    [-5.2, -2.15],
    [-6.2, -2.3],
  ],
  [
    [2.15, 4.2],
    [-6.2, -2.3],
  ],
  [
    [-5.2, -2],
    [3.9, 7.8],
  ],
  [
    [2, 4.2],
    [3.9, 7.8],
  ],
  ...[14, 24.6, 35.2, 45.8, 56.4, 67, 77.6, 88.2, 98.8].flatMap((p): [Vec2, Vec2][] => [
    [
      [p - 0.8, p + 0.8],
      [-6.2, -2.3],
    ],
    ...(p < 98
      ? [
          [
            [p - 0.8, p + 0.8],
            [3.9, 7.8],
          ] as [Vec2, Vec2],
        ]
      : []),
  ]),
]
/** Parked cars by bay, with their paint. The north row faces the road. */
export const cars: [p: number, q: number, paint: number][] = [
  [7.58, -4.4, 6],
  [18.18, -4.4, 2],
  [28.78, -4.4, 3],
  [60.6, -4.4, 4],
  [5.33, 6, 0],
  [20.43, 6, 1],
  [71.2, 6, 2],
]
/** Kerb posts beside the Music Centre. The first is a white stone. */
export const posts: Vec2[] = [
  [-1092.4, -1111.8],
  [-1098.2, -1114.4],
  [-1103.5, -1117.5],
  [-1108.7, -1120.8],
  [-1113.6, -1124.2],
  [-1118.6, -1127.4],
  [-1123.7, -1130.2],
  [-1128.9, -1133],
  [-1134.2, -1135.6],
]
/** Lamp columns on the north verge. */
export const lamps: Vec2[] = [
  [-923.8, -1048.7],
  [-956.7, -1063.4],
  [-991.5, -1078.6],
  [-1026.4, -1093.6],
  [-1059.8, -1107.3],
  [-1110.2, -1129.3],
  [-1146.3, -1147.6],
  [-1181.2, -1162.6],
  [-1214.3, -1176.7],
  [-1249, -1192.2],
  [-1278.1, -1205.5],
]
export const camera: Vec2 = [-1083.9, -1115.9]
/** Metres along the field path from the corner of the Møller Institute, then to its south. */
export const field = (s: number, r: number): Vec2 => [
  -1216.1 + 0.9166 * s - 0.3998 * r,
  -1104.3 + 0.3998 * s + 0.9166 * r,
]
/** Globe lamps along the path. */
export const globes = Array.from({ length: 11 }, (_, i) => field(4 + 9 * i, -1.75))
export const benches: Vec2[] = [
  [85, -2.4],
  [80, -2.4],
  [52, -2.4],
]
/** Shrubs at the foot of the fence. */
export const bushes: [x: number, z: number, size: number, tint: string][] = [
  [-1090, -1123.6, 1, '#6f8a4b'],
  [-1105.5, -1130.7, 0.8, '#7f9450'],
  [-1107.2, -1131.7, 1.1, '#5d7a44'],
  [-1128.5, -1141.3, 0.9, '#6f8a4b'],
  [-1151, -1151.4, 1.2, '#7b8f52'],
  [-1153, -1152.1, 0.9, '#5d7a44'],
  [-1069, -1115.4, 1.1, '#64824a'],
]
export const board = mouth(6.1, -5.2)

// The first word of each name tells ../churchillRoad.ts what to draw.
export default {
  bounds: [-1263, -1190, -1052, -1097],
  homes: ['w148248202'],
  ways: [
    'w4195848',
    'w1385786748',
    'w148248055',
    'w1390657783',
    'w1390657784',
    'w148315437',
    'w148315453',
    'w148315457',
  ],
  unraised: ['w4195848'],
  trees: [
    // Verge and belt opposite the Music Centre
    [-1080.5, -1118.5, 13.8, 5, 'Betula'],
    [-1095, -1122, 11.5, 6, 'Betula'],
    [-1094.5, -1126, 15.2, 5, 'Betula'],
    [-1112, -1136.5, 8.5, 5, 'Betula'],
    [-1118.5, -1138, 4.7, 4, 'Betula'],
    [-1122.5, -1139.5, 5.6, 3, 'Betula'],
    [-1125, -1142.5, 5.9, 3, 'Betula'],
    [-1131, -1143, 4.3, 4.5, 'Betula'],
    [-1141, -1146.5, 5, 3, 'Betula'],
    [-1147, -1149, 4.7, 3.5, 'Betula'],
    [-1156.5, -1156.5, 12.7, 5, 'Betula'],
    [-1160.5, -1158, 12.4, 5, 'Betula'],
    [-1168, -1162, 10.8, 5, 'Betula'],
    [-1176.5, -1163, 14.7, 9, 'Betula'],
    [-1183, -1167, 14.3, 8, 'Betula'],
    [-1088, -1125.5, 14.9, 8.5],
    [-1099.5, -1135.5, 16.2, 11],
    [-1133, -1149, 6.4, 6],
    // Both sides of the road towards Storey's Way
    [-1075.5, -1122.2, 6, 6],
    [-1061.5, -1118.5, 6, 6],
    [-1051.5, -1116, 10.4, 7.5],
    [-1036.8, -1108.5, 14, 9],
    [-1030, -1105.5, 11, 7.5],
    [-1015.5, -1098.5, 9, 6],
    [-993, -1087, 7.9, 7],
    [-983, -1079, 7.5, 7],
    [-1079.5, -1093.5, 14.3, 9],
    [-1062, -1095.5, 7.9, 6.5],
    [-1051, -1092.5, 11.5, 9.5],
    [-1041, -1089, 9.4, 8.5],
    [-1027.5, -1083, 11, 9],
    [-1017.5, -1073.5, 11.7, 12],
    [-1006.5, -1073.5, 11, 9.5],
    // Car park islands, north then south of the aisle
    [...lot(-4, -4.1), 4.8, 5],
    [...lot(3.3, -4), 4.8, 4.4],
    [...lot(14, -4), 4.3, 4.6],
    [...lot(24.6, -4), 3.8, 4],
    [...lot(35.2, -4), 5.7, 5],
    [...lot(45.8, -4), 5.1, 5],
    [...lot(56.4, -4), 5.9, 5],
    [...lot(67, -4), 5.4, 5],
    [...lot(77.6, -4), 5, 5],
    [...lot(88.2, -4), 4.6, 4.4],
    [...lot(98.8, -4), 5.6, 5.4],
    [...lot(-4.4, 4.8), 5.5, 5],
    [...lot(3.1, 4.9), 5.7, 5],
    [...lot(14, 5), 4.9, 5],
    [...lot(24.6, 5), 5.4, 5],
    [...lot(35.2, 5), 5.4, 5],
    [...lot(45.8, 5), 6.1, 5],
    [...lot(56.4, 5), 6.2, 5.4],
    [...lot(67, 5), 4.6, 4.6],
    [...lot(77.6, 5), 5, 5],
  ],
  walls: [
    [
      'fence',
      [
        [-1170.8, -1162.5],
        [-1139.4, -1148],
        [-1114.9, -1136.9],
        [-1090.8, -1125.9],
        [-1079.2, -1121.3],
        [-1054.5, -1110.9],
      ],
      0.12,
      1.8,
    ],
    // Mixed hedges at both ends of the fence. They run east, so that their leafy side faces the road.
    [
      'mixed-west',
      [
        [-1216, -1183.5],
        [-1207, -1182.5],
        [-1190, -1179.5],
        [-1180, -1172.5],
        [-1171.6, -1163.8],
      ],
      1.2,
      2.2,
    ],
    [
      'mixed-east',
      [
        [-1053.6, -1110.6],
        [-1040, -1105],
      ],
      1.1,
      2,
    ],
    [
      'mixed-far',
      [
        [-1031.5, -1101.3],
        [-1019.5, -1094.5],
        [-1010.5, -1091.7],
        [-998, -1086],
      ],
      1.1,
      2,
    ],
    ['yew-corner', [mouth(28, 6), mouth(7.2, 6)], 1.3, 2.6],
    ['yew-corner-north', [mouth(6.9, 6.7), mouth(6.9, 17)], 1.3, 2.6],
    // Clipped hedge between the road and the car park
    ['clipped-corner', [lot(-14.6, -9.7), lot(-3, -9.7)], 0.8, 1.7],
    ['clipped-east', [lot(3, -9.7), lot(33, -9.7)], 0.8, 1.7],
    ['clipped-west', [lot(40.6, -9.7), lot(106, -9.7)], 0.8, 1.9],
  ],
  solids: [
    ...islands.map(([p, q], i): [string, Four, number] => ['island-' + i, box(lot, p, q), 0.6]),
    ...cars.map(([p, q], i): [string, Four, number] => [
      'car-' + i,
      box(lot, [p - 0.9, p + 0.9], [q - 2.2, q + 2.2]),
      1.45,
    ]),
    ...posts.map((p, i): [string, Four, number] => ['post-' + i, post(p), 0.9]),
    ...[...lamps, camera].map((p, i): [string, Four, number] => ['lamp-' + i, post(p, 0.09), 3]),
    ...globes.map((p, i): [string, Four, number] => ['globe-' + i, post(p, 0.05), 0.9]),
    ...benches.map(([s, r], i): [string, Four, number] => [
      'bench-' + i,
      box(field, [s - 0.8, s + 0.8], [r - 0.28, r + 0.3]),
      0.85,
    ]),
    ...bushes.map(([x, z, size], i): [string, Four, number] => ['bush-' + i, post([x, z], size * 0.42), size]),
    ['board', box(mouth, [5.98, 6.22], [-5.8, -4.6]), 1.6],
  ],
} satisfies PlacePlan
