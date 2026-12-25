import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
type At = (s: number, o: number) => Vec2
/** Metres along the line from a to b, then to the right of it. */
export const along = (a: Vec2, b: Vec2): At => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = (b[0] - a[0]) / d,
    v = (b[1] - a[1]) / d
  return (s, o) => [a[0] + u * s - v * o, a[1] + v * s + u * o]
}
/** Hills Road down to the lights, then on past the pub. The west side is positive. */
export const hills = along([1101.1, 1275.6], [1109.6, 1293.8])
export const pubSide = along([1109.6, 1293.8], [1132.8, 1340.2])
/** Brookgate from its mouth to the bus gate. The south side is positive. */
export const mouth = along([1114.1, 1288], [1135, 1275.5])
const gates = [along([1135, 1275.5], [1144.9, 1270.4]), along([1144.9, 1270.4], [1153.3, 1267])]
export const gate: At = (s, o) => (s < 11.14 ? gates[0](s, o) : gates[1](s - 11.14, o))
/** Brookgate from the park corner to Mill Park, and on to the busway. */
export const parkside = along([1162.4, 1267], [1204.8, 1282.4])
export const farEnd = along([1204.8, 1282.4], [1236.1, 1298.9])
/** Brooklands Avenue at the lights, eastwards. */
export const brooklands = along([1096.2, 1303.2], [1103.4, 1299.8])
/** The lane between Bragg House and Brunel House, southwards from Brookgate. */
export const lane = along([1200.3, 1291.3], [1187.3, 1320.6])
/** The road beside Telford House, from Hills Road. */
export const bridgeRoad = along([1132.8, 1340.2], [1143.6, 1336.5])

const box = (at: At, s: number, S: number, o: number, O: number): Quad => [
  at(s, o),
  at(S, o),
  at(S, O),
  at(s, O),
]
const post = (at: At, s: number, o: number, r = 0.12) => box(at, s - r, s + r, o - r, o + r)

/** Islands beside the narrow part of the bus gate. */
export const islands: Vec2[][] = [
  [gate(5, -1.95), gate(17.3, -1.95), gate(15.2, -4.55), gate(8.9, -4.55)],
  [gate(2.3, 1.95), gate(3.7, 4.75), gate(15, 4.35), gate(17.1, 1.95)],
]
export const bollards = [
  gate(6.2, -2.4),
  gate(9.6, -2.4),
  gate(13, -2.4),
  gate(16.2, -2.4),
  gate(3.6, 2.5),
  gate(7.4, 2.4),
  gate(12, 2.4),
  gate(15.8, 2.4),
]
/** Steel bollards on the lane side of Bragg House. */
export const steels = Array.from({ length: 7 }, (_, i) => lane(5 + i * 2.1, 3.5))
/** Signals at the lights and both ends of the bus gate, with the way each one faces along its frame. */
export const signals: [at: At, s: number, o: number, turn: number][] = [
  [hills, 2.4, -5.5, 0],
  [hills, 2.6, 5.4, 0],
  [mouth, 1.6, 0, 1],
  [brooklands, 4.4, 0, 0],
  [pubSide, 12.4, -7.3, 1],
  [pubSide, 13.8, 7.3, 1],
  [gate, 8.6, -3.5, 0],
  [gate, 14.8, 3.5, 1],
]
/** Tall grey lamps on Hills Road. */
export const columns: [at: At, s: number, o: number][] = [
  [pubSide, 25, -7],
  [pubSide, 29, 9.1],
]
/** Slim black lamps, each with its arm over the road. */
export const lamps: [at: At, s: number, o: number][] = [
  [mouth, 12.6, -3.6],
  [gate, 13.4, 6.7],
  [parkside, 19, -4.9],
  [parkside, 33.6, 4.75],
  [farEnd, 23, -4.8],
]
/** Beds with shrubs: the front line, its depth and its height. The planting lies to the right. */
export const beds: [name: string, line: Vec2[], depth: number, height: number][] = [
  [
    'bragg-west',
    [
      [1137.9, 1282.6],
      [1152.3, 1275.6],
    ],
    1.6,
    0.95,
  ],
  [
    'bragg-east',
    [
      [1165.3, 1275.6],
      [1193.6, 1286.9],
    ],
    1.6,
    0.95,
  ],
  [
    'bragg-lane',
    [
      [1194.6, 1289.9],
      [1189.6, 1301.8],
    ],
    1.5,
    0.9,
  ],
  [
    'brunel-front',
    [
      [1205.9, 1291.5],
      [1218.3, 1297.3],
    ],
    1.5,
    0.9,
  ],
  [
    'brunel-east',
    [
      [1215.5, 1316.9],
      [1219.4, 1324.3],
    ],
    1.2,
    0.9,
  ],
  [
    'aston-plaza',
    [
      [1155.2, 1219.3],
      [1151.4, 1236.3],
    ],
    1.2,
    0.8,
  ],
  [
    'telford-west',
    [
      [1173.7, 1350.8],
      [1167.4, 1353.9],
    ],
    1.0,
    0.6,
  ],
  [
    'telford-east',
    [
      [1190.8, 1342.6],
      [1183.6, 1346.1],
    ],
    1.0,
    0.6,
  ],
]
/** Low hedged pits at the kerb round the mapped limes. */
export const pits: [at: At, s: number, S: number, o: number, O: number][] = [
  [parkside, 12.4, 16.4, 4.6, 6.2],
  [parkside, 24.8, 28.8, 4.6, 6.7],
  [farEnd, 7.4, 11.2, -2.9, -1.4],
  [farEnd, 13.4, 17.2, -2.95, -1.5],
  [farEnd, 20, 23.6, -3, -1.6],
]
/** Round brick planters in the plaza, each with a mapped tree. */
export const planters: [x: number, z: number, r: number][] = [
  [1158.4, 1246.2, 1.6],
  [1166.1, 1250.8, 1.8],
  [1173.1, 1253.8, 1.8],
]
/** Pale light posts between the planters. */
export const posts: Vec2[] = [
  [1156.7, 1241.8],
  [1162.4, 1252.6],
  [1169.6, 1255.7],
]
export const tables: Vec2[] = [
  [1118.6, 1267.6],
  [1122.4, 1265.6],
]
/** Cycle stands beside the bus gate. */
export const hoops = Array.from({ length: 6 }, (_, i): Vec2 => [1138.4 + i * 0.86, 1264 - i * 0.41])
/** The grey yard wall of the pub, and the boarded gate beyond it. */
export const pubWall: Vec2[] = [
  [1130.75, 1312.15],
  [1138.2, 1308.55],
]
export const yardGate: Vec2[] = [
  [1140.9, 1307.4],
  [1139.8, 1304.9],
]
/** Board fences round the pub car park. */
export const fences: Vec2[][] = [
  [
    [1141.6, 1331.6],
    [1151.3, 1330.6],
  ],
  [
    [1164.6, 1326.4],
    [1181.4, 1325.4],
    [1182.6, 1317.6],
    [1185.4, 1311.4],
  ],
  [
    [1168.6, 1307.4],
    [1172.2, 1306.2],
    [1181.5, 1309.9],
  ],
]
/** Cars in the pub car park: middle, turn and paint. */
export const cars: [x: number, z: number, yaw: number, paint: number][] = [
  [1171.6, 1313.4, 1.32, 2],
  [1174.6, 1313.4, 1.32, 5],
]
/** Mapped trees of Brookgate and the plaza. */
const limes: Vec2[] = [
  [1126.8, 1270.6],
  [1136, 1265.6],
  [1145.4, 1261],
  [1133.7, 1284.8],
  [1142.7, 1280.7],
  [1151.7, 1275.5],
  [1174.2, 1276.9],
  [1185.4, 1281.9],
  [1191.7, 1284.9],
]
/** Limes in low square hedges of their own. */
export const hedged = limes.slice(0, 4)
export const plazaTrees: Vec2[] = [
  [1158.4, 1246.2],
  [1166.1, 1250.8],
  [1173.1, 1253.8],
  [1156.1, 1255.4],
  [1163.8, 1258.4],
  [1172.7, 1262],
  [1159.6, 1238.8],
  [1160.4, 1231.6],
]
/** In front of the two office blocks on Station Road: trees, cycle stands, a sign and planted beds. */
export const officeTrees: Vec2[] = [
  [1206, 1060.2],
  [1215, 1062.3],
  [1224, 1064.4],
  [1233, 1066.4],
  [1242, 1068.6],
]
const stands = along(officeTrees[0], officeTrees[4])
export const officeHoops = [2.4, 21].map((s) => Array.from({ length: 6 }, (_, i) => stands(s + i * 0.9, 0.3)))
export const totem: Vec2 = [1203, 1059.6]
/** Front line of each bed. The planting lies to the right, towards the wall. */
export const officeBeds: [Vec2, Vec2][] = [
  [
    [1155, 1050.4],
    [1166.8, 1052.9],
  ],
  [
    [1174.2, 1053.4],
    [1183.8, 1055],
  ],
]
const square = ([x, z]: Vec2, r: number): Quad => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export default {
  bounds: [1093, 1201, 1236, 1359],
  homes: ['w182539939', 'w182539938', 'w331111615', 'w331111616', 'w964700716'],
  ways: [
    'w61312483',
    'w329465079',
    'w329465080',
    'w329465083',
    'w329465086',
    'w1442894850',
    'w1431512971',
    'w1065940450',
    'w54327173',
  ],
  unraised: ['w61312483', 'w329465079', 'w1431512971', 'w1065940450', 'w54327173'],
  trees: [
    // A sycamore behind Bragg House, then the mapped trees at the height of 2023
    [1179.6, 1314.6, 9, 6.6, 'Acer'],
    [1141.5, 1308, 5.4, 2.4, 'Acer'],
    ...limes.map(([x, z], i): [number, number, number, number, string] => [
      x,
      z,
      8.2 + ((i * 3) % 5) * 0.3,
      4 + ((i * 2) % 3) * 0.3,
      'Tilia',
    ]),
    ...plazaTrees.map(([x, z], i): [number, number, number, number, string] => [
      x,
      z,
      7 + ((i * 3) % 5) * 0.35,
      3.4 + (i % 3) * 0.25,
      'Acer',
    ]),
    ...officeTrees.map(([x, z]): [number, number, number, number, string] => [x, z, 5, 2.5, 'Acer']),
  ],
  walls: [
    ...beds.map(([name, line, depth, height]): [string, Vec2[], number, number] => {
      const [a, b] = line,
        at = along(a, b),
        d = Math.hypot(b[0] - a[0], b[1] - a[1])
      return ['bed-' + name, [at(0, depth / 2), at(d, depth / 2)], depth, height]
    }),
    ...officeBeds.map(([a, b], i): [string, Vec2[], number, number] => {
      const at = along(a, b)
      return ['office-bed-' + i, [at(0, 0.9), at(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.9)], 1.8, 0.8]
    }),
    ['pub-wall', pubWall, 0.25, 1.4],
    ['yard-gate', yardGate, 0.12, 2.2],
    ...fences.map((line, i): [string, Vec2[], number, number] => ['fence-' + i, line, 0.12, 1.7]),
  ],
  solids: [
    ...bollards.map((p, i): [string, Quad, number] => ['bollard-' + i, square(p, 0.14), 1]),
    ...steels.map((p, i): [string, Quad, number] => ['steel-' + i, square(p, 0.1), 1]),
    ...signals.map(([at, s, o], i): [string, Quad, number] => ['signal-' + i, post(at, s, o), 3.2]),
    ...lamps.map(([at, s, o], i): [string, Quad, number] => ['lamp-' + i, post(at, s, o), 5]),
    ...columns.map(([at, s, o], i): [string, Quad, number] => ['column-' + i, post(at, s, o), 5]),
    ...posts.map((p, i): [string, Quad, number] => ['post-' + i, square(p, 0.12), 3]),
    ...hedged.map(([x, z], i): [string, Quad, number] => ['hedged-' + i, square([x, z], 0.8), 0.5]),
    ...pits.map(([at, ...size], i): [string, Quad, number] => ['pit-' + i, box(at, ...size), 0.6]),
    ...planters.map(([x, z, r], i): [string, Quad, number] => ['planter-' + i, square([x, z], r * 0.84), 0.9]),
    ['hoops', box(along(hoops[0], hoops[5]), -0.2, 5, -0.4, 0.4), 0.8],
    ...tables.map((p, i): [string, Quad, number] => ['table-' + i, square(p, 0.7), 0.75]),
    ...officeTrees.map((p, i): [string, Quad, number] => ['office-pit-' + i, square(p, 0.95), 0.4]),
    ...officeHoops.map((_, i): [string, Quad, number] => {
      const s = [2.4, 21][i]
      return ['office-hoops-' + i, box(stands, s - 0.2, s + 4.7, -0.1, 0.7), 0.8]
    }),
    ['office-totem', square(totem, 0.42), 3],
    ...cars.map(([x, z], i): [string, Quad, number] => [
      'car-' + i,
      [
        [x - 1.35, z - 2],
        [x + 0.45, z - 2.4],
        [x + 1.35, z + 2],
        [x - 0.45, z + 2.4],
      ],
      1.4,
    ]),
  ],
} satisfies PlacePlan
