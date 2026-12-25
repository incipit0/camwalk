import { terrainHeight } from '@camwalk/shared'
import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { absolute, rigid, terrain, type Kit } from '../kit'
import { length } from '../streetPlan'
import { parkedCar } from './parking'
import { roadSection } from './roadSection'
import {
  benches,
  bridge,
  bridgeRails,
  cameraMast,
  collegeCars,
  fence,
  fingerposts,
  gardenWall,
  gatePiers,
  gateWall,
  gateYaw,
  goals,
  hedges,
  lamps,
  lattice,
  litterBins,
  norfolkDoors,
  norfolkFront,
  orchardLamp,
  pathLights,
  pergola,
  pergolaBays,
  picnicTables,
  stairLine,
  tennisTable,
  terraceRail,
  treeSeat,
  turned,
  welcomeSign,
} from './stEdmundsPlan'

// The 135 m tile that holds every college building.
export const collegeTile = 'block:-5,-8'

// Ways of the w5n8 batch. The drawn ones are complete surfaces or fitted
// structures below. The chapel model supplies its own curved steps.
const drives = new Set(['w136023189', 'w147318832', 'w147320227', 'w60375434'])
const steps = ['w147318845', 'w147318869', 'w147318872', 'w147318885', 'w147318924']
const doorPaths = ['w147318892', 'w147318898']
const courts = { terrace: 'w147318902', court: 'w147318931', garden: 'w147318953' }
const drawn = new Set([
  ...steps,
  ...doorPaths,
  ...Object.values(courts),
  'w147318854',
  'w147318878',
  'w147318900',
  'w147318917',
])
const paths = new Set([
  'w147318830',
  'w147318839',
  'w147318850',
  'w147318857',
  'w147318867',
  'w147318889',
  'w147318912',
  'w147318922',
  'w147318939',
  'w147318943',
  'w147318951',
  'w147318957',
  'w147318965',
  'w147318976',
  'w147320225',
])
export const collegeWays = new Set([...drives, ...drawn, ...paths])

const path = 'asphalt:#c1bcb1'
const drive = 'asphalt:#b9b5ac'
const kerb = 'stone:#c9c0ac'
const buff = 'flags:#f0cd92'
const gravel = 'aggregate:#d8c094'
const brick = '#cf9474'
const timber = '#6d6051'
const darkWood = '#5b3d2f'
const steel = 'metal:#a5a9a8'
const charcoal = 'metal:#43474a'
const black = 'metal:#2b2d2e'
const soil = 'aggregate:#86704f'

const ways = new Map(region.roads.filter((f) => collegeWays.has(f.id)).map((f) => [f.id, f]))
const line = (id: string) => ways.get(id)!.points

/** The mapped span of a college drive or path. Edges sit below every crossing surface. */
export function collegeSpan(
  k: Kit,
  f: Feature,
  { point, half }: Pick<ReturnType<typeof roadSection>, 'point' | 'half'>
) {
  if (drawn.has(f.id)) return
  const wide = drives.has(f.id)
  function band(left: number, right: number, y: number, finish: string) {
    const a = point(0, left, y),
      b = point(0, right, y),
      c = point(1, right, y),
      d = point(1, left, y)
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
  const edge = wide ? 0.13 : 0.07
  band(-half - edge, half + edge, -0.033, kerb)
  band(-half, half, wide ? -0.016 : -0.021, wide ? drive : path)
}

function pave(k: Kit, ring: Vec2[], y: number, finish: string, holes: Vec2[][] = [], yaw?: number) {
  const outline = ring.map((p) => new Vector2(...p)),
    inner = holes.map((h) => h.map((p) => new Vector2(...p)))
  // Triangulation reverses a ring in place to suit its winding.
  const points = ShapeUtils.isClockWise(outline) ? outline.reverse() : outline
  for (const h of inner) if (!ShapeUtils.isClockWise(h)) h.reverse()
  const all = [...points, ...inner.flat()]
  const c = Math.cos(yaw ?? 0),
    s = Math.sin(yaw ?? 0)
  const uv = ({ x, y: z }: Vector2): Vec2 => [x * c - z * s, -x * s - z * c]
  for (const [a, b, d] of ShapeUtils.triangulateShape(points, inner)) {
    const face = [all[a], all[d], all[b]].map(({ x, y: z }): [number, number, number] => [x, y, z])
    if (yaw === undefined) k.tri(face[0], face[1], face[2], finish)
    else k.tri(face[0], face[1], face[2], finish, [uv(all[a]), uv(all[d]), uv(all[b])])
  }
}

function strip(k: Kit, a: Vec2, b: Vec2, w: number, y: number, finish: string) {
  const d = length(a, b)
  if (d < 0.01) return
  const u = ((b[1] - a[1]) / d) * (w / 2),
    v = ((a[0] - b[0]) / d) * (w / 2)
  k.convexGround(
    [
      [a[0] + u, a[1] + v],
      [a[0] - u, a[1] - v],
      [b[0] - u, b[1] - v],
      [b[0] + u, b[1] + v],
    ],
    y,
    finish
  )
}

// A flight follows the surveyed grade. Its treads break the smooth walking
// plane by half a riser at most, with stone nosings over brick.
function flight(k: Kit, a: Vec2, b: Vec2, w: number) {
  const from = terrainHeight(...a),
    rise = terrainHeight(...b) - from
  const n = Math.max(2, Math.round(Math.abs(rise) / 0.09)),
    d = length(a, b),
    run = d / n
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  absolute(k, () => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        y = from + rise * t + 0.012
      k.at(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t, yaw, () => {
        k.box(0, -0.2, 0, run, 0.34, w, 'brick:' + brick)
        k.box(0, -0.015, 0, run + 0.004, 0.03, w + 0.04, 'stone:#cdc3ae')
        k.box(((rise < 0 ? 1 : -1) * (run - 0.05)) / 2, -0.012, 0, 0.05, 0.034, w + 0.042, 'stone:#9d9584')
      })
    }
  })
}

// Car park south of the Norfolk Building. The north edge leaves the front
// planting bed. The two cycle shelter faces and mapped lawn set the rest.
const island: Vec2[] = [
  [-565.2, -962.9],
  [-559.6, -958.9],
  [-550.7, -956],
  [-549.1, -957],
  [-549.4, -960.1],
  [-565.3, -965.7],
]
const carPark: Vec2[] = [
  [-577.6, -983.2],
  [-545.4, -972.6],
  [-542, -973],
  [-542.6, -966.6],
  [-543.5, -961],
  [-543.1, -957],
  [-541.4, -952.6],
  [-543.2, -949.7],
  [-551, -952.4],
  [-568.4, -957.6],
  [-572, -971.7],
  [-573, -974.9],
  [-575.1, -976.7],
  [-579.9, -978.7],
]
const overflow: Vec2[] = [
  [-599.2, -1055.7],
  [-615.7, -1061.4],
  [-618.6, -1066.2],
  [-599.7, -1059.8],
]
// The asphalt walk turns west of the chapel. Buff gravel fills the open
// court between Richard Laws and Brian Heap, and the strip at the wall.
const walk: Vec2[] = [
  [-619.1, -995.5],
  [-617.4, -991.3],
  [-614.6, -986.3],
  [-612.3, -984.6],
  [-609.1, -988.6],
  [-612, -992.2],
  [-613.6, -995.8],
  [-613.4, -999.5],
  [-620.2, -1001.9],
]
const court: Vec2[] = [
  [-620.2, -1001.9],
  [-617.7, -1009.4],
  [-638.7, -1016.8],
  [-642.6, -1005.5],
  [-635.2, -1002.7],
  [-634.8, -1003.7],
  [-633.2, -1003.2],
  [-631.6, -1004.3],
  [-629.1, -1003.5],
  [-628.7, -1001.6],
  [-626.7, -1001],
  [-626.9, -1000.3],
  [-622.9, -998.9],
  [-623.5, -997.1],
  [-619.1, -995.5],
]
const wallStrip: Vec2[] = [
  [-610.9, -993.6],
  [-612.7, -995.9],
  [-612.5, -999.8],
  [-609.8, -1008.8],
  [-606.4, -1007.6],
]
// Straight gravel walk to the orchard, visible in the college photographs
// and on the 2026 map but absent from OpenStreetMap. Its line is estimated.
const orchardWalk: [Vec2, Vec2] = [
  [-640.6, -1011.2],
  [-694, -1029.5],
]
const sunken: Vec2[] = [
  [-631.6, -959.4],
  [-630.6, -958.8],
  [-628.6, -963.2],
  [-624.6, -973.4],
  [-630.4, -976],
  [-632.2, -975.2],
  [-637, -961],
]
const sunkenNorth: Vec2[] = [
  [-629, -979.6],
  [-624.2, -977.6],
  [-621, -984.8],
  [-622, -987.6],
  [-624.6, -988.6],
  [-627.4, -987.7],
  [-629.6, -981.7],
]

function surfaces(k: Kit) {
  const ring = (id: string) => line(id).slice(0, -1)
  const yaw = 0.33
  pave(k, carPark, -0.024, drive, [island])
  pave(k, overflow, -0.024, drive)
  pave(k, walk, -0.024, path)
  pave(k, court, -0.027, gravel)
  pave(k, wallStrip, -0.036, gravel)
  pave(k, ring(courts.terrace), -0.019, buff, [], yaw)
  pave(k, ring(courts.garden), -0.02, 'flags:#cdbd9f', [], yaw)
  strip(k, ...orchardWalk, 1.7, -0.031, gravel)
  pave(k, island, -0.03, soil)
  for (const bed of [sunken, sunkenNorth]) pave(k, bed, -0.031, soil)
  // Raised kerb around the planted island.
  island.forEach((a, i) => {
    const b = island[(i + 1) % island.length]
    const d = length(a, b)
    k.at((a[0] + b[0]) / 2, 0.045, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, 0, 0, d + 0.1, 0.15, 0.13, 'stone:#aaa394')
    )
  })
  for (const [ring, w] of [
    [walk, 0.09],
    [court, 0.12],
  ] as const)
    ring.slice(1).forEach((b, i) => strip(k, ring[i], b, w, -0.0345, kerb))
}

const frontDoors: [Vec2, Vec2][] = [
  [
    [-586.22, -1039.33],
    [-590.4, -1038.4],
  ],
  [
    [-587.32, -1034.73],
    [-591.15, -1036.02],
  ],
  [
    [-588.32, -1030.13],
    [-591.98, -1031.36],
  ],
  [
    [-589.42, -1025.53],
    [-592.83, -1026.68],
  ],
  [
    [-590.62, -1020.93],
    [-593.72, -1021.98],
  ],
  [
    [-591.73, -1016.23],
    [-594.55, -1017.18],
  ],
  [
    [-597.08, -1043.73],
    [-596.2, -1040.6],
  ],
  [
    [-591.84, -1042],
    [-590.95, -1038.8],
  ],
]
// The Norfolk doors have a short paved approach. A flat flagged passage
// runs between the Luzio and Geoffrey Cook ends.
function approaches(k: Kit) {
  for (const id of doorPaths) {
    // The mapped steps begin on the centreline of the drive. Pave its verge only.
    const [a, b] = line(id)
    const t = roadSection(ways.get('w136023189')!, 0).half / length(a, b)
    strip(k, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], b, 1.9, -0.014, 'flags:#d9ccb0')
  }
  // Level approach from the drive to the lodge porch, below the drive's edge.
  strip(k, [-538.28, -980.14], [-536.65, -979.58], 3.3, -0.034, 'flags:#d3cab8')
  // Spurs from the lawn paths to the six front doors of the Maisonettes and
  // the two store doors of the Flats, as drawn on the college map.
  for (const [door, foot] of frontDoors) strip(k, foot, door, 1.25, -0.0225, path)
  const [a, b] = line('w147318900')
  strip(k, a, b, 1.9, -0.022, buff)
  for (const t of [0.14, 0.18, 0.22, 0.82, 0.86, 0.9])
    k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, -0.008, 0, 0.055, 0.02, 1.9, 'stone:#9d9584')
    )
  for (const id of steps) {
    const p = line(id)
    flight(k, p[0], p[1], 1.55)
    if (p[2]) strip(k, p[1], p[2], 1.55, -0.02, 'flags:#cdbd9f')
  }
}

function lampPosts(k: Kit) {
  for (const [x, z] of lamps)
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.42, 0, 0.082, 0.092, 0.9, steel, 10)
      k.cyl(0, 2.08, 0, 0.044, 0.058, 2.5, steel, 8)
      k.cyl(0, 3.42, 0, 0.105, 0.07, 0.2, steel, 10)
      k.cyl(0, 3.65, 0, 0.092, 0.092, 0.27, 'light:#e9e2cc', 10)
      k.cyl(0, 3.82, 0, 0.12, 0.3, 0.1, steel, 14)
      k.cyl(0, 3.9, 0, 0.03, 0.1, 0.08, steel, 8)
    })
  k.at(orchardLamp[0], 0, orchardLamp[1], 0, () => {
    const green = 'metal:#3f5148'
    k.cyl(0, 0.5, 0, 0.075, 0.09, 1.05, green, 8)
    k.cyl(0, 2.2, 0, 0.042, 0.052, 2.5, green, 8)
    k.cyl(0, 3.5, 0, 0.07, 0.05, 0.2, 'light:#e9e2cc', 8)
    k.cyl(0, 3.64, 0, 0.13, 0.25, 0.11, green, 12)
  })
  for (const [x, z] of pathLights)
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.36, 0, 0.088, 0.088, 0.76, charcoal, 10)
      k.cyl(0, 0.84, 0, 0.066, 0.066, 0.2, 'light:#dcd8c8', 10)
      for (const y of [0.78, 0.84, 0.9]) k.cyl(0, y, 0, 0.092, 0.092, 0.022, charcoal, 10)
      k.cyl(0, 0.97, 0, 0.05, 0.092, 0.06, charcoal, 10)
    })
  k.at(cameraMast[0], 0, cameraMast[1], 0, () => {
    k.cyl(0, 0.55, 0, 0.1, 0.105, 1.2, steel, 10)
    k.cyl(0, 3.45, 0, 0.055, 0.07, 4.7, steel, 8)
    k.rod(0, 5.78, 0, -0.42, 5.92, 0.1, 0.035, steel, 6)
    k.cyl(-0.42, 5.78, 0.1, 0.08, 0.1, 0.18, '#e4e3dc', 10)
    k.ball(-0.42, 5.67, 0.1, 0.09, 0.09, 0.09, black)
  })
  for (const [x, z] of litterBins)
    k.at(x, 0, z, 0.2, () => {
      k.cyl(0, 0.42, 0, 0.27, 0.24, 0.86, black, 14)
      k.cyl(0, 0.93, 0, 0.2, 0.28, 0.16, black, 14)
      k.box(0, 0.73, 0.255, 0.3, 0.13, 0.03, '#151617')
    })
}

function signs(k: Kit) {
  const blue = '#2f86c4',
    plate = '#3e3b3c',
    white = '#f4f3ee',
    style = { font: 'Arial, sans-serif', weight: 500, border: false, height: 0.7 }
  for (const [[x, z], yaw, text] of fingerposts)
    k.at(x, 0, z, yaw, () => {
      k.box(0, 1.24, 0, 0.13, 2.52, 0.075, blue)
      const h = 0.13 * text.length + 0.09
      k.box(0.47, 2.18 - h / 2, 0, 0.82, h, 0.04, plate)
      text.forEach((label, i) => {
        for (const side of [-1, 1])
          k.sign(
            0.47,
            2.18 - 0.11 - i * 0.13,
            side * 0.022,
            0.78,
            0.115,
            label,
            plate,
            white,
            side < 0 ? Math.PI : 0,
            style
          )
      })
    })
  // October 2019 view through the gate. Reception is to the right, with the
  // chapel, accommodation and parking straight ahead.
  k.at(welcomeSign.centre[0], 0, welcomeSign.centre[1], welcomeSign.yaw, () => {
    const board = '#2367b0'
    k.box(0, 0.78, 0, 1.02, 1.62, 0.13, plate)
    k.box(0, 1.83, 0, 1.02, 0.52, 0.13, board)
    k.sign(0.13, 1.92, 0.067, 0.66, 0.15, "St Edmund's", board, '#ffffff', 0, { ...style, height: 0.85 })
    k.sign(0, 1.77, 0.067, 0.42, 0.15, 'College', board, '#ffffff', 0, { ...style, height: 0.85 })
    arms(k, -0.36, 1.85, 0.07, 0.2)
    const rows: [string, number, number][] = [
      ['Reception  →', 0.05, 0.66],
      ['↑  Chapel', -0.12, 0.44],
      ['↑  Accommodation', 0.03, 0.74],
      ['↑  Parking', -0.11, 0.46],
    ]
    rows.forEach(([text, x, w], i) =>
      k.sign(x, 1.42 - i * 0.14 - (i ? 0.06 : 0), 0.067, w, 0.11, text, plate, white, 0, style)
    )
  })
}

// Quartered shield, simplified from the painted arms on the gate piers.
function arms(k: Kit, x: number, y: number, z: number, w: number) {
  const red = '#a3323a',
    gold = '#cfa53f',
    navy = '#2c3a5c',
    q = w / 4
  const point = (a: number, b: number): [number, number, number] => [x + a * w, y + b * w, z]
  k.box(x, y + 0.13 * w, z - 0.012, w * 1.08, w * 0.9, 0.02, '#d8d2c1')
  k.tri(point(-0.54, -0.32), point(0, -0.76), point(0.54, -0.32), '#d8d2c1')
  k.box(x - q, y + 0.32 * w, z, w / 2, w * 0.46, 0.012, red)
  k.box(x + q, y + 0.32 * w, z, w / 2, w * 0.46, 0.012, '#8f2b34')
  k.box(x - q, y - 0.1 * w, z, w / 2, w * 0.4, 0.012, navy)
  k.box(x + q, y - 0.1 * w, z, w / 2, w * 0.4, 0.012, red)
  k.tri(point(-0.5, -0.3), point(0, -0.7), point(0, -0.3), navy)
  k.tri(point(0, -0.3), point(0, -0.7), point(0.5, -0.3), red)
  k.box(x - q, y + 0.32 * w, z + 0.004, w * 0.09, w * 0.42, 0.012, '#dedbd2')
  k.box(x - q, y + 0.32 * w, z + 0.004, w * 0.42, w * 0.09, 0.012, '#dedbd2')
  for (const v of [0.2, 0.32, 0.44]) k.box(x + q, y + v * w, z + 0.004, w * 0.3, w * 0.05, 0.012, gold)
  k.box(x + q, y - 0.1 * w, z + 0.004, w * 0.2, w * 0.24, 0.012, gold)
  for (const [a, b] of [
    [-0.4, -0.02],
    [-0.2, -0.02],
    [-0.3, -0.12],
    [-0.1, -0.12],
    [-0.4, -0.22],
    [-0.2, -0.22],
  ])
    k.box(x + a * w, y + b * w, z + 0.004, w * 0.1, w * 0.1, 0.012, gold)
}

// Square battered stone with flat faces, from y to y + h.
function battered(k: Kit, foot: number, top: number, y: number, h: number, finish: string) {
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      const a: [number, number, number] = [-foot, y, foot],
        b: [number, number, number] = [foot, y, foot],
        c: [number, number, number] = [top, y + h, top],
        d: [number, number, number] = [-top, y + h, top]
      k.tri(a, b, c, finish)
      k.tri(a, c, d, finish)
    })
}

function entrance(k: Kit) {
  for (const [x, z] of gatePiers)
    rigid(k, terrainHeight(x, z), () =>
      k.at(x, 0, z, gateYaw, () => {
        const stone = 'stone:#d9d4c8'
        battered(k, 0.56, 0.5, -0.25, 1.35, stone)
        k.box(0, 1.11, 0, 1.06, 0.07, 1.06, 'stone:#c4beb0')
        battered(k, 0.49, 0.42, 1.14, 1.2, stone)
        k.box(0, 2.35, 0, 0.88, 0.06, 0.88, 'stone:#c4beb0')
        arms(k, 0, 1.76, 0.49, 0.5)
        k.sign(0, 0.98, 0.535, 0.98, 0.15, 'SAINT·EDMUNDS', '#27324a', '#cda955', 0, { weight: 600 })
        k.sign(0, 0.82, 0.54, 0.62, 0.14, 'COLLEGE', '#27324a', '#cda955', 0, { weight: 600 })
      })
    )
  // Drain across the threshold.
  const [a, b] = gatePiers
  strip(k, a, b, 0.16, 0.004, 'grate:#6b6861')
}

const shades = ['#55733a', '#66823f', '#4c6a3b', '#718b4c', '#5e7a49']
function clippedHedge(k: Kit, a: Vec2, b: Vec2, depth: number, height: number, seed: number) {
  const r = rng(seed)
  const d = length(a, b),
    n = Math.ceil(d / 1.7),
    yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      h = height * (0.96 + r(0.07)),
      w = depth * (0.95 + r(0.1))
    k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yaw, () => {
      k.box(0, h / 2 - 0.05, 0, d / n + 0.03, h, w, 'grass:' + shades[Math.floor(r(3))])
    })
  }
}

// Upright grasses, lavender and red-hot pokers. A few splayed blades, with
// a separate flower head on every second stem.
function tuft(k: Kit, x: number, z: number, h: number, tint: string, flower?: string, n = 9) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + x * 3,
      lean = i ? 0.16 + (i % 4) * 0.12 : 0,
      size = h * (0.72 + ((i * 5) % 4) * 0.1)
    const u = Math.cos(a) * lean * h,
      v = Math.sin(a) * lean * h
    k.rod(x + u * 0.2, -0.05, z + v * 0.2, x + u, size, z + v, 0.007 + h * 0.008, tint, 3)
    if (flower && i % 2 === 0) {
      const w = h < 0.5 ? 0.05 : 0.036
      k.box(x + u, size, z + v, w, h < 0.5 ? 0.045 : h * 0.24, w, flower, 0, a)
    }
  }
}

function inside([x, z]: Vec2, ring: Vec2[]) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [u, v] = ring[j]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) hit = !hit
  }
  return hit
}
function scatter(ring: Vec2[], n: number, seed: number, plant: (x: number, z: number, i: number) => void) {
  const r = rng(seed)
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1])
  const x0 = Math.min(...xs),
    z0 = Math.min(...zs)
  const w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0
  for (let i = 0, tries = 0; i < n && tries < n * 9; tries++) {
    const p: Vec2 = [x0 + r(w), z0 + r(h)]
    if (inside(p, ring)) plant(...p, i++)
  }
}

function planting(k: Kit) {
  hedges.forEach(([a, b, depth, height], i) => clippedHedge(k, a, b, depth, height, 91 + i))
  const lavender = '#8d7ba6',
    poker = '#d8683a',
    straw = '#c3b27c'
  for (const [bed, n, seed] of [
    [sunken, 40, 17],
    [sunkenNorth, 34, 29],
  ] as const)
    scatter(bed, n, seed, (x, z, i) => {
      if (i % 3 === 0)
        k.ball(x + 0.4, 0.04, z, 0.52, 0.2, 0.46, 'grass:' + ['#93a350', '#7f9850', '#a3a765'][(i % 9) / 3])
      if (i % 4 === 0) tuft(k, x, z, 0.5, '#7f9a50')
      else if (i % 4 === 1) tuft(k, x, z, 0.62, '#98a582', lavender)
      else if (i % 4 === 2) tuft(k, x, z, 0.95, straw)
      else tuft(k, x, z, 0.72, '#7c9550', i % 8 === 3 ? poker : undefined)
    })
  // Boulders and railway sleepers hold the planted bank below the path.
  const rock = rng(41)
  for (const [x, z] of [
    [-625.6, -972.2],
    [-627.6, -967.3],
    [-622.6, -985.2],
    [-624.1, -986.6],
    [-630.6, -963.6],
  ])
    k.ball(x, 0.12, z, 0.36 + rock(0.16), 0.24, 0.3 + rock(0.1), '#857f73')
  for (const [a, b] of [
    [
      [-629.2, -960.4],
      [-624.9, -971.9],
    ],
    [
      [-623.4, -978.6],
      [-621.3, -984],
    ],
  ] as [Vec2, Vec2][])
    k.at((a[0] + b[0]) / 2, 0.05, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, -0.02, 0, length(a, b), 0.2, 0.14, timber)
    )
  // Low cover on the entrance island, then the bed along the south front.
  scatter(island, 34, 53, (x, z, i) => {
    k.ball(x, 0.02, z, 0.5, 0.17 + (i % 3) * 0.04, 0.44, 'grass:' + ['#93a350', '#7f9850', '#6a8348'][i % 3])
    if (i % 3 === 0) tuft(k, x, z, 0.6, '#87a052')
  })
  const [first, second] = norfolkDoors
  for (const [from, to] of [
    [1.2, first - 1.3],
    [first + 1.3, second - 1.3],
    [second + 1.3, 50],
  ]) {
    strip(k, norfolkFront(from, 0.75), norfolkFront(to, 0.75), 1.3, -0.029, soil)
    for (let u = from + 0.6, i = 0; u < to; u += 1.3, i++)
      tuft(
        k,
        ...norfolkFront(u, 0.75 + (i % 3) * 0.2),
        0.42 + (i % 4) * 0.09,
        shades[i % 5],
        i % 5 === 2 ? '#c9798d' : undefined
      )
  }
  // Clipped yew by the laundry door.
  k.cyl(-599.1, 0.85, -1042.3, 0.16, 0.56, 1.8, 'grass:#7f8a3c', 9)
  // Daffodil and rough grass margins of the orchard path.
  const [p, q] = orchardWalk
  for (let s = 5; s < length(p, q); s += 1.15)
    for (const side of [-1, 1]) {
      const t = s / length(p, q)
      tuft(
        k,
        p[0] + (q[0] - p[0]) * t + side * 0.45,
        p[1] + (q[1] - p[1]) * t - side * 1.32,
        0.36,
        '#86a354',
        '#f0ead0',
        5
      )
    }
}

// Posts carry separate wires, so gaps stay open to the planting behind.
function rail(
  k: Kit,
  [a, b]: [Vec2, Vec2],
  opts: { bay: number; h: number; foot?: number; wood?: boolean; wires: number }
) {
  const d = length(a, b),
    n = Math.max(1, Math.round(d / opts.bay))
  const foot = opts.foot ?? 0
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i / n)
    k.at(x, 0, z, yaw, () => {
      if (opts.wood) k.box(0, foot + opts.h / 2 - 0.08, 0, 0.1, opts.h + 0.12, 0.09, timber)
      else k.box(0, foot + opts.h / 2, 0, 0.05, opts.h, 0.05, steel)
    })
    if (i === n) break
    const [u, v] = at((i + 0.5) / n)
    k.at(u, 0, v, yaw, () => {
      if (opts.wood) k.box(0, foot + opts.h + 0.02, 0, d / n + 0.02, 0.055, 0.15, timber)
      else k.box(0, foot + opts.h, 0, d / n + 0.02, 0.045, 0.06, steel)
      for (let j = 0; j < opts.wires; j++)
        k.box(0, foot + ((j + 1) * opts.h) / (opts.wires + 1), 0, d / n, 0.011, 0.011, steel)
    })
  }
}

function sunkenGarden(k: Kit) {
  gardenWall.slice(1).forEach((b, i) => {
    const a = gardenWall[i],
      d = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      for (const [y, tint] of [
        [-0.11, '#c9bd9d'],
        [0.05, '#d5c9a9'],
        [0.21, '#c4b897'],
      ] as const)
        k.box(0, y, 0, d + 0.16, 0.155, 0.24, 'stone:' + tint)
      k.box(0, 0.315, 0, d + 0.2, 0.06, 0.3, 'stone:#ddd2b6')
    })
    rail(k, [a, b], { bay: 1.6, h: 0.86, foot: 0.34, wires: 4 })
  })
  rail(k, terraceRail, { bay: 1.5, h: 1.08, wires: 6 })
  // Weathered boards across the bridge, just above the walking plane.
  const { from, to, half } = bridge
  const d = length(from, to),
    n = Math.ceil(d / 0.155),
    yaw = Math.atan2(from[1] - to[1], to[0] - from[0])
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    k.at(from[0] + (to[0] - from[0]) * t, 0, from[1] + (to[1] - from[1]) * t, yaw, () =>
      k.box(0, -0.012, 0, d / n - 0.014, 0.05, half * 2, i % 3 ? '#74685a' : '#695d50')
    )
  }
  for (const pair of bridgeRails) {
    const [a, b] = pair
    k.at((a[0] + b[0]) / 2, -0.07, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, 0, 0, length(a, b), 0.24, 0.08, timber)
    )
    rail(k, pair, { bay: 1.35, h: 1.06, wood: true, wires: 6 })
  }
}

function picnic(k: Kit, tint = darkWood) {
  for (const v of [-0.27, -0.09, 0.09, 0.27]) k.box(0, 0.74, v, 1.8, 0.04, 0.165, tint)
  for (const s of [-1, 1]) {
    k.box(0, 0.45, s * 0.63, 1.8, 0.04, 0.25, tint)
    k.box(s * 0.62, 0.68, 0, 0.07, 0.09, 0.72, tint)
    k.box(s * 0.62, 0.39, 0, 0.07, 0.09, 1.46, tint)
    for (const v of [-1, 1]) k.box(s * 0.62, 0.36, v * 0.42, 0.07, 0.84, 0.09, tint, v * 0.36)
  }
}
function bench(k: Kit) {
  for (const v of [-0.17, 0, 0.17]) k.box(0, 0.44, v, 1.6, 0.035, 0.145, darkWood)
  for (const y of [0.62, 0.75, 0.88]) k.box(0, y, -0.25 - (y - 0.62) * 0.2, 1.6, 0.09, 0.03, darkWood)
  for (const s of [-1, 1]) {
    k.box(s * 0.75, 0.46, -0.25, 0.07, 0.94, 0.07, darkWood)
    k.box(s * 0.75, 0.31, 0.22, 0.07, 0.64, 0.07, darkWood)
    k.box(s * 0.75, 0.64, -0.02, 0.07, 0.04, 0.54, darkWood)
  }
}

function furniture(k: Kit) {
  for (const [[x, z], yaw] of picnicTables) k.at(x, 0, z, yaw, () => picnic(k))
  for (const [[x, z], yaw] of benches) k.at(x, 0, z, yaw, () => bench(k))
  k.at(treeSeat[0], 0, treeSeat[1], 0, () => {
    const oak = '#a98a62'
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, (i * Math.PI) / 4, () => {
        for (const [r, w] of [
          [0.58, 0.44],
          [0.7, 0.54],
          [0.82, 0.64],
        ])
          k.box(0, 0.45, r, w, 0.035, 0.1, oak)
        for (const u of [-0.14, 0, 0.14]) k.box(u, 0.69, 0.5, 0.07, 0.44, 0.03, oak, -0.12)
        k.box(0, 0.92, 0.47, 0.4, 0.05, 0.05, oak)
        k.box(0.32, 0.22, 0.78, 0.06, 0.45, 0.06, oak)
      })
  })
  k.at(tennisTable.centre[0], 0, tennisTable.centre[1], tennisTable.yaw, () => {
    const cast = 'stone:#a9ada6'
    k.box(0, 0.05, 0, 1.9, 0.14, 0.8, cast)
    k.box(0, 0.4, 0, 0.5, 0.62, 0.42, cast)
    k.box(0, 0.73, 0, 2.74, 0.06, 1.53, 'stone:#7f9089')
    for (const v of [-0.755, 0, 0.755]) k.box(0, 0.7615, v, 2.74, 0.004, 0.02, '#eeeee6')
    k.box(0, 0.84, 0, 0.03, 0.155, 1.6, 'metal:#d6d8d5')
  })
  for (const [[x, z], yaw] of goals)
    k.at(x, 0, z, yaw, () => {
      const white = '#eceae2'
      for (const s of [-1, 1]) {
        k.rod(s * 1.8, 0, 0, s * 1.8, 1.8, 0, 0.04, white, 6)
        k.rod(s * 1.8, 1.8, 0, s * 1.8, 0.03, -1.1, 0.025, white, 5)
      }
      k.rod(-1.8, 1.8, 0, 1.8, 1.8, 0, 0.04, white, 6)
      k.rod(-1.8, 0.04, -1.1, 1.8, 0.04, -1.1, 0.025, white, 5)
    })
  const wall = length(...gateWall),
    turn = Math.atan2(gateWall[0][1] - gateWall[1][1], gateWall[1][0] - gateWall[0][0])
  k.at((gateWall[0][0] + gateWall[1][0]) / 2, 0, (gateWall[0][1] + gateWall[1][1]) / 2, turn, () => {
    k.box(0, 0.58, 0, wall, 1.4, 0.22, 'brick:#f4ebe6')
    k.box(0, 1.31, 0, wall + 0.04, 0.07, 0.27, 'brick:#d8c9c0')
    k.box(-wall / 2, 0.68, 0, 0.36, 1.6, 0.34, 'brick:#f4ebe6')
  })
  // Close boards behind the cycle shelters.
  const [a, b] = fence
  const d = length(a, b),
    n = Math.round(d / 1.83),
    yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  for (let i = 0; i <= n; i++) {
    const x = (t: number) => a[0] + (b[0] - a[0]) * t,
      z = (t: number) => a[1] + (b[1] - a[1]) * t
    k.at(x(i / n), 0, z(i / n), yaw, () => k.box(0, 0.88, 0, 0.1, 1.86, 0.1, '#7d6a53'))
    if (i < n)
      k.at(x((i + 0.5) / n), 0, z((i + 0.5) / n), yaw, () => {
        k.box(0, 0.92, 0, d / n, 1.6, 0.03, i % 2 ? '#8b765c' : '#927d62')
        k.box(0, 0.06, 0, d / n, 0.15, 0.04, 'stone:#a8a294')
        k.box(0, 1.76, 0, d / n, 0.05, 0.07, '#7d6a53')
      })
  }
}

// Wisteria over a square timber pergola, with tables beneath it.
function millennium(k: Kit) {
  const [a, b, , d] = pergola
  const w = length(a, d),
    h = length(a, b)
  const yaw = Math.atan2(a[1] - d[1], d[0] - a[0])
  const centre: Vec2 = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2]
  const oak = '#6f5a43'
  k.at(centre[0], 0, centre[1], yaw, () => {
    for (let i = 0; i <= pergolaBays; i++)
      for (let j = 0; j <= pergolaBays; j++) {
        const edge = i % pergolaBays === 0 || j % pergolaBays === 0
        // Leave the corner by the two steps open.
        if (i === 0 && j === 0) continue
        if (!edge && !(i === 2 && j === 2)) continue
        const x = (i / pergolaBays - 0.5) * w,
          z = (j / pergolaBays - 0.5) * h
        k.box(x, 1.2, z, 0.14, 2.5, 0.14, oak)
      }
    for (const s of [-1, 0, 1]) k.box(0, 2.42, (s * h) / 2, w + 0.5, 0.19, 0.08, oak)
    for (let i = 0; i <= 8; i++) k.box((i / 8 - 0.5) * w, 2.56, 0, 0.07, 0.14, h + 0.7, oak)
    // A dense mat over the beams, with loose growth around its rim.
    const r = rng(83)
    const leaf = ['#8fae55', '#9db85c', '#a9b95f', '#c2b75c', '#86a552']
    const tint = () => 'grass:' + leaf[Math.floor(r(5))]
    k.box(0, 2.76, 0, w + 0.3, 0.26, h + 0.3, 'grass:#8fae55')
    for (let i = 0; i < 40; i++) {
      const t = (i / 10) % 1,
        side = Math.floor(i / 10)
      const along = (t - 0.45 + r(0.05)) * (w + 0.4),
        out = w / 2 + 0.05 + r(0.2)
      const [x, z] = side < 2 ? [along, side ? out : -out] : [side === 2 ? out : -out, along]
      k.ball(x, 2.66 + r(0.2), z, 0.52 + r(0.2), 0.2 + r(0.1), 0.52 + r(0.2), tint())
    }
    for (let i = 0; i < 26; i++)
      k.ball(
        (r(1) - 0.5) * w,
        2.86 + r(0.08),
        (r(1) - 0.5) * h,
        0.8 + r(0.4),
        0.13 + r(0.1),
        0.75 + r(0.4),
        tint()
      )
  })
  for (const [p, q] of lattice) {
    const bay = length(p, q),
      turn = Math.atan2(p[1] - q[1], q[0] - p[0])
    k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, turn, () => {
      for (const y of [0.09, 1.04]) k.box(0, y, 0, bay, 0.06, 0.05, '#8a6845')
      // Diagonal laths clipped to the panel in two directions.
      const span = 0.9,
        pitch = 0.29
      for (let u = -bay / 2 - span + pitch; u < bay / 2; u += pitch) {
        const lo = Math.max(u, -bay / 2),
          hi = Math.min(u + span, bay / 2)
        if (hi - lo < 0.08) continue
        for (const side of [-1, 1]) {
          const x = (lo + hi) / 2,
            y = 0.115 + x - u
          k.box(
            side * x,
            y,
            side * 0.009,
            (hi - lo) * Math.SQRT2,
            0.034,
            0.012,
            '#9a7650',
            0,
            0,
            (side * Math.PI) / 4
          )
        }
      }
    })
  }
}

// An outside stair on the east wall reaches the studio flats above the
// laundry. Tread sizes and landing are estimated from its mapped run.
function flatsStair(k: Kit) {
  const [a, b] = stairLine
  const d = length(a, b),
    foot = terrainHeight(...a),
    top = 14.58 + 2.72 - foot,
    n = 15,
    run = (d - 1.05) / n
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  absolute(k, () =>
    k.at(a[0], foot, a[1], yaw, () => {
      for (let i = 0; i < n; i++) {
        const y = ((i + 1) * top) / (n + 1)
        k.box(run * (i + 0.5), y - 0.025, 0, run + 0.03, 0.05, 0.96, 'stone:#b5b0a4')
      }
      for (const s of [-1, 1]) {
        k.rod(0.04, 0.02, s * 0.5, d - 1.05, top - 0.06, s * 0.5, 0.06, charcoal, 4)
        if (s < 0) continue
        k.rod(0.04, 1.05, 0.5, d - 1.05, top + 0.97, 0.5, 0.025, black, 6)
        for (let i = 0; i <= n; i += 1.5) {
          const y = (i * (top - 0.08)) / n
          k.rod(run * i + 0.04, y, 0.5, run * i + 0.04, y + 1.04, 0.5, 0.014, black, 5)
        }
      }
      k.box(d - 0.52, top - 0.07, -0.2, 1.06, 0.14, 1.44, 'stone:#b5b0a4')
      for (const u of [d - 0.98, d - 0.06]) k.box(u, top / 2 - 0.08, 0.42, 0.09, top - 0.1, 0.09, charcoal)
      k.box(d - 0.52, top + 0.98, 0.5, 1.06, 0.04, 0.04, black)
      k.box(d - 0.02, top + 0.98, -0.1, 0.04, 0.04, 1.2, black)
      for (let u = 0; u < 7; u++) k.box(d - 1.02 + u * 0.165, top + 0.48, 0.5, 0.02, 0.98, 0.02, black)
      for (let v = 0; v < 6; v++) k.box(d - 0.02, top + 0.48, 0.35 - v * 0.18, 0.02, 0.98, 0.02, black)
    })
  )
}
function parkingBays(k: Kit) {
  // White bay marks along the island, then one-way arrows on the drive.
  const along: Vec2 = [0.943, 0.332]
  const first: Vec2 = [-565.4, -966.3]
  for (let i = 0; i <= 6; i++) {
    const a: Vec2 = [first[0] + along[0] * i * 2.5, first[1] + along[1] * i * 2.5]
    strip(k, a, [a[0] + 0.332 * 4.6, a[1] - 0.943 * 4.6], 0.085, -0.012, 'marking:#d9d7ce')
  }
  for (const [x, z, yaw] of [
    [-549.9, -954.1, 2.79],
    [-566.2, -961.2, 2.2],
  ])
    k.at(x, 0, z, yaw, () => {
      k.box(-0.35, -0.01, 0, 1.5, 0.004, 0.13, 'marking:#dedbd1')
      k.tri([0.35, -0.006, -0.34], [0.35, -0.006, 0.34], [1.1, -0.006, 0], 'marking:#dedbd1')
    })
  for (const car of collegeCars) parkedCar(k, car)
}

const layers = [
  surfaces,
  approaches,
  lampPosts,
  signs,
  entrance,
  planting,
  sunkenGarden,
  furniture,
  millennium,
  flatsStair,
  parkingBays,
]
/** Paint the grounds one layer at a time so the tile can stream between frames. */
export function* collegeGrounds(k: Kit) {
  for (const paint of layers) {
    terrain(k, () => paint(k))
    yield
  }
}
