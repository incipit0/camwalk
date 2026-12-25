import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
type At = (u: number, v: number) => Vec2
/** Metres from a to b, then to the right of that line. */
export const along = (a: Vec2, b: Vec2): At => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    x = (b[0] - a[0]) / d,
    z = (b[1] - a[1]) / d
  return (u, v) => [a[0] + x * u - z * v, a[1] + z * u + x * v]
}

/** Axis of Mill Park from Brookgate to Station Road. */
export const axis: Vec2[] = [
  [1204.8, 1282.4],
  [1216.9, 1254.3],
  [1232.7, 1219.5],
  [1238.8, 1207.8],
  [1248, 1186.1],
  [1267.4, 1143],
  [1268.1, 1138],
  [1266.1, 1133.3],
  [1262, 1127],
  [1257.4, 1117],
  [1270.3, 1066.6],
]
/** Metres along Mill Park, then to the right of it, which is east. */
export const road: At = (s, r) => {
  let i = 1
  for (; i < axis.length - 1; i++) {
    const d = Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1])
    if (s <= d) break
    s -= d
  }
  return along(axis[i - 1], axis[i])(s, r)
}
/** Station Place from the plaza south. The mill is on the right. */
export const place = along([1298.6, 1159.7], [1264.1, 1237.1])
/** Court between Meade and Watson, from the south-west corner of Meade. */
export const court = along([1225.9, 1155], [1250, 1165.6])
/** Gaps between Watson and Gilbert, then Gilbert and Huxley, from the ends of their north paths. */
export const gravel = along([1206.3, 1193.5], [1238.8, 1207.8])
export const lawn = along([1190, 1229.1], [1222.2, 1243.1])
/** South wall of Huxley. */
export const huxley = along([1177.9, 1262.3], [1203, 1273.4])

const box = (at: At, u: number, U: number, v: number, V: number): Quad => [
  at(u, v),
  at(U, v),
  at(U, V),
  at(u, V),
]
const post = (name: string, [x, z]: Vec2, r: number, height: number): [string, Quad, number] => [
  name,
  [
    [x - r, z - r],
    [x + r, z - r],
    [x + r, z + r],
    [x - r, z + r],
  ],
  height,
]

/** Planted beds: outline, height of the wall round them, planting and its height. */
export const beds: [
  name: string,
  outline: Quad,
  wall: number,
  plants: 'bright' | 'green' | 'grey',
  size: number,
][] = [
  ['court', [court(-0.2, 5.1), court(5.5, 3.3), court(5.7, 15.6), court(1.9, 16)], 0.45, 'bright', 1.6],
  ['watson', box(court, 2.4, 9.6, 23, 24.1), 0, 'green', 1],
  [
    'lane-north',
    [
      [1183.4, 1145],
      [1187.4, 1146],
      [1184.2, 1160.6],
      [1180.4, 1159.8],
    ],
    0.3,
    'green',
    1.1,
  ],
  [
    'lane-south',
    [
      [1179, 1165.7],
      [1182.8, 1166.4],
      [1179.6, 1180.6],
      [1176.3, 1178.8],
    ],
    0.3,
    'green',
    1.2,
  ],
  [
    'block-south',
    [
      [1187.6, 1141.3],
      [1210.6, 1146.6],
      [1209.9, 1149.6],
      [1186.9, 1144],
    ],
    0.3,
    'grey',
    1,
  ],
  [
    'block-east',
    [
      [1213.6, 1143.4],
      [1215.8, 1133.9],
      [1221, 1133.4],
      [1222.4, 1142.8],
    ],
    0.45,
    'bright',
    1.2,
  ],
  [
    'steps-east',
    [
      [1205.8, 1171.6],
      [1211, 1168.6],
      [1212.9, 1171.6],
      [1207.5, 1182.6],
    ],
    0.45,
    'grey',
    1.1,
  ],
  [
    'steps-west',
    [
      [1205.6, 1171.7],
      [1207.3, 1182.5],
      [1201.2, 1180.6],
      [1198.3, 1179.2],
    ],
    0.45,
    'green',
    1.1,
  ],
  ['gilbert', box(lawn, 5, 26.8, -5.7, -2.2), 0.3, 'green', 1],
  ['huxley', box(lawn, 3, 17.4, 14.3, 16.4), 0.3, 'grey', 0.9],
]

export const hedges: [name: string, line: Vec2[], depth: number, height: number][] = [
  ['huxley', [huxley(0.8, 1.05), huxley(26.6, 1.05)], 1.1, 1.1],
  ['lawn', [lawn(27.6, 2), lawn(27.6, 10.6)], 0.9, 1.1],
  ['gravel', [gravel(3.1, 1.9), gravel(3.1, 10.9)], 1.3, 1],
]
/** Low walls with black rails: at the west front of Watson and beside the sunken paths. */
export const rails: [name: string, line: Vec2[]][] = [
  [
    'watson',
    [
      [1215.4, 1177],
      [1209, 1191.3],
      [1211, 1192.2],
    ],
  ],
  [
    'loop',
    [
      [1190.4, 1170],
      [1194.3, 1155],
    ],
  ],
  [
    'corner',
    [
      [1183.4, 1193.8],
      [1190.2, 1186.7],
    ],
  ],
]
/** Oval steel planters: middle and heading of the long side. */
export const ovals: [at: Vec2, to: Vec2][] = [
  [
    [1189.5, 1194],
    [1186.9, 1206.8],
  ],
  [
    [1181, 1222],
    [1190.3, 1211.5],
  ],
  [
    [1199.2, 1201.5],
    [1203.4, 1192.4],
  ],
  [
    [1176, 1236],
    [1184.7, 1231.5],
  ],
]
/** Timber benches on stone: middle, and the point they face. */
export const benches: [at: Vec2, to: Vec2][] = [
  [gravel(12, 5.6), gravel(12, 9)],
  [gravel(15.5, 8), gravel(15.5, 4)],
  [lawn(26.3, 6.2), lawn(20, 6.2)],
  [
    [1200, 1152.1],
    [1199, 1156],
  ],
  [
    [1204.3, 1153.2],
    [1203.3, 1157],
  ],
]
export const statue = court(19.3, 12.05)
export const crane: Vec2 = [1213.6, 1165]
export const bins: Vec2[] = [[1191.8, 1184.6], [1186.5, 1163], court(8.2, 20.4)]
export const bollards: Vec2[] = [
  ...Array.from({ length: 7 }, (_, i) => court(28.9, 4.3 + i * 2.6)),
  ...[1.9, 4.6, 7.3, 10].map((v) => gravel(31.3, v)),
]
/** Lamps, and the way their arms point. */
export const lamps: [at: Vec2, to: Vec2][] = [
  ...[22, 50, 80, 112, 143].map((s): [Vec2, Vec2] => [road(s, 3.15), road(s, 0)]),
  ...[190, 214].map((s): [Vec2, Vec2] => [road(s, -3.6), road(s, 0)]),
  ...[2, 24].map((s): [Vec2, Vec2] => [place(s, 5.9), place(s, 0)]),
  [
    [1188.7, 1187.4],
    [1193, 1186],
  ],
  [
    [1178.2, 1217],
    [1182, 1219],
  ],
  [
    [1186.5, 1150.2],
    [1191, 1153],
  ],
]
/** Bus shelters on Station Place: metres from its north end. */
export const shelters = [12.8, 32.5]
/** Cycle stands by the mill and at the paved corner of the lane. */
export const stands: Vec2[] = [
  ...[124.4, 125.5, 126.6, 127.7].map((s) => road(s, 5.7)),
  [1177.2, 1184.6],
  [1178.3, 1185.1],
]
/** Trees placed in the paving, with a round grille. */
export const grilles: Vec2[] = [court(21.3, 8.5), court(21.3, 15.6), court(14.2, 8.5), court(14.2, 15.5)]
/** Clipped cones and the hedge between them along the east side of the mill, on both sides of the entrance. */
export const mill = along([1268.1, 1193.2], [1283.1, 1164.8])
export const millBeds: [from: number, to: number][] = [
  [0.7, 16],
  [21.4, 31.4],
]

export default {
  bounds: [1171, 1063, 1298, 1293],
  homes: ['w260097238', 'w260097237', 'w260097239', 'w260095384'],
  ways: [
    'w190852457',
    'w1443537209',
    'w1017417093',
    'w434894583',
    'w369300233',
    'w369300236',
    'w369300237',
    'w627449714',
    'w627449716',
    'w815911871',
    'w815911872',
    ...[52, 53, 54, 59, 60, 61, 62, 63, 64, 65, 68, 69].map((n) => 'w15183539' + n),
  ],
  unraised: ['w190852457'],
  trees: [
    ...grilles.map(([x, z], i): [number, number, number, number, string] => [
      x,
      z,
      6.5 - (i % 3) * 0.3,
      4.5 - (i % 2) * 0.3,
      'Prunus',
    ]),
    [1221.8, 1203, 6, 3.5, 'Betula'],
    [1212.6, 1199, 6.3, 3.5, 'Betula'],
    [1199.5, 1239.5, 9, 6, 'Betula'],
    [1210.5, 1244.5, 8.6, 5.7, 'Betula'],
  ],
  walls: [
    ...hedges.map(([name, line, depth, height]): [string, Vec2[], number, number] => [
      'hedge-' + name,
      line,
      depth,
      height,
    ]),
    ...rails.map(([name, line]): [string, Vec2[], number, number] => ['rail-' + name, line, 0.3, 1.1]),
    ...millBeds.map(([from, to], i): [string, Vec2[], number, number] => [
      'mill-' + i,
      [mill(from, 0.65), mill(to, 0.65)],
      1.1,
      1.2,
    ]),
  ],
  solids: [
    ...beds.map(([name, outline, , , size]): [string, Quad, number] => ['bed-' + name, outline, size + 0.2]),
    ...ovals.map(([at, to], i): [string, Quad, number] => [
      'oval-' + i,
      box(along(at, to), -1.7, 1.7, -0.85, 0.85),
      0.9,
    ]),
    ...benches.map(([at, to], i): [string, Quad, number] => [
      'bench-' + i,
      box(along(at, to), -0.27, 0.27, -0.95, 0.95),
      0.5,
    ]),
    ...shelters.map((s, i): [string, Quad, number] => [
      'shelter-' + i,
      box(place, s - 2, s + 2, 7.05, 7.7),
      2.4,
    ]),
    post('statue', statue, 0.55, 2.7),
    post('crane', crane, 0.45, 1.8),
    ...bins.map((p, i) => post('bin-' + i, p, 0.3, 1)),
    ...bollards.map((p, i) => post('bollard-' + i, p, 0.09, 1)),
    ...lamps.map(([p], i) => post('lamp-' + i, p, 0.12, 3)),
    ...stands.map((p, i) => post('stand-' + i, p, 0.3, 0.8)),
  ],
} satisfies PlacePlan
