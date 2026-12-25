import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { pavilion } from '../millPavilions'
import { along, gardenWall, hedge } from '../placeParts'
import type { Place } from '../placePainters'
import { tiled } from '../stationRoadParts'
import * as at from './plans/millPark'

// Mill Park: the four brick pavilions west of Spiller's Mill, their two gardens
// and court, the sunken park, and the paving round the mill up to Station Place.
//
// Form, materials and planting: Geograph 8378087 and 8378093 (August 2026) for
// Meade, Watson and the court with the statue, 7354648 and 7845221 (2022) for
// the south gardens, 5790597 (2018), 5511427, 5511433 and 7666210 for the park
// side and the crane base. Pollard Thomas Edwards describe the scheme. Heights:
// Environment Agency 1 m lidar. Paths and outlines: OpenStreetMap.
//
// Estimated: which pavilion is Gilbert and which is Huxley, the crane base within
// about 3 m, paving joints, planting plans, lamps, benches, bins and shelters.
// The steps in the park have no walking floor of their own, so they lie flush.
// https://www.geograph.org.uk/photo/8378087
// https://www.geograph.org.uk/photo/5511433
const tar = 'asphalt:#b0a68e',
  flags = 'flags:#e2d2b2',
  setts = 'setts:#b5b0a8',
  blocks = 'herringbone:#cfc4b6',
  granite = 'stone:#d6d5d1',
  gold = 'aggregate:#d7bf92',
  path = 'aggregate:#cdb68b',
  buff = 'stock:#f3ead6',
  coping = 'stone:#d5cdbb',
  soil = 'aggregate:#6b5846',
  yellow = 'marking:#d9b43c',
  black = 'metal:#26282a',
  steel = 'metal:#b4b9bb',
  rust = 'metal:#7a4a30',
  bronze = 'metal:#4a4238'
/** Levels above the ground, from the lowest sheet up. */
const paved = -0.014,
  street = -0.01,
  inlay = -0.008,
  painted = -0.004,
  kerb = 0.002

type P3 = [number, number, number]
type Ring = Vec2[]
const across = (from: (u: number, v: number) => Vec2) => yawOf(from(0, 0), from(1, 0))
const quad = (
  from: (u: number, v: number) => Vec2,
  u: number,
  U: number,
  v: number,
  V: number
): [Vec2, Vec2, Vec2, Vec2] => [from(u, v), from(U, v), from(U, V), from(u, V)]
/** Turn that points local +Z from a to b. */
const facing = (a: Vec2, b: Vec2) => Math.atan2(b[0] - a[0], b[1] - a[1])

/** A line moved to its right, with mitred corners. */
function offset(line: Ring, by: number | number[]): Ring {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      r = typeof by === 'number' ? by : by[i]
    const n = (u: Vec2, v: Vec2): Vec2 => [(u[1] - v[1]) / length(u, v), (v[0] - u[0]) / length(u, v)]
    const m = i ? n(a, p) : n(p, b),
      e = i < line.length - 1 ? n(p, b) : m,
      fit = r / (1 + m[0] * e[0] + m[1] * e[1])
    return [p[0] + (m[0] + e[0]) * fit, p[1] + (m[1] + e[1]) * fit]
  })
}
/** The ground between two lines with the same number of points, left one first. */
function between(k: Kit, l: Ring, r: Ring, y: number | [number, number], finish: string) {
  const [yl, yr] = typeof y === 'number' ? [y, y] : y
  terrain(k, () =>
    l.slice(1).forEach((_, i) => {
      const a: P3 = [l[i][0], yl, l[i][1]],
        b: P3 = [r[i][0], yr, r[i][1]],
        c: P3 = [r[i + 1][0], yr, r[i + 1][1]],
        d: P3 = [l[i + 1][0], yl, l[i + 1][1]]
      k.tri(a, b, c, finish)
      k.tri(a, c, d, finish)
    })
  )
}
const stripe = (k: Kit, line: Ring, r: number, width: number, y: number, finish: string) =>
  between(k, offset(line, r - width / 2), offset(line, r + width / 2), y, finish)

// The road from the kerbs of Brookgate to those of Station Road. The paved
// square to the north-east reaches 0.4 m into it, so the kerb steps in there.
const last = at.axis.length - 2
/** The sharp turn at the north-west corner of the square, in a curve of a few metres. */
const turn = [0, 0.25, 0.5, 0.75, 1].map((t): Vec2 => {
  const [a, b, c] = [at.road(178.4, 0), at.axis[last], at.road(184.6, 0)]
  return [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * b[j] + t * t * c[j]) as Vec2
})
const centre: Ring = [
  at.road(6.6, 0),
  ...at.axis.slice(1, last),
  ...turn,
  ...[213, 219.5, 225.5, 228.1].map((s) => at.road(s, 0)),
]
const even = Array(centre.length - 3)
// Both kerbs widen towards the corners of Station Road.
const edges = [
  [...even.fill(-2.5), -2.6, -2.85, -2.95],
  [...even.fill(2.5), 2, 2.2, 2.95],
]
/** The left kerb line for a negative distance, the right one otherwise, moved outwards. */
const wider = (by: number) =>
  offset(
    centre,
    edges[by < 0 ? 0 : 1].map((r) => r + by)
  )
const west = offset(centre, edges[0]),
  east = offset(centre, edges[1]),
  westBack = wider(-0.3),
  eastBack = wider(0.3)
// Corners of the buildings along both sides
const meade: Ring = [
    [1257.4, 1149],
    [1250, 1165.6],
    [1225.9, 1155],
    [1233.3, 1138.4],
  ],
  watson: Ring = [
    [1240.1, 1187.9],
    [1233.7, 1202.3],
    [1211.2, 1192.3],
    [1217.6, 1178],
  ],
  gilbert: Ring = [
    [1224.8, 1217.5],
    [1217.7, 1234.4],
    [1194.2, 1224.6],
    [1201.3, 1207.7],
  ],
  huxley: Ring = [
    [1210.5, 1256.1],
    [1203, 1273.4],
    [1177.9, 1262.3],
    [1185.8, 1245.5],
  ],
  mill: Ring = [
    [1254.9, 1186.3],
    [1268.1, 1193.2],
    [1283.1, 1164.8],
    [1269.9, 1157.8],
  ],
  crick: Ring = [
    [1213.6, 1275.5],
    [1251, 1189.4],
    [1264.3, 1195.4],
    [1227.6, 1281.6],
  ]
const onRoad = across((u, v) => at.road(60 + u, v)),
  onCourt = across(at.court),
  onLawn = across(at.lawn)

function* millPark(k: Kit) {
  // The road runs a little way under both kerbs, which fall to the slabs behind.
  // Beside the square the kerb stays level, because its paving is higher.
  between(k, wider(-0.1), wider(0.1), street, tar)
  between(k, westBack, west, [paved, kerb], granite)
  between(k, east.slice(0, -3), eastBack.slice(0, -3), [kerb, paved], granite)
  between(k, east.slice(-4), eastBack.slice(-4), kerb, granite)
  between(k, wider(0.1).slice(-4), wider(0.6).slice(-4), paved - 0.004, flags)
  // A bed below the seams at Station Road
  tiled(k, quad(at.road, 226, 233.2, -2.7, 2.7), -0.0212, tar)
  yield
  // A slot drain before the west kerb, and double yellow lines
  stripe(k, centre.slice(0, -4), -2.42, 0.08, painted, 'metal:#3c3e3e')
  const lines = [at.road(12, 0), ...centre.slice(1, -4), at.road(208, 0)]
  for (const r of [2.06, 2.24]) stripe(k, lines, r, 0.07, painted, yellow)
  for (const r of [-2.24, -2.06]) stripe(k, [at.road(106, 0), at.road(150, 0)], r, 0.07, painted, yellow)
  yield
  // Rubber speed hump before the court
  terrain(k, () => {
    for (let i = 0; i < 9; i++) {
      const o = -2 + i * 0.5
      tiled(
        k,
        quad(at.road, 113, 113.8, o - 0.25, o + 0.25),
        0.004,
        i % 2 ? 'matte:#c9a53a' : 'matte:#2c2d2e',
        onRoad
      )
    }
  })
  // Pavement before the pavilions, as far as the line of their fronts
  tiled(
    k,
    [
      ...westBack.slice(0, 6),
      ...meade.slice(0, 2),
      ...watson.slice(0, 2),
      ...gilbert.slice(0, 2),
      ...huxley.slice(0, 2),
      at.road(6.6, -4),
    ],
    paved,
    flags,
    onRoad
  )
  yield
  // South side of Huxley, up to the pavement of Brookgate
  tiled(k, [huxley[2], huxley[1], at.road(6.6, -4), [1201.02, 1274.9], [1180.8, 1267.57]], paved, flags, onRoad)
  // The slabs run on under the edge of the higher pavement of Brookgate, on both corners.
  const corner = at.along([1162.4, 1267], [1204.8, 1282.4])
  tiled(k, quad(corner, 39.6, 43, -4.7, -3), -0.016, flags, onRoad)
  for (const line of [
    [huxley[2], [1180.8, 1267.57], [1201.02, 1274.9], at.road(6.6, -4), at.road(6.6, -2.7)],
    [at.road(6.6, 2.7), at.road(6.6, 4.2), [1212.94, 1280.25], [1234.4, 1291.6]],
  ] as Ring[])
    stripe(k, line, 0, 0.7, paved - 0.004, flags)
  // East side, from Brookgate to the plaza north of the mill
  tiled(
    k,
    [...eastBack.slice(0, 5), crick[1], crick[0], [1212.94, 1280.25], at.road(6.6, 4.2)],
    paved,
    flags,
    onRoad
  )
  tiled(k, [[1212.94, 1280.25], crick[0], crick[3], [1234.4, 1291.6]], paved, flags, onRoad)
  yield
  tiled(k, [eastBack[4], mill[0], mill[1], at.place(46, 5), crick[2], crick[1]], paved, flags, onRoad)
  tiled(k, [mill[1], mill[2], at.place(1, 5), at.place(46, 5)], paved, flags, onRoad)
  yield
  tiled(
    k,
    [
      eastBack[4],
      at.road(142.2, 2.8),
      [1269.6, 1150],
      [1269.8, 1152.4],
      [1271.3, 1153.7],
      [1273.6, 1153.9],
      [1282.9, 1147.8],
      [1287, 1156.8],
      [1294.4, 1158.9],
      at.place(1, 5),
      mill[2],
      mill[3],
      mill[0],
    ],
    paved,
    flags,
    onRoad
  )
  tiled(k, quad(at.road, 108.5, 138, 2.8, 4.9), inlay, setts, onRoad)
  tiled(k, quad(at.road, 108.5, 138, 4.9, 5.05), painted, granite, onRoad)
  yield
  // Both sides of the road up to Station Road. The lane behind the offices joins on the west.
  const mouth: Ring = [
    [1254.5, 1120.4],
    [1254.5, 1124.8],
  ]
  tiled(
    k,
    [
      mouth[0],
      ...westBack.slice(last),
      [1264.4, 1070.7],
      [1237.7, 1064.7],
      [1236.9, 1070.2],
      [1251.8, 1073.8],
      [1250.8, 1078.1],
      [1256, 1079.3],
      [1246.5, 1118.6],
    ],
    paved,
    flags,
    onCourt
  )
  tiled(k, [...mouth, [1258.2, 1124.8], [1256.2, 1120.4]], -0.005, blocks)
  tiled(
    k,
    [
      ...eastBack.slice(6),
      [1273.6, 1073],
      [1270.5, 1075],
      [1269.1, 1079.6],
      [1271.1, 1080.3],
      [1262.9, 1117.4],
      [1261.5, 1119.3],
      [1268.6, 1131.4],
      [1271.4, 1139.1],
    ],
    paved,
    flags,
    onCourt
  )
  yield
}

function* courts(k: Kit) {
  // Plaza between Meade and the flats
  tiled(
    k,
    [
      [1232.4, 1122.9],
      [1227, 1128.5],
      [1226.9, 1140.6],
      [1223, 1144.4],
      [1216.8, 1142.8],
      [1213.3, 1150.9],
      [1211.5, 1152.8],
      meade[2],
      meade[3],
      meade[0],
      ...westBack.slice(5, 9),
      [1257.9, 1124.8],
      [1254.5, 1124.8],
      [1254.5, 1129.2],
      [1235.3, 1121.3],
    ],
    paved,
    flags,
    onCourt
  )
  yield
  // Court of Meade and Watson, with the terrace round the crane base
  tiled(
    k,
    [
      meade[2],
      meade[1],
      watson[0],
      watson[3],
      watson[2],
      [1208.2, 1190.9],
      [1208.3, 1186.2],
      [1214.6, 1172.5],
      [1206.1, 1169.5],
      [1205, 1166.9],
      [1211, 1160.5],
      [1211.5, 1152.8],
    ],
    paved,
    flags,
    onCourt
  )
  yield
  const field = (from: typeof at.court, u: number, U: number, v: number, V: number) => {
    tiled(k, quad(from, u, U, v, V), inlay, gold)
    for (const [a, b] of [
      [v - 0.15, v],
      [V, V + 0.15],
    ])
      tiled(k, quad(from, u - 0.15, U + 0.15, a, b), painted, granite)
    for (const [a, b] of [
      [u - 0.15, u],
      [U, U + 0.15],
    ])
      tiled(k, quad(from, a, b, v, V), painted, granite)
  }
  field(at.court, 10.3, 24.3, 6, 18)
  yield
  tiled(
    k,
    [watson[2], watson[1], gilbert[0], gilbert[3], at.gravel(0.7, 11.7), at.gravel(0.7, -1)],
    paved,
    flags,
    onCourt
  )
  tiled(k, [[1208.2, 1190.9], at.gravel(0.7, -1), watson[2]], paved, flags, onCourt)
  field(at.gravel, 5.5, 29.5, 1.9, 11)
  for (const u of [13.5, 21.5]) tiled(k, quad(at.gravel, u - 0.2, u + 0.2, 1.9, 11), painted, granite)
  // Beside the path past the ends of both gardens, where narrow gaps would show the lawn
  tiled(
    k,
    [
      [1208.3, 1190.2],
      [1208.6, 1191.6],
      [1202.4, 1204.6],
      [1200.7, 1208.2],
      [1200.3, 1206.6],
    ],
    -0.03,
    flags
  )
  stripe(k, [at.lawn(0.6, -2.2), at.lawn(0.6, 1)], 0, 0.5, -0.03, flags)
  stripe(k, [at.lawn(29.2, 11.5), huxley[0]], 0, 0.8, -0.03, flags)
  yield
  // Two paths and the lawn between Gilbert and Huxley, crossed by thin pale strips
  tiled(k, quad(at.lawn, 0.8, 28.3, -2.2, 1), paved, flags, onLawn)
  tiled(
    k,
    [
      at.lawn(0.8, 11.55),
      at.lawn(29, 11.55),
      at.lawn(29.6, 16.6),
      at.lawn(17.4, 16.6),
      at.lawn(17.4, 14.3),
      at.lawn(0.8, 14.3),
    ],
    paved,
    flags,
    onLawn
  )
  for (const [a, b] of [
    [at.lawn(3, 1), at.lawn(21, 11.55)],
    [at.lawn(9, 11.55), at.lawn(26, 1)],
  ])
    stripe(k, [a, b], 0, 0.3, a[0] < 1194 ? -0.02 : -0.016, granite)
  yield
  // Round the beds beside the flats, and the corner where the paths meet the lane
  tiled(
    k,
    [
      [1185.1, 1139.1],
      [1211.5, 1145.3],
      [1210.6, 1146.6],
      [1187.6, 1141.3],
      [1186.9, 1144],
      [1187.4, 1146],
      [1183.4, 1145],
      [1184.3, 1139],
    ],
    paved,
    flags,
    onCourt
  )
  tiled(
    k,
    [
      [1175.9, 1180.5],
      [1179.4, 1182.2],
      [1182, 1189.8],
      [1180.7, 1193],
      [1176, 1196.5],
      [1172.7, 1199.6],
      [1174.7, 1186.6],
    ],
    paved,
    flags
  )
  yield
}

const planting = {
  bright: ['#7b4157', '#b9743c', '#6d8a4a', '#8a4a3f', '#7d9450'],
  green: ['#5d7f45', '#6d8a4a', '#4f7440', '#7c8f55'],
  grey: ['#8b9a78', '#6f8a5c', '#9a9a6e', '#5d7f45'],
}
/** Shrubs and grasses in even rows that the seed moves about. */
function* bed(k: Kit, [name, ring, wall, kind, size]: (typeof at.beds)[number]) {
  const [a, b, c, d] = ring
  if (wall) {
    gardenWall(k, [...ring, a], wall, buff, coping, 0.26)
    yield
  }
  tiled(k, ring, wall ? wall - 0.06 : 0.01, soil)
  const wide = 1.3 * size,
    n = Math.max(1, Math.round(length(a, b) / (0.92 * wide))),
    m = Math.max(1, Math.round(length(b, c) / (0.92 * wide)))
  for (let i = 0; i < n * m; i++) {
    const seed = i * 1.7 + name.length,
      row = Math.floor(i / n),
      jog = (q: number) => (Math.abs(Math.sin(seed * q)) - 0.5) * 0.4,
      u = ((i % n) + 0.5 + jog(12.9) + (m > 1 ? (row % 2) * 0.4 - 0.2 : 0)) / n,
      v = (row + 0.5 + (m > 1 ? jog(7.3) : 0)) / m
    const mix = (j: 0 | 1) => (1 - v) * (a[j] + (b[j] - a[j]) * u) + v * (d[j] + (c[j] - d[j]) * u)
    const [x, z] = [mix(0), mix(1)],
      tall = size * (0.72 + 0.4 * Math.abs(Math.sin(seed * 3.1))),
      tints = planting[kind],
      tint = tints[Math.floor(Math.abs(Math.sin(seed * 5.7)) * tints.length)]
    rigid(k, k.ground(x, z) + (wall ? wall - 0.09 : 0), () => {
      if (kind === 'grey' && i % 3 === 0)
        for (const o of [-0.25, 0.25])
          clump(k, [x + o * wide, 0, z + o], 0.8 * size, 0.7 * size, o > 0 ? '#a9a77a' : '#8fa06c', {
            seed: seed + o,
            cards: 12,
          })
      else leafyShrub(k, [x, 0, z], wide, tall, foliage(tint), { seed, sides: 7, size: 0.4 + 0.15 * size })
    })
    if (i % 6 === 5) yield
  }
}

function* plants(k: Kit) {
  for (const b of at.beds) yield* bed(k, b)
  for (const [name, line, depth, height] of at.hedges) {
    hedge(k, line, height, depth, name === 'gravel' ? '#6b7f42' : '#50763c')
    yield
  }
  // A tall ceanothus stands over the south bed of the lane.
  const [x, z] = [1180.2, 1172.4]
  rigid(k, k.ground(x, z) + 0.2, () =>
    leafyShrub(k, [x, 0, z], 4, 3.3, foliage('#7f8fb4'), { seed: 2, sides: 9, size: 0.62, cards: 190 })
  )
  yield
  // Low edging against the west walls of Gilbert and Huxley, where the path runs close
  for (const [a, b] of [
    [gilbert[3], gilbert[2]],
    [huxley[3], huxley[2]],
  ]) {
    const line = at.along(b, a),
      d = length(a, b)
    tiled(k, quad(line, 0.2, d - 0.2, -0.5, 0), 0.008, soil)
    for (let u = 0.5; u < d - 0.3; u += 0.62) {
      const [px, pz] = line(u, -0.25)
      rigid(k, k.ground(px, pz) - 0.02, () =>
        clump(
          k,
          [px, 0, pz],
          0.45 + 0.2 * Math.abs(Math.sin(u * 5)),
          0.5,
          u % 1.9 < 0.7 ? '#a9a77a' : '#7f9a5c',
          {
            seed: u,
            cards: 9,
          }
        )
      )
    }
    yield
  }
  // Clipped cones in a low hedge along the east side of the mill
  for (const [from, to] of at.millBeds) {
    tiled(k, quad(at.mill, from, to, 0, 1.2), 0.008, soil)
    hedge(k, [at.mill(from, 0.65), at.mill(to, 0.65)], 0.75, 0.8, '#577b41')
    terrain(k, () => {
      for (const t of [0.06, 0.5, 0.94]) {
        const [cx, cz] = at.mill(from + (to - from) * t, 0.65)
        k.cyl(cx, 0.93, cz, 0.05, 0.5, 1.86, 'foliage:#46693a', 12)
      }
    })
    yield
  }
}

/** Black column with a curved arm and a flat round head, reaching along local +Z. */
function lamp(k: Kit) {
  k.cyl(0, 0.6, 0, 0.085, 0.095, 1.4, black, 10)
  k.cyl(0, 3.8, 0, 0.05, 0.065, 5.2, black, 8)
  const arm: Vec2[] = [
    [6.4, 0],
    [6.76, 0.14],
    [6.92, 0.5],
    [6.95, 1.1],
  ]
  arm.slice(1).forEach(([y, z], i) => k.rod(0, arm[i][0], arm[i][1], 0, y, z, 0.034, black, 6))
  k.cyl(0, 6.96, 1.4, 0.26, 0.4, 0.1, black, 16)
  k.cyl(0, 6.895, 1.4, 0.33, 0.33, 0.03, '#e4e2d3', 16)
}
/** Robed figure in dark bronze on a brick plinth. Folds run down the robe. */
function figure(k: Kit) {
  k.box(0, 0.24, 0, 1, 0.6, 1, buff)
  k.box(0, 0.6, 0, 1.08, 0.12, 1.08, coping)
  k.box(0, 0.7, 0, 0.72, 0.08, 0.72, bronze)
  k.cyl(0, 1.2, 0, 0.21, 0.33, 0.95, bronze, 14)
  for (let i = 0; i < 11; i++) {
    const a = (i * 2 * Math.PI) / 11 + 0.2
    k.rod(
      0.33 * Math.cos(a),
      0.74,
      0.33 * Math.sin(a),
      0.17 * Math.cos(a + 0.12),
      1.72,
      0.16 * Math.sin(a + 0.12),
      0.045,
      bronze,
      5
    )
  }
  k.cyl(0, 1.86, 0, 0.25, 0.2, 0.42, bronze, 12)
  k.cyl(0, 2.12, 0, 0.11, 0.25, 0.14, bronze, 12)
  // A mantle falls from the left shoulder across the front.
  for (const x of [-0.16, -0.08, 0]) k.rod(x, 2.08, 0.1, x + 0.2, 1.25, 0.22, 0.05, bronze, 5)
  // Left arm down at the side, right arm bent across the body
  k.rod(-0.26, 2.04, 0, -0.33, 1.7, 0.03, 0.065, bronze, 7)
  k.rod(-0.33, 1.7, 0.03, -0.28, 1.36, 0.14, 0.055, bronze, 7)
  k.rod(0.26, 2.04, 0, 0.34, 1.72, 0.08, 0.065, bronze, 7)
  k.rod(0.34, 1.72, 0.08, 0.1, 1.68, 0.27, 0.052, bronze, 7)
  k.cyl(0, 2.24, 0, 0.065, 0.075, 0.14, bronze, 9)
  k.ball(0, 2.43, 0.01, 0.115, 0.145, 0.125, bronze)
  k.ball(0, 2.45, -0.05, 0.135, 0.15, 0.13, bronze)
}
/** Iron base of a railway crane: a tapering column on a wide foot. */
function craneBase(k: Kit) {
  const iron = 'metal:#242628'
  k.cyl(0, 0.05, 0, 0.5, 0.56, 0.12, iron, 20)
  k.cyl(0, 0.2, 0, 0.29, 0.44, 0.2, iron, 20)
  k.cyl(0, 0.95, 0, 0.2, 0.29, 1.34, iron, 20)
  k.cyl(0, 1.6, 0, 0.26, 0.26, 0.1, iron, 20)
  k.cyl(0, 1.71, 0, 0.12, 0.2, 0.14, iron, 16)
}
/** Glazed shelter, open along local +Z. */
function shelter(k: Kit) {
  const navy = 'metal:#27375c',
    frame = 'metal:#3a4046'
  k.box(0, 2.42, 0.05, 4.2, 0.12, 1.6, navy)
  k.box(0, 2.34, 0.05, 4, 0.04, 1.4, '#d9dbd6')
  for (const x of [-1.95, -0.65, 0.65, 1.95]) k.box(x, 1.17, -0.6, 0.07, 2.34, 0.07, frame)
  for (const x of [-1.95, 1.95]) k.box(x, 1.17, 0.6, 0.07, 2.34, 0.07, frame)
  for (const x of [-1.3, 0, 1.3]) k.box(x, 1.25, -0.6, 1.22, 1.9, 0.02, 'plateGlass:#c9d6d6')
  k.box(-1.95, 1.25, 0, 0.02, 1.9, 1.12, 'plateGlass:#c9d6d6')
  k.box(1.95, 1.3, 0, 0.09, 1.8, 1.1, frame)
  for (const s of [-1, 1]) k.box(1.95 + s * 0.05, 1.3, 0, 0.01, 1.66, 0.96, '#d8dad3')
  k.box(-0.4, 0.5, -0.4, 2.4, 0.05, 0.3, steel)
  for (const x of [-1.4, 0.6]) k.box(x, 0.24, -0.4, 0.06, 0.48, 0.24, frame)
}
/** Ground plan of a planter: 4 m by 2 m. */
const oval = Array.from({ length: 18 }, (_, i): Vec2 => {
  const a = (i * Math.PI) / 9
  return [2 * Math.cos(a), Math.sin(a)]
})
function planter(k: Kit, seed: number) {
  const high = 0.6
  oval.forEach(([x, z], i) => {
    const [X, Z] = oval[(i + 1) % oval.length],
      inner = (p: number, q: number): P3 => [p * 0.975, high, q * 0.95]
    k.tri([X, -0.08, Z], [x, -0.08, z], [x, high, z], rust)
    k.tri([X, -0.08, Z], [x, high, z], [X, high, Z], rust)
    k.tri([X, high, Z], [x, high, z], inner(x, z), rust)
    k.tri([X, high, Z], inner(x, z), inner(X, Z), rust)
    k.tri([X * 0.975, high - 0.07, Z * 0.95], [x * 0.975, high - 0.07, z * 0.95], [0, high - 0.03, 0], soil)
  })
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed,
      r = 0.25 + (i % 4) * 0.17,
      p: P3 = [1.75 * r * 1.15 * Math.cos(a), high - 0.08, 0.8 * r * 1.15 * Math.sin(a)]
    if (i % 3) clump(k, p, 0.75 + 0.05 * i, 0.75, i % 2 ? '#b5ad78' : '#8fa06c', { seed: a, cards: 14 })
    else leafyShrub(k, p, 0.95, 0.8, foliage(planting.bright[i % 5]), { seed: a, size: 0.36, cards: 26 })
  }
}

function* furniture(k: Kit) {
  terrain(k, () => {
    for (const [x, z] of at.bollards) {
      k.cyl(x, 0.46, z, 0.057, 0.057, 1.02, steel, 10)
      k.cyl(x, 0.98, z, 0.05, 0.058, 0.02, '#d5d8d8', 10)
    }
    for (const [p, to] of at.lamps) k.at(p[0], 0, p[1], facing(p, to), () => lamp(k))
  })
  yield
  terrain(k, () => {
    k.at(at.statue[0], 0, at.statue[1], facing(at.court(0, 0), at.court(1, 0)), () => figure(k))
    const [x, z] = at.crane
    k.at(x, 0, z, 0, () => craneBase(k))
    // Information board on the wall of the bed beside it
    k.at(1210.4, 0, 1168.85, facing([1210.4, 1168.85], [x, z]), () => {
      k.box(0, 0.66, 0, 0.06, 0.4, 0.06, black)
      k.box(0, 0.92, 0, 0.62, 0.44, 0.03, '#e4e1d6')
      k.box(0, 0.92, -0.02, 0.68, 0.5, 0.03, black)
    })
  })
  yield
  // Grey gravel in a pale border round the crane base
  const plot = at.along(at.crane, at.court(0, 0))
  tiled(k, quad(plot, -1.5, 1.5, -1.5, 1.5), inlay, granite, onCourt)
  tiled(k, quad(plot, -1.3, 1.3, -1.3, 1.3), painted, 'aggregate:#a7a49d')
  yield
  // Timber seats on blocks of stone, then the bins and cycle stands
  terrain(k, () => {
    for (const [p, to] of at.benches)
      k.at(p[0], 0, p[1], facing(p, to), () => {
        for (const x of [-0.62, 0.62]) k.box(x, 0.17, 0, 0.42, 0.4, 0.46, coping)
        for (const z of [-0.18, 0, 0.18]) k.box(0, 0.41, z, 1.9, 0.08, 0.16, 'matte:#9a7650')
      })
    for (const [x, z] of at.bins) {
      k.cyl(x, 0.45, z, 0.25, 0.23, 0.94, black, 14)
      k.cyl(x, 0.95, z, 0.2, 0.27, 0.07, black, 14)
    }
    for (const [i, [x, z]] of at.stands.entries())
      k.at(x, 0, z, i < 4 ? onRoad : 0.45, () => {
        for (const s of [-1, 1]) k.rod(0, -0.1, s * 0.36, 0, 0.78, s * 0.36, 0.024, steel, 6)
        k.rod(0, 0.78, -0.372, 0, 0.78, 0.372, 0.024, steel, 6)
      })
  })
  yield
  // Grilles in the paving, with guards round the first six trees
  const old: Vec2[] = [
    [1251.6, 1109.7],
    [1253.7, 1100.8],
    [1255.7, 1091.7],
    [1257.8, 1083.4],
    [1249.3, 1118],
    [1216.6, 1160.9],
    [1265.6, 1156.3],
    [1262.6, 1163],
    [1257.3, 1175.6],
  ]
  for (const [i, [x, z]] of [...old, ...at.grilles].entries())
    terrain(k, () =>
      k.at(x, 0, z, onCourt, () => {
        k.cyl(0, 0, 0, 0.65, 0.65, 0.016, '#3d3a36', 18)
        if (i > 5) return
        for (let j = 0; j < 8; j++) {
          const [c, s] = [Math.cos((j * Math.PI) / 4) * 0.34, Math.sin((j * Math.PI) / 4) * 0.34]
          k.rod(c, 0, s, c, 1.6, s, 0.012, black, 4)
        }
        for (const y of [0.5, 1.58])
          for (let j = 0; j < 8; j++) {
            const e = (n: number): Vec2 => [
              Math.cos((n * Math.PI) / 4) * 0.34,
              Math.sin((n * Math.PI) / 4) * 0.34,
            ]
            const [[a, b], [c, d]] = [e(j), e(j + 1)]
            k.rod(a, y, b, c, y, d, 0.012, black, 4)
          }
      })
    )
  yield
  for (const [i, [p, to]] of at.ovals.entries()) {
    rigid(k, k.ground(...p), () => k.at(p[0], 0, p[1], yawOf(p, to), () => planter(k, i * 1.3)))
    yield
  }
  for (const [, line] of at.rails) {
    gardenWall(k, line, 0.5, buff, coping, 0.26)
    along(k, line, 1.6, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.79, 0, 0.04, 0.5, 0.04, black)
      k.box(0, 1.05, 0, size + 0.02, 0.04, 0.05, black)
      k.box(0, 0.8, 0, size + 0.02, 0.025, 0.025, black)
    })
    yield
  }
}

/** Bus bay, shelters and the back of the raised pavement beside the mill. */
function* stationPlace(k: Kit) {
  const line = (r: number): Ring => [1, 12, 23, 34, 43].map((s) => at.place(s, r))
  between(k, line(4.4), line(5.02), [0.062, paved], flags)
  // Over the standard road, in the half next to the mill
  tiled(k, quad(at.place, 4, 42, 0.35, 2.7), -0.003, 'asphalt:#a5695c')
  terrain(k, () => {
    for (let s = 4; s < 41.5; s += 1.5) tiled(k, quad(at.place, s, s + 0.9, 0.3, 0.42), 0.003, yellow)
    for (const s of [4, 42])
      for (const r of [0.35, 1.2, 2.05]) tiled(k, quad(at.place, s - 0.06, s + 0.06, r, r + 0.5), 0.003, yellow)
  })
  yield
  terrain(k, () => {
    for (const s of at.shelters) {
      const [x, z] = at.place(s, 6.95)
      k.at(x, 0, z, facing(at.place(0, 1), at.place(0, 0)), () => shelter(k))
    }
  })
  yield
}

/** Finish of the paths in the park. The others cross paving that is already laid. */
const paths: Record<string, { finish: string; from?: number; half?: [number, number]; steps?: true }> = {
  w369300233: { finish: path, from: 3, half: [-1, 0.65] },
  w1518353953: { finish: path },
  w1518353960: { finish: path },
  w1518353961: { finish: path },
  w1518353962: { finish: path, from: 1 },
  w1518353963: { finish: path },
  w627449714: { finish: flags },
  w1518353965: { finish: flags },
  w1017417093: { finish: flags },
  w1518353954: { finish: granite, half: [-1.5, 1.5], steps: true },
  w1518353959: { finish: granite, half: [-1.5, 1.5], steps: true },
  w1518353968: { finish: granite, half: [-1.5, 1.5], steps: true },
  w627449716: { finish: granite, half: [-1.5, 1.5], steps: true },
}

const ribbon: Place['ribbon'] = (k, f, i, { point, d }) => {
  const look = paths[f.id]
  if (!look || i < (look.from ?? 0)) return
  if (f.id === 'w1017417093' && i > 1) return
  // The lane has its own kerb and surface.
  const start = f.id === 'w627449714' && !i ? 0.52 : 0,
    end = f.id === 'w1518353965' ? 0.56 : 1
  const [l, r] = look.half ?? [-1, 1]
  // These steps end inside the paving of the square to the west.
  const y = f.id === 'w1518353968' ? kerb + 0.005 : look.steps || look.finish === flags ? inlay : street
  const strip = (from: number, to: number, a: number, b: number, h: number, finish: string) => {
    const p = point(a, from, h),
      q = point(b, to, h)
    k.tri(p, point(a, to, h), q, finish)
    k.tri(p, q, point(b, from, h), finish)
  }
  strip(l, r, start, end, y, look.finish)
  if (look.steps)
    for (let s = 0.2; s < d; s += 0.38) strip(l, r, s / d, (s + 0.055) / d, y + 0.004, 'stone:#77736b')
  else if (look.finish === path)
    for (const o of [l - 0.04, r]) strip(o, o + 0.04, 0, 1, y - 0.006, 'metal:#5d5a55')
}

const place: Place = {
  *paint(k) {
    yield* millPark(k)
    yield* courts(k)
    yield* stationPlace(k)
    yield* furniture(k)
    yield* plants(k)
  },
  ribbon,
  homes: {
    w260097238: (k, site) =>
      pavilion(k, site, {
        wall: 21.7,
        top: 21.7,
        open: true,
        shop: true,
        south: [0.6, 14.6, 7.2, 'meade'],
        phase: 0,
      }),
    w260097237: (k, site) =>
      pavilion(k, site, {
        wall: 15.6,
        top: 17.8,
        north: [0.6, 14.6, 10.4, 'watson'],
        south: [0.6, 8.4],
        phase: 1,
      }),
    w260097239: (k, site) => pavilion(k, site, { wall: 15.9, top: 18.1, north: [0.6, 11.4, 6.6], phase: 2 }),
    w260095384: (k, site) =>
      pavilion(k, site, { wall: 16.2, top: 17.9, north: [0.6, 11.4, 6.6], inset: true, phase: 3 }),
  },
}
export default place
