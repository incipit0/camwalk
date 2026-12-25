import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along the line from a to b, then to the right of it. */
const along = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = (b[0] - a[0]) / d,
    v = (b[1] - a[1]) / d
  return (s: number, r: number): Vec2 => [a[0] + u * s - v * r, a[1] + v * s + u * r]
}
/** Warren Close from Station Road to its bend, with positive offsets to the west. */
export const north = along([1198.6, 1049.7], [1184, 1114.3])
/** Warren Close from the bend to its west end, with positive offsets to the north. */
export const west = along([1184, 1114.3], [1066.2, 1087.1])
/** The lane past Block C, southwards, with positive offsets to the west. */
export const lane = along([1185.6, 1118.1], [1171.7, 1186.1])
/** Vinter Terrace south of its junction, with positive offsets to the west. */
export const vinter = along([1092.9, 1162.2], [1119.7, 1217.8])
export const vinterNorth = along([1065.3, 1110.2], [1092.9, 1162.2])

type At = (s: number, r: number) => Vec2
const quad = (at: At, s: number, S: number, r: number, R: number): Quad => [
  at(s, r),
  at(S, r),
  at(S, R),
  at(s, R),
]
type Bed = [name: string, outline: Quad, height: number]
/** Planted beds with a kerb. */
export const beds: Bed[] = [
  ['offices', quad(north, 18.2, 56.6, 5.4, 6.86), 0.7],
  ['break-1', quad(west, 50.6, 53.8, -7.5, -3.3), 0.7],
  ['break-2', quad(west, 80.6, 83.8, -7.5, -3.3), 0.7],
  // Along the courtyard side of the long terrace
  [
    'court-north',
    [
      [1099.6, 1136.9],
      [1101.2, 1136.1],
      [1113.4, 1160.1],
      [1111.8, 1160.9],
    ],
    0.8,
  ],
  [
    'court-south',
    [
      [1113.6, 1164.4],
      [1115.2, 1163.6],
      [1126.3, 1185.4],
      [1124.7, 1186.2],
    ],
    0.8,
  ],
  [
    'hydrangeas',
    [
      [1173.85, 1106.3],
      [1175.3, 1106.65],
      [1174.65, 1109.5],
      [1173.2, 1109.2],
    ],
    1.1,
  ],
]
/** Parked cars: middle, heading and paint. */
export const cars: [at: Vec2, yaw: number, paint: number][] = [
  [west(37.1, -5.3), -0.226, 2],
  [west(47.6, -5.3), 2.915, 6],
  [west(61.8, -5.3), -0.226, 1],
  [west(72.1, -5.3), 2.915, 4],
  [west(97.6, -5.3), -0.226, 0],
  [vinter(23, 3.95), 0.449, 4],
  [vinter(40.5, 3.95), 0.449, 3],
]
/** Lamps with the direction of their arms, in radians. */
export const lamps: [at: Vec2, yaw: number][] = [
  [north(22, -4.35), -1.35],
  [north(50, -4.35), -1.35],
  [west(35, 3.5), -0.226],
  [west(63, 3.5), -0.226],
  [west(91, 3.5), -0.226],
  [lane(22, 3.5), 1.37],
  [lane(50, 3.5), 1.37],
  [vinterNorth(18, -3), -2.05],
  [vinter(4, -3), -2.05],
  [vinter(32, -3), -2.05],
]
export const bollards: Vec2[] = [
  ...[12.3, 22.3, 32.3, 42.3, 52.3].map((s) => north(s, 3.45)),
  ...[9, 13, 17.5, 26.5, 31, 35.5, 40, 44.5, 55, 60, 64.4].map((s) => north(s, -3.45)),
  // Round the paved corner by the service box and before the stair tower
  [1180.1, 1110.3],
  [1177.2, 1113.4],
  [1174.1, 1114],
  west(14.2, -8.2),
  west(16, -8.2),
  west(21.4, -8.2),
  west(23.2, -8.2),
  // Between Vinter Terrace and the lane
  vinter(60.2, 1.7),
  vinter(60.2, 0),
  vinter(60.2, -1.7),
  [1129.4, 1209.9],
  [1133, 1209.4],
]
export const grit: Vec2 = [1173.35, 1111.4]
/** Slatted stores for bins, against the wall of the long terrace. */
export const stores: Quad[] = [quad(vinter, 20.3, 23.3, -5.4, -4.2), quad(vinter, 41.3, 44.3, -5.7, -4.5)]
/** Louvred store below the timber screen at the north end of Block C. */
export const store: Quad = [
  [1166.9, 1148.16],
  [1168.4, 1148.5],
  [1169.4, 1144.13],
  [1167.95, 1143.79],
]
export const bench: Quad = [
  [1228.8, 1133],
  [1229.13, 1133.3],
  [1232.43, 1129.54],
  [1232.09, 1129.24],
]
const post = (name: string, [x, z]: Vec2, w: number, height: number): Bed => [
  name,
  [
    [x - w / 2, z - w / 2],
    [x + w / 2, z - w / 2],
    [x + w / 2, z + w / 2],
    [x - w / 2, z + w / 2],
  ],
  height,
]
const carGuard = ([x, z]: Vec2, yaw: number): Quad => {
  const at = (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return [at(-0.9, -2.15), at(0.9, -2.15), at(0.9, 2.15), at(-0.9, 2.15)]
}

export default {
  bounds: [1061, 1050, 1256, 1258],
  homes: ['w138152005', 'w59278102', 'w59278104', 'w59278103', 'w964700717', 'w964700718'],
  ways: ['w42130564', 'w1171311809', 'w45675958', 'w27281044', 'w27281056', 'w682154991', 'w331111620'],
  unraised: ['w42130564', 'w1171311809', 'w27281044'],
  trees: [
    // Beside the offices, in guards
    [1193.4, 1056, 6.5, 3.2, 'Carpinus'],
    [1191.2, 1065.8, 6.5, 3.2, 'Carpinus'],
    [1189, 1075.6, 6.2, 2.8, 'Carpinus'],
    [1186.8, 1085.4, 6.7, 3.3, 'Carpinus'],
    [1184.6, 1095.2, 6.3, 3.1, 'Carpinus'],
    // Older trees behind the service box
    [...west(27.6, 5.1), 11, 5.2, 'Platanus'],
    [...west(37.4, 5.2), 8.8, 4.4, 'Acer'],
    [...west(52.2, -5.4), 8, 4.4, 'Acer'],
    [...west(82.2, -5.4), 7.6, 4.2, 'Acer'],
    // Beside the lane
    [...lane(24.4, 5.2), 5.2, 2.6, 'Acer'],
    [...lane(38.4, 5.2), 4.9, 2.5, 'Acer'],
    [...lane(52.4, 5.2), 5.2, 2.6, 'Acer'],
    [...lane(66.4, 5.2), 5, 2.5, 'Acer'],
    // Courtyard
    [1122, 1150, 7, 3.5, 'Betula'],
    [1127, 1165, 7.2, 3.5, 'Betula'],
    [1131, 1180, 6.8, 3.4, 'Betula'],
    [1118, 1140, 6.6, 3.4, 'Betula'],
    // Behind the board fence
    [...vinter(19, 8), 8.6, 5],
    [...vinter(32, 8.4), 7.8, 4.6],
    [...vinter(45, 8), 8.8, 5],
  ],
  walls: [
    ['fence', [vinter(12.4, 5.3), vinter(52, 5.3)], 0.12, 1.8],
    // South side of the courtyard, with an open gate
    [
      'railing-west',
      [
        [1121.6, 1207.6],
        [1130, 1207.6],
      ],
      0.3,
      1.8,
    ],
    [
      'railing-east',
      [
        [1131.8, 1207.6],
        [1136.9, 1207.2],
      ],
      0.3,
      1.8,
    ],
    [
      'screen',
      [
        [1166.6, 1148.6],
        [1168.1, 1142.3],
      ],
      0.3,
      2.6,
    ],
    [
      'office-wall',
      [
        [1173.05, 1109.3],
        [1173.75, 1106.2],
      ],
      0.25,
      1.5,
    ],
  ],
  solids: [
    ...beds,
    ...cars.map(([at, yaw], i): Bed => ['car-' + i, carGuard(at, yaw), 1.45]),
    ...lamps.map(([p], i) => post('lamp-' + i, p, 0.18, 3)),
    ...bollards.map((p, i) => post('bollard-' + i, p, 0.16, 1)),
    ...stores.map((outline, i): Bed => ['bins-' + i, outline, 1.5]),
    ['store', store, 1.6],
    ['bench', bench, 0.5],
    post('grit', grit, 0.9, 0.9),
  ],
} satisfies PlacePlan
