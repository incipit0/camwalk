import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { aston, bragg, brunel, openCorners, serviceBox, telford } from '../brookgateHalls'
import { raisedFootway } from '../footways'
import { arrow, column, cycle } from '../madingleyFurniture'
import {
  beside,
  bend,
  dropped,
  landing,
  low,
  paint as painted,
  part,
  strip,
  stripe,
  type Edge,
} from '../madingleyRoad'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, cycleStand, hedge, shrub } from '../placeParts'
import { strip as span, thicket } from '../ruralParts'
import { pane } from '../stationOffices'
import { dots, tiled } from '../stationRoadParts'
import * as at from './plans/brookgate'
import {
  bridgeRoad,
  brooklands,
  farEnd,
  gate,
  hills,
  islands,
  lane,
  mouth,
  parkside,
  pubSide,
} from './plans/brookgate'

// Brookgate with its plaza, the lights on Hills Road and the four student halls.
// Pinkish road, kerbs, hedged limes, lamps and beds: Geograph, July 2023,
// https://www.geograph.org.uk/photo/7845221 and October 2016, /photo/5511426.
// Junction: /photo/7845225, July 2023, and /photo/6855780, May 2021.
// Bus gate: /photo/3590115, August 2013. Planters: /photo/5554438, September 2017.
// The kerbs on Hills Road are estimated 13 m apart, from the mapped footways and
// buildings beside it. Lanes, islands, furniture, bed depths and the pub car
// park are estimates too. The state of the plaza kiosk is unknown, so it is left out.
const tarmac = 'asphalt:#9b9996',
  pink = 'asphalt:#c9ab99',
  yardTar = 'asphalt:#9d9893',
  red = 'asphalt:#a5594a',
  granite = 'stone:#c9c3b6',
  buff = 'flags:#e6d6b4',
  grey = 'flags:#c8c3b8',
  setts = 'setts:#b5b0a8',
  soil = 'aggregate:#6b5846',
  white = 'marking:#dcdacf',
  yellow = 'marking:#d9b43c',
  black = 'metal:#26282a'
/** Levels above the ground. The junction dips just below the roads that meet it. */
const apron = -0.012,
  street = -0.006,
  redLevel = -0.003,
  top = 0.003
type P3 = [number, number, number]
type Ring = Vec2[]

const across = (from: At, s: number, o: number, O: number): Ring => [from(s, o), from(s, O)]
type At = (s: number, o: number) => Vec2
const quad = (from: At, s: number, S: number, o: number, O: number): Ring => [
  from(s, o),
  from(S, o),
  from(S, O),
  from(s, O),
]
const flat = (...points: Vec2[]) => points.flatMap(([x, z]) => [x, z, 0])
const yaw = (from: At) => yawOf(from(0, 0), from(1, 0))
const inMouth = yaw(mouth),
  inPark = yaw(parkside),
  onHills = yaw(pubSide)

// Kerbs. Each one runs with its pavement on the left.
const low35 = (line: Ring, spots?: Vec2[], half?: number) => low(dropped(line, spots, half), 0.35)
const crossings: Record<string, Vec2> = {
  north: [1119.7, 1280.8],
  south: [1122.3, 1286.9],
  drive: pubSide(44.7, -5.3),
}
const northKerb = low35(
  [
    ...bend([...hills(0, -4), 0, 1112.5, 1285.5, 7, ...mouth(14, -2.95), 0]),
    ...bend([
      ...flat(gate(3.3, -2.95)),
      ...[...gate(8.4, -6.1), 2, ...gate(15.9, -6.1), 2],
      ...flat(gate(18.6, -2.95), [1153, 1264.07]),
    ]),
  ],
  [hills(0, -4), crossings.north, gate(3.3, -2.95), gate(18.6, -2.95)]
)
const southKerb = low35(
  [
    ...bend([
      ...flat([1153.6, 1269.94], gate(18.4, 2.95)),
      ...[...gate(15.7, 5.85), 2, ...gate(3, 6.45), 2],
      ...flat(gate(0.9, 2.95)),
    ]),
    ...bend([
      ...flat(mouth(14, 2.95)),
      ...[1115.3, 1290.7, 7],
      ...flat(pubSide(38, -6.5)),
      ...[1135.7, 1336.1, 3],
      ...flat(bridgeRoad(7.5, -2.95)),
    ]),
  ],
  [gate(18.4, 2.95), gate(0.9, 2.95), crossings.south, crossings.drive]
)
const southWest = low35(
  bend([...flat(pubSide(51.88, 4), pubSide(38, 6.5)), 1106.4, 1301.9, 7, 1096.5, 1306.13, 0]),
  [[1096.6, 1306.1]]
)
const northWest = low35(bend([1095.9, 1300.27, 0, 1103.6, 1296.4, 7, ...flat(hills(9.3, 6.5), hills(0, 4))]), [
  [1096, 1300.2],
  hills(0, 4),
])
/** Corners of Mill Park and of the lane beside Bragg House. */
const millPark = at.along([1204.8, 1282.4], [1216.9, 1254.3]),
  laneTop = at.along([1204.8, 1282.4], [1200.3, 1291.3])
const corners = [
  bend([...parkside(40.7, -2.95), 0, ...parkside(42.8, -2.95), 4, ...millPark(6.6, -2.5), 0]),
  bend([...millPark(6.6, 2.5), 0, 1208.19, 1280.85, 4, ...farEnd(6.2, -2.95), 0]),
  bend([...farEnd(6.5, 2.95), 0, 1206.08, 1286.41, 3, ...laneTop(7, -2.95), 0]),
  bend([...laneTop(7, 2.95), 0, 1200.67, 1284.04, 3.5, ...parkside(39.4, 2.95), 0]),
].map((line) => low35(line))

const brookgate: Ring = [
  [1153.3, 1267],
  [1157.2, 1266.6],
  [1162.4, 1267],
  [1204.8, 1282.4],
  [1236.1, 1298.9],
]
/** Backs of the two raised pavements up to Mill Park. */
const back = (side: 1 | -1) => {
  const line = part(brookgate, 0, 49.65),
    off = beside(line)
  return line.map((_, i) => off(i, side * 4.43))
}

/** Granite kerb with its face to the road, on the left of the line. */
function kerb(k: Kit, { line, lift }: Edge) {
  const y = lift.map((t) => 0.004 + t * 0.048)
  strip(k, line, -0.2, 0, y, y, granite)
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]]
    k.groundWall(
      [a[0], y[i], a[1]],
      [a[0], -0.03, a[1]],
      [b[0], -0.03, b[1]],
      [b[0], y[i + 1], b[1]],
      'stone:#8f8a80'
    )
  }
}
/** Double yellow lines in front of a kerb. */
const doubles = (k: Kit, line: Ring) => {
  for (const o of [0.26, 0.44]) stripe(k, line, o, 0.07, yellow)
}
const cut = (line: Ring, a: number, b: number) => part(line, a, b, [], 0.3)

/** Kerbed island in the road, with a sett top. */
function island(k: Kit, ring: Ring) {
  tiled(k, ring, 0.012, setts, inMouth)
  terrain(k, () => {
    const area = ring.reduce((n, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      return n + x * v - u * z
    }, 0)
    // The road lies to the right of each edge.
    const line = area > 0 ? [...ring].reverse() : ring
    kerb(k, { line: [...line, line[0]], lift: Array(line.length + 1).fill(0.4) })
  })
}

function* carriageways(k: Kit) {
  const n = northKerb.line,
    s = southKerb.line
  const turn = n.findIndex(([x]) => x > 1122),
    from = s.findIndex(([x, z]) => x < 1123 && z > 1285)
  tiled(
    k,
    [
      ...n.slice(0, turn + 1),
      ...s.slice(from),
      bridgeRoad(7.5, -2.4),
      pubSide(51.88, -3.9),
      ...southWest.line,
      ...northWest.line,
    ],
    apron,
    tarmac
  )
  yield
  // Brookgate itself, from the crossing to the far end of the bus gate
  const start = n.findIndex(([x]) => x > 1118.5),
    stop = s.findIndex(([x, z]) => x < 1121 && z > 1286)
  tiled(k, [...n.slice(start), [1153.3, 1267], ...s.slice(0, stop)], street, pink)
  yield
  // Mouths of Mill Park and of the lane by Bragg House
  tiled(
    k,
    [...corners[0].line, ...corners[1].line, farEnd(6.2, 0), [1204.8, 1282.4], parkside(40.7, 0)],
    apron,
    pink
  )
  tiled(
    k,
    [...corners[2].line, ...corners[3].line, parkside(39.4, 0), [1204.8, 1282.4], farEnd(6.5, 0)],
    apron,
    yardTar
  )
  // Under the crossing, where the two surfaces and the mapped path meet
  tiled(k, quad(mouth, 5.5, 10.5, -3, 3), -0.016, tarmac)
  yield
  terrain(k, () => {
    for (const edge of [northKerb, southKerb, southWest, northWest]) kerb(k, edge)
    corners.forEach((edge) => kerb(k, edge))
  })
  for (const ring of islands) island(k, ring)
  for (const [from, s] of [
    [mouth, 0.4],
    [brooklands, 3.1],
  ] as const)
    island(k, [
      from(s, -0.35),
      from(s + 0.5, -0.6),
      from(s + 3, -0.6),
      from(s + 3.4, -0.2),
      from(s + 3.4, 0.2),
      from(s + 3, 0.6),
      from(s + 0.5, 0.6),
      from(s, 0.35),
    ])
  yield
}

function* paintwork(k: Kit) {
  const wash = (ring: Ring) => tiled(k, ring, redLevel, red)
  // Cycle lanes on Hills Road, and the boxes at two stop lines
  wash(quad(pubSide, 14, 38, -6.3, -4.8))
  wash([pubSide(38, -6.3), pubSide(42.2, -5.6), pubSide(42.2, -4.2), pubSide(38, -4.8)])
  wash(quad(pubSide, 12.7, 16.6, -1.4, 6.25))
  wash(quad(pubSide, 16.6, 36, 1.5, 3))
  wash(quad(mouth, 11.4, 14.6, 0.1, 2.7))
  // Bypasses of the bus gate
  for (const line of [
    [gate(0.9, -0.55), gate(8.5, -5.33), gate(15.6, -5.33), gate(19.4, -0.9)],
    [gate(0.2, 0.35), gate(3.4, 5.6), gate(15.3, 5.1), gate(19.4, 0.9)],
  ])
    terrain(k, () => strip(k, line, -0.72, 0.72, redLevel, redLevel, red))
  yield
  terrain(k, () => {
    const line = (from: At, ...points: Vec2[]) => points.map(([s, o]) => from(s, o))
    const bar = (from: At, s: number, o: number, O: number, w = 0.3) =>
      strip(k, across(from, s, o, O), -w / 2, w / 2, painted, painted, white)
    stripe(k, line(pubSide, [14, -4.72], [38, -4.72], [42.2, -4.1]), 0, 0.14, white)
    stripe(k, line(pubSide, [18, -1.5], [36, -1.5], [51.6, 0]), 0, 0.12, white, 2, 2.6)
    for (const o of [1.45, 3.05]) stripe(k, line(pubSide, [16.8, o], [36, o]), 0, 0.1, white, 1, 1)
    bar(pubSide, 12.6, -1.4, 6.25)
    bar(pubSide, 16.7, -1.4, 6.25)
    bar(mouth, 11.2, 0.1, 2.8)
    bar(mouth, 14.7, 0.1, 2.8, 0.2)
    bar(gate, 4.2, -1.85, -0.1, 0.2)
    bar(gate, 17.8, 0.1, 1.85, 0.2)
    stripe(k, line(mouth, [15.5, 0], [24, 0]), 0, 0.1, white, 1, 1.4)
    const north = onHills + Math.PI / 2
    for (const s of [21, 29.5]) {
      arrow(k, ...pubSide(s, 0), north, s > 25 ? 1 : 0)
      arrow(k, ...pubSide(s, 4.6), north, s > 25 ? -1 : 0)
    }
    cycle(k, ...pubSide(14.6, 2.3), north)
    cycle(k, ...pubSide(24, 2.25), north)
    cycle(k, ...pubSide(20, -5.55), north + Math.PI)
    cycle(k, ...mouth(13, 1.4), inMouth + Math.PI / 2)
    // Studs of the four crossings
    dots(k, hills(0.1, -3.7), hills(0.1, 3.7))
    dots(k, [1119.9, 1281.2], [1122.1, 1286.4])
    dots(k, [1095.9, 1300.6], [1096.5, 1305.8], 2.6)
    doubles(k, cut(southKerb.line, 0, 3))
    const bend = southKerb.line.findIndex(([x, z]) => x < 1131 && z > 1278)
    doubles(k, southKerb.line.slice(bend, bend + 3))
    const n = northKerb.line
    doubles(
      k,
      n.slice(
        n.findIndex(([x]) => x > 1121),
        n.findIndex(([x]) => x > 1134)
      )
    )
    doubles(k, cut(southKerb.line, 48, 66))
  })
  yield
}

/** Behind a raised pavement the slabs fall to the ground within 60 cm. */
const fall = (k: Kit, line: Ring, side: 1 | -1, finish: string, o = 4.4) =>
  side > 0 ? strip(k, line, o, o + 0.62, 0.064, top, finish) : strip(k, line, -o - 0.62, -o, top, 0.064, finish)

function* pavements(k: Kit) {
  const mill = corners[0].line
  const wall: Ring = [
    [1148, 1245.1],
    [1142.2, 1253.3],
    [1112.6, 1268.9],
    [1106.6, 1256.8],
  ]
  // The plaza and the north pavement in one sheet
  tiled(
    k,
    [
      ...northKerb.line,
      ...back(-1),
      ...mill.slice(1),
      millPark(6.6, -4),
      parkside(39, -5.75),
      parkside(17.5, -5.75),
      [1177.9, 1262.3],
      [1184.9, 1247.4],
      [1166.5, 1239.9],
      [1169.1, 1228.7],
      [1163.9, 1227.3],
      [1168.2, 1205.9],
      [1166.7, 1205.7],
      [1157.1, 1210.6],
      [1154.7, 1215.1],
      ...wall,
      [1099.9, 1260.2],
      [1103.6, 1267.5],
      [1102.6, 1269.7],
    ],
    top,
    buff,
    inPark,
    0.8
  )
  yield
  // Between the lane and the north end of Aston House
  tiled(
    k,
    [
      [1157.1, 1210.6],
      [1154.7, 1215.1],
      [1142.3, 1212.9],
      [1139.5, 1214.1],
      [1154.9, 1209.4],
    ],
    top,
    buff,
    inPark,
    0.8
  )
  // Yard behind the hall
  tiled(
    k,
    [
      [1120.7, 1231.6],
      [1122.9, 1222.6],
      [1139.6, 1214.2],
      [1142.3, 1212.9],
      [1135.5, 1243.7],
      [1119, 1251.2],
      [1112.9, 1238.4],
    ],
    top - 0.006,
    'herringbone:#b7ada2',
    0.4
  )
  yield
  const south = southKerb.line,
    mouthEnd = south.findIndex(([x, z]) => z > 1311 && x > 1118)
  // In front of Bragg House, round its corner and up to the pub
  tiled(
    k,
    [
      ...back(1).reverse(),
      ...south.slice(0, mouthEnd + 1),
      pubSide(20, -6.5),
      [1129.9, 1313.9],
      [1141.3, 1308.4],
      [1138.6, 1303.6],
      [1132.3, 1304.3],
      [1125, 1290.9],
      [1155.8, 1275.9],
      [1162.7, 1276.4],
      [1193.4, 1288.7],
      parkside(39.2, 6),
    ],
    top,
    buff,
    inPark,
    0.8
  )
  yield
  const drive = south.findIndex(([, z]) => z > 1329)
  tiled(
    k,
    [
      pubSide(20, -6.5),
      ...south.slice(mouthEnd + 1, drive),
      pubSide(42.6, -5.7),
      [1136.6, 1328.8],
      [1136.2, 1326.1],
      [1129.9, 1313.9],
    ],
    top,
    grey,
    onHills,
    0.8
  )
  tiled(
    k,
    [
      pubSide(47, -4.9),
      ...south.filter(([x, z]) => z > 1333.8 && x > 1130),
      bridgeRoad(7.5, -4.6),
      [1149, 1331.6],
      [1141.6, 1331.8],
    ],
    top,
    grey,
    onHills,
    0.8
  )
  yield
  // Hills Road west side, tucked under the mapped paths
  tiled(
    k,
    [
      ...southWest.line,
      [1096.7, 1310.2],
      [1103.8, 1310.6],
      [1109.4, 1311.6],
      [1118, 1327.6],
      pubSide(51.88, 8),
    ],
    -0.03,
    grey,
    onHills,
    0.8
  )
  tiled(
    k,
    [...northWest.line, [1094.4, 1279.2], [1098, 1287.3], [1098, 1291.6], [1095.2, 1295.2]],
    -0.03,
    grey,
    onHills,
    0.8
  )
  // Corners at Mill Park and the lane, then up to Bragg House and Brunel House
  tiled(k, [...corners[1].line, farEnd(6.2, -5.7), millPark(6.6, 4.2)], top, buff, inPark, 0.8)
  tiled(k, quad(farEnd, 6, 30.5, -5.7, -4.4), top, buff, yaw(farEnd), 0.8)
  tiled(
    k,
    [...corners[2].line, [1204.1, 1292.5], [1218.9, 1299.4], farEnd(21.8, 4.4), farEnd(6.5, 4.4)],
    top,
    buff,
    yaw(farEnd),
    0.8
  )
  tiled(
    k,
    [
      ...corners[3].line,
      parkside(39.4, 4.4),
      parkside(39.2, 6),
      [1193.4, 1288.7],
      [1187.7, 1302.1],
      lane(13, 4.4),
      lane(-1, 4.4),
    ],
    top,
    buff,
    inPark,
    0.8
  )
  yield
  // East of Brunel House, tucked under the cycleway beside the busway
  tiled(
    k,
    [
      [1218.9, 1299.4],
      farEnd(21.8, 4.4),
      farEnd(33.4, 4.4),
      [1222.9, 1319.8],
      [1222.4, 1327.9],
      [1222.6, 1331],
      [1212.3, 1313.8],
    ],
    -0.03,
    buff,
    yaw(farEnd),
    0.8
  )
  // Beside the lane, up to the west wall of Brunel House
  terrain(k, () => {
    strip(
      k,
      [
        [1192.9, 1318.4],
        [1205.5, 1339.9],
      ],
      0,
      1.4,
      -0.03,
      -0.03,
      buff
    )
  })
  // Between the plaza and the lane past the flats
  tiled(
    k,
    [
      [1168.2, 1205.9],
      [1170, 1202.4],
      [1162.5, 1206.3],
      [1154.8, 1209.2],
      [1157.1, 1211.3],
      [1167, 1206.6],
      [1168.6, 1206.6],
    ],
    -0.018,
    buff,
    inPark,
    0.8
  )
  // Open corners under the oriels of both halls
  for (const ring of openCorners) tiled(k, ring, top, buff, inPark, 0.8)
  // Beside Telford House
  const drove = at.along([1162.5, 1362.6], [1202.6, 1342.7])
  tiled(
    k,
    [
      drove(4.6, -4.4),
      drove(36, -4.4),
      [1192.6, 1340.4],
      [1163.3, 1354.5],
      [1152.4, 1332.1],
      [1149.4, 1332.6],
      [1153.9, 1336.4],
      [1165.2, 1357.6],
    ],
    top - 0.006,
    buff,
    yaw(drove),
    0.8
  )
  yield
  terrain(k, () => {
    fall(k, cut(brookgate, 6, 48), -1, buff)
    fall(k, cut(brookgate, 6, 48), 1, buff)
    fall(k, cut(brookgate, 60.6, 83), -1, buff)
    fall(k, cut(brookgate, 60.6, 76), 1, buff)
    fall(k, [lane(16, 0), lane(0, 0)], -1, buff)
    // The pavement of the next stretch of Hills Road
    fall(
      k,
      [
        [1092.4, 1258.6],
        [1098.2, 1269.9],
      ],
      -1,
      buff,
      5.84
    )
    // Lower strips under the edges where a higher sheet ends
    for (const [line, y, finish] of [
      [[[1103.6, 1267.5], [1102.6, 1269.7], hills(0, -4)], -0.018, buff],
      [[pubSide(42.6, -5.7), [1136.6, 1328.8], [1136.2, 1326.1]], -0.019, yardTar],
      [[[1218.9, 1299.4], farEnd(21.8, 4.4)], -0.034, buff],
      [
        [
          [1141, 1331.9],
          [1151.4, 1330.9],
        ],
        -0.034,
        grey,
      ],
    ] as [Ring, number, string][])
      strip(k, line, -0.45, 0.45, y, y, finish)
    // Granite bands across the plaza
    for (const ring of bands) strip(k, ring, -0.3, 0.3, top + 0.006, top + 0.006, 'setts:#a9a6a2')
    for (const [line, spot] of [
      [northKerb.line, crossings.north],
      [southKerb.line, crossings.south],
      [southWest.line, [1097.4, 1305.9]],
      [northWest.line, [1096.8, 1299.9]],
    ] as [Ring, Vec2][])
      landing(k, line, spot, -0.8, 'tactile:#d8c69c')
    landing(k, northKerb.line, hills(1.4, -4.4), -0.8, 'tactile:#d8c69c')
    landing(k, northWest.line, hills(1.4, 4.4), -0.8, 'tactile:#d8c69c')
  })
  yield
}
const bands: Ring[] = [
  [
    [1112.9, 1269.3],
    [1116.6, 1276.1],
  ],
  [
    [1120.6, 1264.7],
    [1124.8, 1273],
  ],
  [
    [1128.6, 1260.5],
    [1133.2, 1269.4],
  ],
  [
    [1144.9, 1249.5],
    [1155.8, 1261.8],
  ],
  [
    [1149.3, 1239.6],
    [1179.6, 1246],
  ],
  [
    [1151.2, 1231],
    [1168.3, 1234.7],
  ],
  [
    [1153.1, 1222.5],
    [1164.4, 1225],
  ],
]

/** Car park of the pub, its fences, and the yard wall beside the forecourt. */
function* pubYard(k: Kit) {
  tiled(
    k,
    [
      pubSide(42.6, -5.7),
      [1136.6, 1328.8],
      [1136.2, 1326.1],
      [1145.4, 1322.3],
      [1144.6, 1319.9],
      [1151.9, 1317.1],
      [1151.1, 1313.9],
      [1167.6, 1309.6],
      [1168.6, 1307.5],
      [1172.2, 1306.4],
      [1181.5, 1310],
      [1182.4, 1317.6],
      [1181.2, 1325.3],
      [1164.6, 1326.3],
      [1151.3, 1330.5],
      [1141.6, 1331.7],
      pubSide(47, -4.9),
    ],
    -0.015,
    yardTar
  )
  terrain(k, () => {
    for (let i = 0; i < 5; i++)
      strip(
        k,
        [
          [1169.4 + i * 2.7, 1311],
          [1170.5 + i * 2.7, 1315.6],
        ],
        -0.05,
        0.05,
        -0.002,
        -0.002,
        white
      )
  })
  yield
  for (const line of at.fences) {
    boardFence(k, line, 1.7, '#8f7c63')
    yield
  }
  for (const [x, z, turn, tint] of at.cars) {
    parkedCar(k, {
      way: 'w331111619',
      segment: 1,
      centre: [x, z],
      yaw: turn,
      paint: tint,
      scale: 0.97,
      height: 1,
    })
    yield
  }
  // Rendered wall with piers and railings
  const [a, b] = at.pubWall
  along(k, at.pubWall, 2.8, (size, _, last) => {
    k.box(0, 0.32, 0, size, 1, 0.22, 'matte:#cbced0')
    k.box(0, 0.86, 0, size, 0.08, 0.3, 'stone:#b9a68c')
    k.box(0, 0.05, -0.125, size, 0.34, 0.03, 'matte:#3b3f42')
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
      k.box(x, 0.6, 0, 0.36, 1.5, 0.36, 'matte:#cbced0')
      k.box(x, 1.37, 0, 0.42, 0.06, 0.42, 'stone:#b9a68c')
    }
    for (const y of [0.98, 1.34]) k.box(0, y, 0, size, 0.03, 0.03, black)
    for (let i = 1; i < size / 0.13; i++) k.box(i * 0.13 - size / 2, 1.16, 0, 0.016, 0.44, 0.016, black)
  })
  terrain(k, () => {
    // Short return to the wall of the pub
    k.at(a[0] + 0.22, 0, a[1] + 0.5, yawOf(b, a) + Math.PI / 2, () => {
      k.box(0, 0.42, 0, 1, 1.02, 0.2, 'matte:#cbced0')
    })
  })
  along(k, at.yardGate, 4, (size) => {
    k.box(0, 1.12, 0, size, 2.1, 0.06, 'metal:#6d757c')
    for (let i = 1; i < size / 0.2; i++) k.box(i * 0.2 - size / 2, 1.12, 0, 0.03, 2.1, 0.08, 'metal:#5d656c')
    k.box(size / 2 - 0.1, 1.15, 0, 0.36, 2.5, 0.36, 'stock:#fff5d3')
  })
  yield
  // Barrier with its arm up, and two timber planters
  const [x, z] = pubSide(42.3, -9.6)
  rigid(k, k.ground(x, z), () => {
    k.box(x, 0.5, z, 0.3, 1.04, 0.3, 'metal:#d9dadb')
    for (let i = 0; i < 7; i++) k.box(x, 1.2 + i * 0.5, z, 0.09, 0.5, 0.05, i % 2 ? '#c23a31' : '#ecebe6')
  })
  yield
}

/** Slim black column with a curved arm and a round flat head. The arm lies along local +Z. */
function discLamp(k: Kit) {
  k.cyl(0, 0.7, 0, 0.075, 0.09, 1.6, black, 10)
  k.cyl(0, 4.2, 0, 0.045, 0.07, 5.6, black, 10)
  k.rod(0, 6.95, 0, 0, 7.18, 0.4, 0.034, black, 6)
  k.rod(0, 7.18, 0.4, 0, 7.2, 1.1, 0.03, black, 6)
  k.cyl(0, 7.18, 1.42, 0.3, 0.4, 0.09, black, 18)
  k.cyl(0, 7.125, 1.42, 0.34, 0.34, 0.02, '#e8e4d2', 18)
}
/** Signals on a black pole, seen from local +Z. A blue disc marks the bus gate. */
function signal(k: Kit, bus: boolean) {
  k.cyl(0, 1.55, 0, 0.057, 0.057, 3.3, black, 10)
  k.box(0, 2.7, 0.11, 0.56, 1.2, 0.02, '#17191a')
  k.box(0, 2.7, 0.19, 0.3, 0.94, 0.15, '#1c1f20')
  for (const [i, tint] of ['!#d8452f', '#4a3512', '#17402c'].entries()) {
    k.cyl(0, 3 - i * 0.3, 0.27, 0.1, 0.1, 0.015, tint, 12, Math.PI / 2)
    k.box(0, 3.12 - i * 0.3, 0.32, 0.24, 0.02, 0.14, '#17191a')
  }
  k.box(0, 1.05, 0.09, 0.14, 0.3, 0.1, 'enamel:#e0a81c')
  if (bus) k.cyl(0, 1.85, 0.075, 0.24, 0.24, 0.014, 'enamel:#1d58a6', 18, Math.PI / 2)
}
/** Stand something at a point of one frame, facing along it or across it. */
function stand(k: Kit, from: At, s: number, o: number, to: Vec2, draw: () => void) {
  const [x, z] = from(s, o)
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, Math.atan2(to[0] - x, to[1] - z), draw))
}

function* furniture(k: Kit) {
  at.signals.forEach(([from, s, o, turn], i) =>
    stand(k, from, s, o, from(turn ? s + 1 : s - 1, o), () => signal(k, i > 5))
  )
  yield
  for (const [from, s, o] of at.lamps) stand(k, from, s, o, from(s, 0), () => discLamp(k))
  terrain(k, () => {
    for (const [from, s, o] of at.columns) {
      const [x, z] = from(s, o),
        [u, v] = from(s, 0)
      column(k, x, z, Math.atan2(u - x, v - z))
    }
    for (const [x, z] of at.bollards) {
      k.cyl(x, 0.45, z, 0.075, 0.085, 1, black, 10)
      k.cyl(x, 0.9, z, 0.08, 0.08, 0.1, 'enamel:#e0a81c', 10)
    }
    // Steel posts keep cars off the corner of Bragg House.
    for (const [x, z] of at.steels) k.cyl(x, 0.45, z, 0.05, 0.05, 1, 'metal:#c9cdd0', 10)
    for (const [x, z] of at.posts) {
      k.cyl(x, 1.7, z, 0.075, 0.075, 3.5, 'metal:#c9cdd0', 10)
      k.cyl(x, 3.2, z, 0.079, 0.079, 0.46, '!#f1ecd9', 10)
    }
  })
  yield
  terrain(k, () => {
    const [a, b] = [at.hoops[0], at.hoops[5]]
    for (const [x, z] of at.hoops) k.at(x, 0, z, yawOf(a, b), () => cycleStand(k, 0, 0))
  })
  for (const [x, z] of at.tables)
    rigid(k, k.ground(x, z), () => {
      k.cyl(x, 0.72, z, 0.36, 0.36, 0.03, 'matte:#6b4c37', 16)
      k.cyl(x, 0.36, z, 0.03, 0.03, 0.72, black, 8)
      k.cyl(x, 0.02, z, 0.22, 0.24, 0.03, black, 12)
      for (const s of [-1, 1])
        k.at(x + s * 0.62, 0, z - s * 0.28, s > 0 ? -1.15 : 2, () => {
          k.box(0, 0.45, 0, 0.42, 0.04, 0.42, '#a5322c')
          k.box(0, 0.68, -0.2, 0.42, 0.36, 0.03, '#a5322c')
          for (const u of [-0.18, 0.18])
            for (const v of [-0.18, 0.18]) k.box(u, 0.22, v, 0.03, 0.46, 0.03, 'metal:#9da2a3')
        })
    })
  // Litter bin at the edge of the plaza
  const [x, z] = [1149.6, 1257.2]
  rigid(k, k.ground(x, z), () => {
    k.box(x, 0.52, z, 0.5, 1.06, 0.5, 'enamel:#25292b')
    k.box(x, 1.08, z, 0.56, 0.08, 0.56, '#1b1e20')
  })
  yield
}

const greens = ['#5d7f45', '#6f8a4a', '#7a8c52', '#587a4c']
function* planting(k: Kit) {
  for (const [name, [a, b], depth, height] of at.beds) {
    const from = at.along(a, b),
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    tiled(k, quad(from, 0.1, d - 0.1, 0.08, depth), 0.03, soil)
    along(k, [a, b], 5, (size) => k.box(0, 0.02, 0.08, size, 0.16, 0.14, granite))
    // Open side to the pavement
    thicket(k, [from(d - 0.5, depth * 0.55), from(0.5, depth * 0.55)], depth * 0.8, height, {
      rough: name.startsWith('telford') ? 0.35 : 0.16,
      sprays: 7,
      size: 0.75,
    })
    yield
    for (let s = 1.6, i = 0; s < d - 1; s += 4.3, i++)
      shrub(k, ...from(s, depth * 0.42), height * 0.95, greens[i % greens.length])
    yield
  }
  /** Low clipped hedge round the foot of a tree. */
  const box = (from: At, s: number, S: number, o: number, O: number) => {
    tiled(k, quad(from, s, S, o, O), 0.02, soil)
    const inner = quad(from, s + 0.24, S - 0.24, o + 0.24, O - 0.24)
    hedge(k, [...inner, inner[0]], 0.45, 0.42, '#6a8449')
  }
  for (const pit of at.pits) {
    box(...pit)
    if (pit[0] === farEnd) {
      const ring = quad(pit[0], pit[1] - 0.12, pit[2] + 0.12, pit[3] - 0.12, pit[4])
      along(k, [...ring, ring[0]], 5, (size) => k.box(0, 0.02, 0, size + 0.1, 0.16, 0.14, granite))
    }
    yield
  }
  for (const [x, z] of at.hedged) {
    const from: At = (s, o) => mouth(s, o).map((v, i) => v - mouth(0, 0)[i] + [x, z][i]) as Vec2
    box(from, -0.8, 0.8, -0.8, 0.8)
    yield
  }
  for (const [x, z] of at.plazaTrees.slice(3)) {
    const [c, d] = [0.7 * Math.cos(inPark), 0.7 * Math.sin(inPark)]
    tiled(
      k,
      [
        [x - c - d, z + d - c],
        [x + c - d, z - d - c],
        [x + c + d, z - d + c],
        [x - c + d, z + d + c],
      ],
      top + 0.006,
      'grate:#6a655e'
    )
  }
  for (const [i, [x, z, r]] of at.planters.entries()) {
    rigid(k, k.ground(x, z), () => {
      // Flat panels keep the bricks at their own size.
      for (let n = 0; n < 24; n++)
        k.at(x, 0, z, (n * Math.PI) / 12, () => {
          const w = r * Math.tan(Math.PI / 24)
          pane(k, [-w, w], [-0.2, 0.52], r, 'stock:#f8eed0')
        })
      k.cyl(x, 0.55, z, r + 0.05, r + 0.05, 0.09, 'stone:#e6dcc4', 28)
      k.cyl(x, 0.6, z, r - 0.24, r - 0.24, 0.02, soil, 20)
    })
    yield
    for (let j = 0; j < 6; j++) {
      const turn = i + (j * Math.PI) / 3,
        far = r * 0.58
      raised(
        k,
        x + Math.cos(turn) * far,
        z + Math.sin(turn) * far,
        0.56,
        0.62 + (j % 3) * 0.12,
        greens[(i + j) % 4]
      )
    }
    yield
  }
}
/** Shrub on top of a raised bed. */
const raised = (k: Kit, x: number, z: number, y: number, size: number, tint: string) =>
  k.at(0, y, 0, 0, () => shrub(k, x, z, size, tint))

const ribbon: Place['ribbon'] = (k, f, i, section) => {
  if (f.id !== 'w329465080') return
  const { half, d } = section
  span(k, section, -half, half, pink, street)
  const mill = [1204.8, 1282.4],
    far = [1236.1, 1298.9]
  const near = ([x, , z]: P3, [u, v]: number[], r: number) => (x - u) ** 2 + (z - v) ** 2 < r ** 2
  for (const side of [-1, 1]) {
    for (const o of [0.26, 0.44]) {
      const r = side * (half - o)
      // The lines stop at the corners of the side roads.
      const from = i === 3 ? 6.4 / d : 0,
        to = i === 2 ? 1 - (side < 0 ? 5.6 : 6) / d : i === 3 ? 1 - 6 / d : 1
      span(k, section, r - 0.035, r + 0.035, yellow, painted, from, to)
    }
    raisedFootway(f, i, side, section, {
      tri(a, b, c, tint, uv) {
        const mid = [0, 1, 2].map((n) => (a[n] + b[n] + c[n]) / 3) as P3
        const dropped = Math.max(a[1], b[1], c[1]) < -0.03
        // Kerbs of their own turn the corners at Mill Park.
        if (dropped && near(mid, mill, 8)) return
        const lift = ([x, y, z]: P3): P3 => [x, near([x, y, z], far, 7) ? y : Math.max(y, top), z]
        const p = [a, b, c].map(lift),
          // Both sides of the street share one winding.
          down = (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) > 0,
          order = down ? [0, 2, 1] : [0, 1, 2],
          [q, r, t] = order.map((n) => p[n]),
          map = uv && (order.map((n) => uv[n]) as typeof uv)
        k.tri(q, r, t, tint.startsWith('pavement') ? buff : granite, map)
      },
      groundWall(a, b, c, e, tint) {
        if (tint !== 'stone:#8d887c') k.groundWall(a, b, c, e, tint)
      },
    })
  }
}

const place: Place = {
  *paint(k) {
    yield* carriageways(k)
    yield* paintwork(k)
    yield* pavements(k)
    yield* pubYard(k)
    yield* furniture(k)
    yield* planting(k)
  },
  ribbon,
  homes: {
    w182539939: aston,
    w182539938: bragg,
    w331111615: brunel,
    w331111616: telford,
    w964700716: serviceBox,
  },
}
export default place
