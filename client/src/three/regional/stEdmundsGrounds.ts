import { terrainHeight } from '@camwalk/shared'
import * as T from 'three'
import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import { absolute, paintedSheet, rigid, terrain, type Kit } from '../kit'
import { length, nearest } from '../streetPlan'
import { parkedCar } from './parking'
import { roadSection } from './roadSection'
import {
  benches,
  bollards,
  bridge,
  bridgeRails,
  cameraMast,
  cherry,
  collegeCars,
  collegeTrees,
  entryPost,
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
  orchardWalk,
  pathLights,
  pergola,
  pergolaBays,
  pergolaCentre,
  picnicTables,
  stairLine,
  storeHedge,
  tennisTable,
  terraceRail,
  terraceSeat,
  treeSeat,
  turned,
  welcomeSign,
  yew,
} from './stEdmundsPlan'

// The 135 m tile that holds every college building.
export const collegeTile = 'block:-5,-8'

// Ways of the w5n8 batch. The drawn ones are complete surfaces or fitted
// structures below. The chapel model supplies its own curved steps, and the
// Norfolk wing its outside stair (w147318924).
const drives = new Set(['w136023189', 'w147318832', 'w147320227', 'w60375434'])
const steps = ['w147318845', 'w147318869', 'w147318872', 'w147318885']
const courts = { terrace: 'w147318902', court: 'w147318931', garden: 'w147318953' }
const drawn = new Set([
  ...steps,
  ...Object.values(courts),
  'w147318924',
  // Doors A and B open straight onto the forecourt.
  'w147318892',
  'w147318898',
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
const buff = 'stone:#f4e6cb'
const gravel = 'aggregate:#d8c094'
const brick = '#cf9474'
const timber = '#6d6051'
const teak = '#8a5a3a'
const concrete = 'plaster:#a9a9a3'
// Solids below knee height keep a plain tint. The scanned finishes darken
// every box and ball near the ground.
const paleStone = ['#a89f8c', '#9c9380']
const darkWood = '#5b3d2f'
const steel = 'metal:#a5a9a8'
const charcoal = 'metal:#43474a'
const black = 'metal:#2b2d2e'
const soil = 'aggregate:#86704f'
// Dark low growth beneath close shrubs.
const cover = 'grass:#7a9048'

const ways = new Map(region.roads.filter((f) => collegeWays.has(f.id)).map((f) => [f.id, f]))
const line = (id: string) => ways.get(id)!.points
const outline = (id: string) => region.buildings.find((f) => f.id === id)!.points
const along = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// Turn of the college grid, in the sense of Kit.at.
const collegeYaw = -0.33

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

// A yaw lays a coursed finish square to the grid.
function pave(k: Kit, ring: Vec2[], y: number, finish: string, holes: Vec2[][] = [], yaw?: number) {
  const edge = ring.map((p) => new T.Vector2(...p)),
    inner = holes.map((h) => h.map((p) => new T.Vector2(...p)))
  // Triangulation reverses a ring in place to suit its winding.
  const points = T.ShapeUtils.isClockWise(edge) ? edge.reverse() : edge
  for (const h of inner) if (!T.ShapeUtils.isClockWise(h)) h.reverse()
  const all = [...points, ...inner.flat()]
  const c = Math.cos(yaw ?? 0),
    s = Math.sin(yaw ?? 0)
  const uv = ({ x, y: z }: T.Vector2): Vec2 => [x * c - z * s, -x * s - z * c]
  for (const [a, b, d] of T.ShapeUtils.triangulateShape(points, inner)) {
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

/** Joints of large square slabs, laid to the college grid and clipped to a ring. */
function joints(k: Kit, ring: Vec2[], pitch: number, y: number, finish: string) {
  const c = Math.cos(collegeYaw),
    s = Math.sin(collegeYaw)
  const grid = ring.map(([x, z]): Vec2 => [x * c - z * s, x * s + z * c])
  for (const [axis, other] of [
    [0, 1],
    [1, 0],
  ]) {
    const end = Math.max(...grid.map((p) => p[axis]))
    for (let at = Math.min(...grid.map((p) => p[axis])) + pitch / 2; at < end; at += pitch) {
      const cuts = grid
        .flatMap((a, i) => {
          const b = grid[(i + 1) % grid.length]
          return a[axis] > at === b[axis] > at
            ? []
            : a[other] + ((b[other] - a[other]) * (at - a[axis])) / (b[axis] - a[axis])
        })
        .sort((a, b) => a - b)
      for (let i = 1; i < cuts.length; i += 2) {
        const [p, q] = [cuts[i - 1], cuts[i]].map((t) =>
          axis ? turned([0, 0], collegeYaw, t, at) : turned([0, 0], collegeYaw, at, t)
        )
        strip(k, p, q, 0.016, y, finish)
      }
    }
  }
}

/** A line moved sideways, to the right of its travel on the map. Corners keep their mitre. */
function beside(line: Vec2[], out: number, closed = false) {
  const n = line.length
  const side = (a: Vec2, b: Vec2): Vec2 => {
    const d = length(a, b)
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  return line.map((p, i): Vec2 => {
    const from = i || closed ? side(line[(i + n - 1) % n], p) : side(p, line[1]),
      to = i < n - 1 || closed ? side(p, line[(i + 1) % n]) : from
    const m = out / (1 + from[0] * to[0] + from[1] * to[1])
    return [p[0] + (from[0] + to[0]) * m, p[1] + (from[1] + to[1]) * m]
  })
}
/** Cut every corner of a ring once, for a curve drawn from a few points. */
const rounded = (ring: Vec2[]) =>
  ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length]
    return [along(a, b, 0.25), along(a, b, 0.75)]
  })

/** Flush edging along a line. It shows only outside the higher surface. */
function edging(k: Kit, points: Vec2[], w: number, y = -0.0345) {
  points.slice(1).forEach((b, i) => strip(k, points[i], b, w, y, kerb))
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

// Car park south of the Norfolk Building. The north edge meets the front
// planting bed. The two cycle shelter faces and mapped lawn set the rest.
// The island keeps 2 m clear of the centre of the one-way drive.
const island: Vec2[] = [
  [-564.94, -963.21],
  [-559.25, -959.83],
  [-550.52, -956.48],
  [-549.6, -956.55],
  [-548.95, -957.1],
  [-548.65, -957.95],
  [-548.8, -958.95],
  [-549.35, -959.75],
  [-550.1, -960.35],
  [-565.3, -965.7],
]
const carPark: Vec2[] = [
  norfolkFront(25, 1.6),
  norfolkFront(56.6, 1.6),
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
  [-581.2, -978.4],
]
// In the photographs tarmac runs from the chapel steps up to the ramp, both
// front doors and the planted bed between them. It ends below the curved wall
// of the chapel bed, which returns to the range beside Door A.
const forecourt: Vec2[] = [
  [-602.9, -985.2],
  [-603.6, -985.9],
  [-602, -987.5],
  [-595.54, -988.8],
  [-595.44, -990.34],
  [-594.33, -990.34],
  [-593.63, -990.36],
  [-593.05, -990.53],
  [-592.59, -990.8],
  ...norfolkDoors.flatMap((u, i): Vec2[] => [
    ...(i ? [norfolkFront(u - 1.3, 1.6)] : []),
    norfolkFront(u - 1.3, 0.1),
    norfolkFront(u + 1.3, 0.1),
    norfolkFront(u + 1.3, 1.6),
  ]),
  [-574.6, -981.4],
  [-579.8, -982],
  [-595.7, -987.5],
]
// The 2026 map draws the overflow as one yard from the service road back to
// the cycle shelters. Its outline is estimated between the surveyed trunks.
const overflow: Vec2[] = [
  [-600, -1055.5],
  [-602.3, -1054.2],
  [-603.2, -1054],
  [-608.2, -1055.7],
  [-609.3, -1052.8],
  [-624.5, -1058.3],
  [-621.5, -1067.2],
  [-600.8, -1060.2],
  [-593.4, -1055.4],
  [-594.4, -1054],
]
// Cycle shelters stand on dark hard ground. A wedge joins the north pair.
const shelterFloors: [Vec2[], string][] = [
  [outline('w147318805'), drive],
  [outline('w147318793'), 'asphalt:#a89f90'],
  [outline('w147318800'), 'asphalt:#a89f90'],
  [
    [
      [-611.6, -1044.8],
      [-612.1, -1046.4],
      [-610.4, -1051.1],
      [-609.3, -1051.6],
    ],
    'asphalt:#a89f90',
  ],
]
// The asphalt walk turns west of the chapel, out of the square end of the
// drive. Buff gravel fills the open court between Richard Laws and Brian
// Heap, and the strip at the wall.
const walk: Vec2[] = [
  [-619.1, -995.5],
  [-617.4, -991.3],
  [-614.6, -986.3],
  [-611.63, -984.5],
  [-610, -985.9],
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
// Kerbed crescent of red blocks inside the gate, estimated from two photographs.
const bay = rounded([
  [-522.9, -948.7],
  [-523.6, -948],
  [-524.8, -948],
  [-528, -949.1],
  [-534, -950.9],
  [-536.6, -951.9],
  [-537.4, -952.8],
  [-536.6, -953.9],
  [-534.5, -954.2],
  [-528, -952.6],
  [-523.8, -951.1],
  [-522.8, -950],
])
// Grey shrubs stand beyond its kerb at both ends in the photograph of April
// 2008. The gate pier hides the side towards the lawn, planted here as well.
const bayBeds = [bay.slice(12, 16), bay.slice(20, 24)].map((edge) =>
  rounded(rounded([...beside(edge, -0.05), ...beside(edge, -1.1).reverse()]))
)
const luzioWalk: Vec2[] = [
  [-655.6, -959.1],
  [-657.05, -959.65],
  [-660.1, -951.5],
  [-660.25, -950.5],
  [-659.95, -949.75],
  [-659.3, -949.3],
  [-654.45, -947.65],
  [-653.9, -949.1],
  [-658.8, -950.7],
]
const sunken: Vec2[] = [
  [-637.1, -960.5],
  [-631.1, -958.3],
  [-630.4, -959],
  [-628.6, -963.2],
  [-624.6, -973.4],
  [-630.4, -976],
  [-632.2, -975.2],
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
  pave(k, carPark, -0.024, drive, [island])
  pave(k, forecourt, -0.0225, drive)
  pave(k, overflow, -0.024, drive)
  for (const [floor, finish] of shelterFloors) pave(k, floor, -0.026, finish)
  pave(k, walk, -0.024, path)
  pave(k, court, -0.027, gravel)
  pave(k, wallStrip, -0.036, gravel)
  pave(k, ring(courts.terrace), -0.019, buff, [], collegeYaw)
  joints(k, ring(courts.terrace), 0.75, -0.014, 'stone:#8f8370')
  pave(k, ring(courts.garden), -0.02, 'flags:#cdbd9f', [], collegeYaw)
  // Slot drain before the Garden Room doors.
  const slot = (v: number) => turned([-642.8, -954.7], collegeYaw, 2.1, v)
  strip(k, slot(-0.2), slot(-6.8), 0.05, -0.012, 'metal:#3a3836')
  strip(k, ...orchardWalk, 1.7, -0.031, gravel)
  // The tarmac meets its kerb.
  pave(k, [...bay.slice(0, 12), [-537.6, -950.4], [-525.4, -946.6], [-521.4, -946]], -0.026, 'asphalt:#c6c1b7')
  pave(k, bay, -0.014, 'herringbone:#f2c4b2', [], collegeYaw)
  const [inner, outer] = [-0.12, 0.12].map((d) => beside(bay, d, true))
  inner.forEach((a, i) => {
    const j = (i + 1) % bay.length
    k.convexGround([a, outer[i], outer[j], inner[j]], -0.019, kerb)
  })
  for (const bed of bayBeds) pave(k, bed, -0.029, cover)
  // Low growth lies just below the kerb, above the drive that passes beside it.
  pave(k, island, 0.02, 'grass:#8f9f4e')
  for (const bed of [sunken, sunkenNorth]) pave(k, bed, -0.031, soil)
  island.forEach((a, i) => {
    const b = island[(i + 1) % island.length]
    k.at((a[0] + b[0]) / 2, 0.02, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, 0, 0, length(a, b) + 0.05, 0.16, 0.13, concrete)
    )
  })
  edging(k, walk, 0.09)
  edging(k, court, 0.12)
  edging(k, overflow.slice(5, 9), 0.13)
  // Covers in the tarmac by door A.
  for (const [u, out] of [
    [7.3, 2.2],
    [7.9, 3.1],
  ]) {
    const at = (x: number, z: number) => turned(norfolkFront(u, out), collegeYaw, x, z)
    k.convexGround([at(-0.3, -0.22), at(-0.3, 0.22), at(0.3, 0.22), at(0.3, -0.22)], -0.016, 'metal:#6b5445')
  }
  // Pale paving along the foot of the Luzio west gable and round its corner.
  // Two photographs show it. The width is an estimate.
  pave(k, luzioWalk, -0.027, 'flags:#d9cdb6', [], collegeYaw)
}
const flat = ([x, z]: Vec2): [number, number, number] => [x, 0, z]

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
// A flat paved passage runs between the Luzio and Geoffrey Cook ends.
function approaches(k: Kit) {
  // Level approach from the drive to the lodge porch, below the drive's edge.
  strip(k, [-538.28, -980.14], [-536.65, -979.58], 3.3, -0.034, 'flags:#d3cab8')
  // Spurs from the lawn paths to the six front doors of the Maisonettes and
  // the two store doors of the Flats, as drawn on the college map.
  for (const [door, foot] of frontDoors) strip(k, foot, door, 1.25, -0.0225, path)
  const [a, b] = line('w147318900')
  strip(k, a, b, 1.9, -0.022, buff)
  for (const t of [0.14, 0.18, 0.22, 0.82, 0.86, 0.9])
    k.at(...flat(along(a, b, t)), Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, -0.008, 0, 0.055, 0.02, 1.9, 'stone:#9d9584')
    )
  // Two flights meet at the corner of the Millennium Garden. Both stop at
  // the edges of one level landing.
  const [corner] = pergola,
    wide = 1.55
  for (const id of steps) {
    const [from, to] = line(id)
    const short = length(to, corner) < 0.05 ? wide / 2 / length(from, to) : 0
    flight(k, from, along(to, from, short), wide)
  }
  rigid(k, terrainHeight(...corner) + 0.012, () =>
    k.at(...flat(corner), collegeYaw, () => {
      k.box(0, -0.2, 0, wide, 0.34, wide, 'brick:' + brick)
      k.box(0, -0.015, 0, wide + 0.04, 0.03, wide + 0.04, 'stone:#cdc3ae')
    })
  )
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
      k.cyl(0, 0.36, 0, 0.088, 0.088, 0.76, charcoal, 8)
      k.cyl(0, 0.84, 0, 0.066, 0.066, 0.2, 'light:#dcd8c8', 8)
      for (const y of [0.78, 0.84, 0.9]) k.cyl(0, y, 0, 0.092, 0.092, 0.022, charcoal, 8)
      k.cyl(0, 0.97, 0, 0.05, 0.092, 0.06, charcoal, 8)
    })
  for (const [x, z] of bollards)
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.46, 0, 0.06, 0.06, 1.02, charcoal, 10)
      k.cyl(0, 0.985, 0, 0.035, 0.06, 0.03, charcoal, 10)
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

type Print = {
  text: string
  at: Vec2
  size: number
  align?: CanvasTextAlign
  tint?: string
  weight?: number
}
/** Several printed lines on one sheet, placed in metres from its upper left corner. */
function sheet(
  w: number,
  h: number,
  panels: [x: number, y: number, w: number, h: number, tint: string][],
  prints: Print[],
  font = 'Arial, sans-serif'
) {
  const px = 360
  const { map, onBeforeRender } = paintedSheet(Math.round(w * px), Math.round(h * px), (ctx) => {
    for (const [x, y, u, v, tint] of panels) {
      ctx.fillStyle = tint
      ctx.fillRect(x * px, y * px, u * px, v * px)
    }
    ctx.textBaseline = 'middle'
    for (const { text, at, size, align = 'left', tint = '#f4f3ee', weight = 500 } of prints) {
      ctx.fillStyle = tint
      ctx.textAlign = align
      ctx.font = `${weight} ${size * px}px ${font}`
      ctx.fillText(text, at[0] * px, at[1] * px)
    }
  })
  const material = new T.MeshStandardMaterial({
    map,
    roughness: 0.55,
    emissiveMap: map,
    emissive: 0x534c42,
    alphaTest: 0.42,
  })
  material.onBeforeRender = onBeforeRender
  return (k: Kit, x: number, y: number, z: number, yaw = 0) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material)
    mesh.position.set(x, y, z)
    mesh.rotation.y = yaw
    k.mountSign(mesh)
  }
}

function signs(k: Kit) {
  // One slim navy post. Small white text starts at the outer end of each blade.
  const navy = '#1a2c3c'
  const [[post]] = fingerposts
  k.at(...flat(post), 0, () => k.box(0, 1.19, 0, 0.085, 2.46, 0.085, navy))
  for (const [p, yaw, text] of fingerposts)
    k.at(...flat(p), yaw, () => {
      const w = 0.78,
        h = 0.42,
        x = 0.04 + w / 2,
        y = 2.41 - h / 2
      k.box(x, y, 0, w, h, 0.045, navy)
      for (const side of [1, -1]) {
        const lines = text.map(
          (label, i): Print => ({
            text: label,
            at: [side > 0 ? w - 0.05 : 0.05, 0.075 + i * 0.078],
            size: 0.066,
            align: side > 0 ? 'right' : 'left',
          })
        )
        sheet(w, h, [[0, 0, w, h, navy]], lines)(k, x, y, side * 0.024, side > 0 ? 0 : Math.PI)
      }
    })
  // View through the gate of autumn 2019. Reception is to the right, with
  // the chapel, accommodation and parking straight ahead. A photograph of July
  // 2025 shows a bright blue fingerpost on the island, with illegible text.
  // It is not known whether this slab still stands beside it.
  k.at(...flat(welcomeSign.centre), welcomeSign.yaw, () => {
    const board = '#2367b0',
      plate = '#3e3b3c'
    k.box(0, 0.78, 0, 1.02, 1.62, 0.13, plate)
    k.box(0, 1.83, 0, 1.02, 0.52, 0.13, board)
    const [w, h] = [1.02, 2.07]
    const name = (text: string, y: number): Print => ({ text, at: [0.34, y], size: 0.11, tint: '#ffffff' })
    const row = (text: string, y: number): Print[] => [
      { text, at: [0.25, y], size: 0.082 },
      { text: '↑', at: [0.05, y], size: 0.095 },
    ]
    sheet(
      w,
      h,
      [
        [0, 0, w, 0.52, board],
        [0, 0.52, w, h - 0.52, plate],
        [0, 0.52, w, 0.012, '#a9b9cc'],
      ],
      [
        name("St Edmund's", 0.18),
        name('College', 0.31),
        { text: 'Reception', at: [0.25, 0.73], size: 0.082 },
        { text: '→', at: [0.88, 0.73], size: 0.095 },
        ...row('Chapel', 0.91),
        ...row('Accommodation', 1.035),
        ...row('Parking', 1.16),
      ]
    )(k, 0, 2.09 - h / 2, 0.067)
    arms(k, -0.34, 1.85, 0.076, 0.2)
  })
}

// Quartered shield, simplified from the painted arms on the gate piers.
function arms(k: Kit, x: number, y: number, z: number, w: number) {
  const red = '#a3323a',
    gold = '#cfa53f',
    navy = '#2c3a5c',
    q = w / 4
  // The quarters stand level with the boxes above, 1 cm clear of the border.
  const point = (a: number, b: number, out = 0.006): Point => [x + a * w, y + b * w, z + out]
  k.box(x, y + 0.13 * w, z - 0.012, w * 1.08, w * 0.9, 0.02, '#d8d2c1')
  const back = (a: number, b: number): Point => point(a, b, -0.004)
  k.tri(back(-0.54, -0.32), back(0, -0.76), back(0.54, -0.32), '#d8d2c1')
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
  const names = sheet(
    0.88,
    0.26,
    [
      [0, 0, 0.88, 0.125, '#27324a'],
      [0.2, 0.14, 0.48, 0.12, '#27324a'],
    ],
    [
      { text: 'SAINT·EDMUNDS', at: [0.44, 0.068], size: 0.088 },
      { text: 'COLLEGE', at: [0.44, 0.205], size: 0.088 },
    ].map((p): Print => ({ ...p, at: p.at as Vec2, align: 'center', tint: '#b59a5a', weight: 600 })),
    'Georgia, serif'
  )
  // Weathered concrete in two stages, scaled from the cars and eye level of
  // the 2008 and 2019 photographs.
  const cast = 'plaster:#b4b1a3'
  for (const [x, z] of gatePiers)
    rigid(k, terrainHeight(x, z), () =>
      k.at(x, 0, z, gateYaw, () => {
        k.box(0, -0.06, 0, 1.12, 0.4, 1.12, cast)
        battered(k, 0.5, 0.45, 0.14, 0.91, cast)
        k.box(0, 1.03, 0, 0.9, 0.04, 0.9, cast)
        battered(k, 0.42, 0.365, 1.05, 0.82, cast)
        battered(k, 0.365, 0.335, 1.87, 0.03, cast)
        k.box(0, 1.89, 0, 0.67, 0.02, 0.67, cast)
        arms(k, 0, 1.48, 0.425, 0.44)
        names(k, 0, 0.9, 0.47)
      })
    )
  // Tarmac fills the opening from the road and narrows to the drive inside.
  // It covers the footways, which cross the drive at the same level.
  const [a, b] = gatePiers
  const centre = along(a, b, 0.5),
    half = length(a, b) / 2 - 0.5
  const at = (u: number, v: number) => turned(centre, gateYaw, u, v)
  pave(
    k,
    [
      [-half, 0.5],
      [-half - 1.2, 8.8],
      [half + 1.2, 8.8],
      [half, 0.5],
      [half, -0.5],
      [1.85, -6.2],
      [-1.85, -6.2],
      [-half, -0.5],
    ].map(([u, v]) => at(u, v)),
    -0.012,
    'asphalt:#c6c1b7'
  )
  for (const s of [-1, 1])
    for (const inset of [0.12, 0.27])
      strip(k, at(s * (half - inset), 0.7), at(s * (half + 1.05 - inset), 8), 0.075, -0.004, 'marking:#bd9f52')
  // Concrete channel across the threshold with a short iron grate.
  strip(k, a, b, 0.2, 0.002, 'plaster:#b3b0a6')
  strip(k, along(a, b, 0.36), along(a, b, 0.64), 0.11, 0.006, 'grate:#6b6861')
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

// Leaves, blades and petals are pairs of plain triangles about a fold. They
// join one matte mesh, so a dense plant costs less than a few solid balls.
type Point = [number, number, number]
type Rand = ReturnType<typeof rng>
function blade(k: Kit, root: Point, mid: Point, tip: Point, a: number, half: number, tint: string) {
  const u = -Math.sin(a) * half,
    v = Math.cos(a) * half
  k.tri(root, [mid[0] + u, mid[1], mid[2] + v], tip, tint)
  k.tri(root, tip, [mid[0] - u, mid[1], mid[2] - v], tint)
}
/** A leaf reaching out towards a. Its tip falls by a share of its length. */
function leaf(k: Kit, [x, y, z]: Point, a: number, fall: number, size: number, tint: string, half = 0.2) {
  const c = Math.cos(a) * size,
    s = Math.sin(a) * size
  blade(
    k,
    [x, y, z],
    [x + c * 0.5, y - fall * size * 0.3, z + s * 0.5],
    [x + c, y - fall * size, z + s],
    a,
    size * half,
    tint
  )
}
/**
 * A twig of about fourteen small leaves, from the cutout shared with the trees.
 * It runs from the root along way and shows its face towards out.
 */
function twig(k: Kit, [x, y, z]: Point, way: Point, out: Point, tint: string) {
  const [a, b, c] = way,
    [p, q, s] = out
  const u = b * s - c * q,
    v = c * p - a * s,
    w = a * q - b * p
  const half = (0.5 * Math.hypot(a, b, c)) / (Math.hypot(u, v, w) || 1)
  // The stem enters a third of the way across the picture.
  const at = (t: number, side: number): Point => [
    x + a * t + u * half * side,
    y + b * t + v * half * side,
    z + c * t + w * half * side,
  ]
  const [d, e, f, g] = [at(0, -0.34), at(0, 0.66), at(1, 0.66), at(1, -0.34)]
  k.tri(d, e, f, 'xuLeaves:' + tint, [
    [0, 0],
    [1, 0],
    [1, 1],
  ])
  k.tri(d, f, g, 'xuLeaves:' + tint, [
    [0, 0],
    [1, 1],
    [0, 1],
  ])
}

type Bloom = (k: Kit, tip: Point, a: number) => void
/** Lavender and poker heads as two crossed blades. */
const spike =
  (h: number, half: number, tint: string): Bloom =>
  (k, [x, y, z]) => {
    for (const a of [0, Math.PI / 2])
      blade(k, [x, y - h * 0.3, z], [x, y + h * 0.1, z], [x, y + h * 0.7, z], a, half, tint)
  }
/** A daffodil facing outwards: six petals about a short cup. */
const daffodil =
  (petal: string): Bloom =>
  (k, [x, y, z], a) => {
    const c = Math.cos(a),
      s = Math.sin(a)
    const at = (r: number, t: number, out: number): Point => [
      x + c * (out - 0.35 * r * Math.sin(t)) - s * r * Math.cos(t),
      y + 0.35 * out + r * Math.sin(t),
      z + s * (out - 0.35 * r * Math.sin(t)) + c * r * Math.cos(t),
    ]
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3
      k.tri(at(0.026, t - 0.62, 0), at(0.056, t, 0.004), at(0.026, t + 0.62, 0), petal)
      if (i % 2) k.tri(at(0.019, t, 0.006), at(0.019, t + 2.1, 0.006), at(0, 0, 0.04), '#eaa838')
    }
  }
const yellow = daffodil('#f3ce3c'),
  cream = daffodil('#f3ecd2')

/** Splayed grass blades, with a flower head on every third tip. */
function tuft(k: Kit, x: number, z: number, h: number, tint: string, bloom?: Bloom, n = 12) {
  rigid(k, k.ground(x, z), () => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + x * 3,
        lean = h * (0.14 + (i % 4) * 0.13),
        size = h * (0.72 + ((i * 5) % 4) * 0.1)
      const c = Math.cos(a),
        s = Math.sin(a)
      const tip: Point = [x + c * lean, size, z + s * lean]
      blade(
        k,
        [x + c * 0.03, -0.04, z + s * 0.03],
        [x + c * lean * 0.4, size * 0.62, z + s * lean * 0.4],
        tip,
        a,
        0.007 + h * 0.013,
        tint
      )
      if (bloom && i % 3 === 0) bloom(k, [tip[0], tip[1] + h * 0.08, tip[2]], a)
    }
  })
}
/** Fronds splayed about one crown. */
function fern(k: Kit, x: number, z: number, h: number, tint: string) {
  rigid(k, k.ground(x, z), () => {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + z,
        out = h * (0.35 + (i % 3) * 0.3),
        up = h * (1.1 - (i % 3) * 0.2)
      const c = Math.cos(a),
        s = Math.sin(a)
      twig(k, [x, 0, z], [c * out, up, s * out], [-c * up, out, -s * up], tint)
    }
  })
}
/** A round shrub of leafy shoots, climbing over the side of a dome. */
function mound(
  k: Kit,
  x: number,
  z: number,
  wide: number,
  high: number,
  tints: string[],
  r: Rand,
  { n = 34, size = 0.38, level = k.ground(x, z) } = {}
) {
  const turn = r(6)
  rigid(k, level, () => {
    for (let i = 0; i < n; i++) {
      const up = ((i + 0.3) / n) ** 1.25,
        flat = Math.sqrt(1 - up * up),
        a = i * 2.39996 + turn
      const c = Math.cos(a),
        s = Math.sin(a)
      // Mostly up the side of the dome, leaning out of it a little.
      const lean = r(2.4) - 1.2,
        l = size * (0.7 + r(0.5))
      const rise = Math.cos(lean) * l,
        round = Math.sin(lean) * l
      twig(
        k,
        [x + c * flat * wide * 0.7, high * up * 0.8 - 0.03, z + s * flat * wide * 0.7],
        [
          c * (0.45 * flat * l - up * rise) - s * round,
          0.45 * up * l + flat * rise,
          s * (0.45 * flat * l - up * rise) + c * round,
        ],
        [c * flat, up, s * flat],
        tints[(i * 5) % tints.length]
      )
    }
  })
}
/** Leafy shoots spreading low from one crown, to close the ground between shrubs. */
function carpet(k: Kit, x: number, z: number, wide: number, tints: string[], r: Rand, size = 0.33, n = 11) {
  rigid(k, k.ground(x, z), () => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + x * 7,
        d = wide * Math.sqrt(i / n) * 0.7,
        l = size * (0.8 + r(0.4)),
        up = 0.35 + r(0.6)
      const c = Math.cos(a),
        s = Math.sin(a)
      twig(
        k,
        [x + c * d, 0.03 + r(0.06), z + s * d],
        [c * l, up * l, s * l],
        [-c * up, 1, -s * up],
        tints[i % tints.length]
      )
    }
  })
}

/** Low shoots at even steps, 0.3 m inside the edge of a bed. */
function trail(k: Kit, bed: Vec2[], step: number, tints: string[], r: Rand) {
  const ring = beside(bed, 0.3, true)
  let s = 0
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      d = length(a, b)
    for (; s < d; s += step) carpet(k, ...along(a, b, s / d), 0.32, tints, r, 0.3, 7)
    s -= d
  })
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
/** Spread n plants evenly, at least the margin inside a bed. */
function scatter(
  ring: Vec2[],
  n: number,
  seed: number,
  margin: number,
  plant: (x: number, z: number, i: number, r: Rand) => void
) {
  const r = rng(seed)
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1])
  const x0 = Math.min(...xs),
    z0 = Math.min(...zs)
  const w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0
  const fits = (p: Vec2) =>
    inside(p, ring) && ring.every((a, j) => nearest(...p, a, ring[(j + 1) % ring.length]) > margin ** 2)
  for (let i = 0, step = seed; i < n && step < seed + n * 12; step++) {
    // Steps of the plastic number leave no clumps or bare patches.
    const p: Vec2 = [x0 + ((step * 0.7548777) % 1) * w, z0 + ((step * 0.5698403) % 1) * h]
    if (fits(p)) plant(...p, i++, r)
  }
}

// These multiply the green of the twig, so they are paler than they look.
const greens = [
  ['#c9d6a2', '#b2c894', '#e4e6ae'],
  ['#d6cfdc', '#bcc4cf', '#efe6ec'],
  ['#f4eca6', '#e6ea96', '#d6dc90'],
  ['#8fae92', '#a4bd9e', '#7c9a82'],
]
function planting(k: Kit) {
  hedges.forEach(([a, b, depth, height], i) => clippedHedge(k, a, b, depth, height, 91 + i))
  // Dense shrubs, silver lavender, grasses and red-hot pokers cover nearly
  // all the soil in the photographs from the library and the terrace.
  const lavender = spike(0.13, 0.022, '#8d7ba6'),
    poker = spike(0.24, 0.034, '#dd5f2c')
  for (const [bed, n, seed] of [
    [sunken, 118, 17],
    [sunkenNorth, 60, 29],
  ] as const)
    scatter(bed, n, seed, 0.42, (x, z, i, r) => {
      if (i % 8 === 0) mound(k, x, z, 0.74, 0.92, greens[(i / 8) % 4], r, { n: 56, size: 0.42 })
      else if (i % 2 === 0) mound(k, x, z, 0.64, 0.36 + r(0.16), greens[(i / 2) % 4], r)
      else if (i % 8 === 1) tuft(k, x, z, 0.55, '#98a582', lavender, 15)
      else if (i % 8 === 3) tuft(k, x, z, 0.92, '#5e7f41', poker, 15)
      else tuft(k, x, z, i % 8 === 5 ? 0.62 : 0.8, i % 8 === 5 ? '#6f9150' : '#8d9a55', undefined, 15)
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
    k.ball(x, 0.1, z, 0.38 + rock(0.16), 0.26, 0.3 + rock(0.1), '#6a655b')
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
  // Pale ground cover fills the entrance island up to its kerb, with ferns
  // by the sign and towards the parked cars.
  scatter(island, 130, 53, 0.34, (x, z, i, r) =>
    carpet(k, x, z, 0.42, i % 4 ? ['#fff7a8', '#e9f09a', '#f7f7c0'] : greens[0], r)
  )
  for (const [x, z] of [
    [-552.1, -958.9],
    [-551.6, -959.8],
    [-553.4, -958.2],
    [-555.2, -961.2],
    [-558.1, -961.9],
    [-560.6, -963.1],
    [-562.9, -963.3],
  ])
    fern(k, x, z, 0.62 + ((x * 7) % 1) * 0.12, '#e9e6a0')
  bayBeds.forEach((bed, n) => {
    const r = rng(60 + n)
    trail(k, bed, 0.5, greens[1], r)
    scatter(bed, 5, 60 + n, 0.42, (x, z, i, r) =>
      mound(k, x, z, 0.5, 0.52 + (i % 3) * 0.07, greens[1], r, { n: 32, size: 0.33 })
    )
  })
  lawsWall(k)
  driveBank(k)
  // Bed along the south front, up to the tarmac.
  const [first, second] = norfolkDoors
  for (const [from, to, deep] of [
    [first + 1.3, second - 1.3, 1.5],
    [second + 1.3, 56.6, 1.5],
  ]) {
    strip(k, norfolkFront(from, 0.1 + deep / 2), norfolkFront(to, 0.1 + deep / 2), deep, -0.029, soil)
    for (let u = from + 0.6, i = 0; u < to - 0.4; u += 0.95, i++) {
      const p = norfolkFront(u, deep - 0.3 - (i % 3) * 0.25)
      if (i % 3 === 1) mound(k, ...p, 0.42, 0.36, greens[i % 4], rng(200 + i))
      else
        tuft(
          k,
          ...p,
          0.42 + (i % 4) * 0.09,
          shades[i % 5],
          i % 5 === 2 ? spike(0.09, 0.03, '#c9798d') : undefined
        )
    }
  }
  orchardFlowers(k)
  flatsBorder(k)
  weepingCherry(k)
}

// Small shrubs trail over the coping of the low wall before the Laws Building
// in photographs of 2002 and 2019. Distances run along the wall from the north,
// and the porch between its two lengths stays clear.
function lawsWall(k: Kit) {
  // Top of the coping drawn with the building, 9 cm above its mapped floor.
  const coping = foundationLevel(region.buildings.find((f) => f.id === 'w60375457')!) + 0.09
  const r = rng(29)
  ;[5.4, 8.7, 11.6, 14.9, 22.2, 25.4, 29.1, 33.2].forEach((v, i) => {
    const p = turned([-626.6, -1049.9], collegeYaw, 19.2, v),
      tints = greens[i % 2 ? 0 : 3]
    k.at(...flat(p), collegeYaw, () => {
      for (const s of [-1, 1])
        mound(k, 0, s * 0.27, 0.3, 0.26 + r(0.14), tints, r, { n: 18, size: 0.27, level: coping })
      absolute(k, () => {
        for (let j = 0; j < 9; j++) {
          const l = 0.24 + r(0.14),
            side = r(0.8) - 0.4
          twig(
            k,
            [0.2 + r(0.04), coping + 0.03 - r(0.1), side],
            [l * 0.25, -l, l * side],
            [1, 0.25, 0],
            tints[j % 3]
          )
        }
      })
    })
  })
}

// The bank between the drive and the lawn, opposite the wing. The aerial
// photograph of autumn 2019 shows one mass of shrubs with no bare ground.
const bank = rounded(
  rounded([
    [-531.6, -986.6],
    [-531.5, -988.5],
    [-531, -991.3],
    [-523.9, -1002.1],
    [-522.9, -1003.7],
    [-521.2, -1003.9],
    [-520.3, -1002.4],
    [-520.4, -1000],
    [-521.6, -997.6],
    [-523.2, -995],
    [-525, -992.4],
    [-526.6, -990],
    [-528.2, -987.7],
    [-529.6, -986.2],
  ])
)
function driveBank(k: Kit) {
  pave(k, bank, -0.029, cover)
  trail(k, bank, 0.5, [...greens[3], ...greens[0]], rng(66))
  scatter(bank, 44, 133, 0.6, (x, z, i, r) => {
    const tints = greens[i % 3 ? 3 : 0]
    if (i % 4) carpet(k, x, z, 0.6, tints, r, 0.34)
    else mound(k, x, z, 0.6, 0.5, tints, r, { n: 24, size: 0.35 })
  })
}

/** Clumps of daffodils, thick along the orchard path and round its apple trees. */
function orchardFlowers(k: Kit) {
  const r = rng(71)
  const clump = (x: number, z: number, i: number) =>
    tuft(
      k,
      x,
      z,
      0.34 + r(0.08),
      i % 3 ? '#4f7a3c' : '#5d8746',
      i % 5 < 2 ? undefined : i % 6 ? yellow : cream,
      9
    )
  const [p, q] = orchardWalk
  const d = length(p, q),
    yaw = Math.atan2(p[1] - q[1], q[0] - p[0])
  let n = 0
  for (let s = 5; s < d; s += 0.62)
    for (const side of [-1, 1]) clump(...turned(p, yaw, s + r(0.5) - 0.25, side * (1.2 + r(0.8))), n++)
  const apples = collegeTrees
    .filter((t) => t.tags.genus === 'Malus')
    .sort((a, b) => nearest(...a.point, p, q) - nearest(...b.point, p, q))
  for (const { point } of apples.slice(0, 4))
    for (let i = 0; i < 7; i++) clump(...turned(point, i * 0.9, 0.65 + r(0.25)), n++)
}

/** Clipped yew, climber, hedge and spring flowers at the foot of the Flats. */
function flatsBorder(k: Kit) {
  const wall: [Vec2, Vec2] = [
    [-599.7, -1044.6],
    [-589.1, -1041.1],
  ]
  const yaw = Math.atan2(wall[0][1] - wall[1][1], wall[1][0] - wall[0][0])
  strip(k, turned(wall[0], yaw, 0.1, 0.55), turned(wall[1], yaw, -0.3, 0.55), 1.1, -0.029, soil)
  const r = rng(37)
  rigid(k, k.ground(...yew), () =>
    k.at(...flat(yew), 0, () => {
      // A fat egg, broadest below the middle and trimmed close.
      k.ball(0, 1.16, 0, 0.67, 1.27, 0.67, '#4b5923')
      const tints = ['#6c7c31', '#5f702c', '#788738', '#546428']
      for (let i = 0; i < 430; i++) {
        const t = r(1),
          a = r(Math.PI * 2)
        const y = 0.02 + t * 2.4,
          wide = 0.8 * Math.sqrt(Math.max(0.03, 1 - ((y - 1.15) / 1.42) ** 2))
        const c = Math.cos(a) * wide,
          s = Math.sin(a) * wide
        blade(
          k,
          [c * 0.86, y - 0.04, s * 0.86],
          [c * 1.03, y + 0.09, s * 1.03],
          [c * 1.01, y + 0.26, s * 1.01],
          a + r(1) - 0.5,
          0.075,
          tints[i % 4]
        )
      }
    })
  )
  const [a, b] = storeHedge
  clippedHedge(k, a, b, 0.8, 1.35, 97)
  // The climber is thin at the foot and bushy below the upper windows.
  rigid(k, k.ground(...turned(wall[0], yaw, 0.8)), () =>
    k.at(...flat(turned(wall[0], yaw, 0.85)), yaw, () => {
      for (const [u, v] of [
        [-0.3, -0.5],
        [0.1, 0.2],
        [0.3, 0.6],
      ])
        k.rod(u * 0.5, 0, 0.1, v, 2.9, 0.09, 0.018, '#5a4a3b', 5)
      for (let i = 0; i < 170; i++) {
        const y = 0.5 + 2.9 * Math.sqrt(r(1)),
          half = y > 2.3 ? 0.8 : 0.4
        leaf(
          k,
          [(r(2) - 1) * half, y, 0.05 + r(0.14)],
          Math.PI / 2 + r(1.6) - 0.8,
          0.5 + r(0.4),
          0.17 + r(0.08),
          ['#8fae46', '#a6bf58', '#769a3c'][i % 3],
          0.28
        )
      }
    })
  )
  for (let i = 0; i < 9; i++)
    tuft(k, ...turned(yew, yaw, (i - 3) * 0.24, 0.86 + (i % 2) * 0.16), 0.4, '#4f7a3c', yellow)
  // A loose drift on the open lawn.
  for (let i = 0; i < 9; i++)
    tuft(k, -597.6 + r(2.6), -1037.4 + r(1.6), 0.36, '#4f7a3c', i % 5 ? yellow : cream, 10)
}

// The weeping cherry of the March 2024 photographs, about 5.6 m across and
// 3.4 m high. Two leaning stems carry arched limbs and hanging blossom. The
// skirt ends about 2.1 m above the two paths beside it.
function weepingCherry(k: Kit) {
  const r = rng(143)
  const [x, z] = cherry
  k.at(x, 0, z, 0, () => k.convexGround(oval(1.9, 1.1), -0.029, soil))
  const paths = line('w147318922')
  const lift = (u: number, v: number) =>
    paths.slice(1).some((b, i) => nearest(x + u, z + v, paths[i], b) < 1.25 ** 2)
  const dome = (d: number) => 3.35 - 0.16 * d * d
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 0, () => {
      const bark = '#43332d'
      for (const s of [-1, 1]) {
        k.rod(s * 0.12, -0.05, 0, s * 0.2, 1, s * 0.1, 0.12, bark, 7)
        k.rod(s * 0.2, 0.98, s * 0.1, s * 0.62, 2.1, s * 0.3, 0.09, bark, 6)
        for (let i = 0; i < 5; i++) {
          const a = s * 0.6 + (s > 0 ? 0 : Math.PI) + (i - 2) * 0.62,
            d = 1.1 + (i % 3) * 0.4
          const c = Math.cos(a) * d,
            e = Math.sin(a) * d
          k.rod(s * 0.6, 2.05, s * 0.3, c * 0.75, dome(d) - 0.12, e * 0.75, 0.032, bark, 5)
          k.rod(c * 0.75, dome(d) - 0.12, e * 0.75, c * 1.1, dome(d * 1.1) - 0.16, e * 1.1, 0.016, bark, 4)
        }
      }
      const blossom = ['#d9a3b0', '#cf94a4', '#b98791', '#e3b9c2', '#a97f7f']
      const strands = 330
      for (let i = 0; i < strands; i++) {
        const a = i * 2.39996,
          from = 2.4 * Math.sqrt((i + 0.5) / strands),
          inner = from < 1.4
        // Inside the crown a few short sprays lie over the limbs.
        if (inner && i % 2) continue
        const c = Math.cos(a),
          s = Math.sin(a)
        const out = Math.min(2.8, from + 0.3 + r(0.3))
        const open = lift(c * out, s * out)
        const foot = open ? 2.2 + k.ground(c * out, s * out) - k.ground(0, 0) : inner ? 2.75 : 0.95 + r(0.75)
        const top = Math.max(dome(from) + r(0.16), open ? foot + 0.45 : 0)
        // Each strand arches out, then hangs straight.
        const at = (t: number): Point => {
          const d = from + (out - from) * Math.min(1, t * 2.2)
          return [c * d, top + (foot - top) * t, s * d]
        }
        // Small blades about the strand, closest near its head. They are broad
        // at the foot or at the head by turns.
        const n = Math.round((top - foot) / 0.07)
        for (let j = 0; j < n; j++) {
          const t = (j / n) ** 1.25,
            p = at(t),
            q = at(t + 1 / n)
          const turn = r(Math.PI * 2),
            size = (0.12 + r(0.02)) / Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]),
            half = 0.018 + r(0.002)
          const u = Math.cos(turn),
            v = Math.sin(turn)
          const tip = p.map((w, m) => w + (q[m] - w) * size + [v, 0, -u][m] * 0.045)
          const wide = j % 2 ? p : tip,
            end = j % 2 ? tip : p
          const side = (m: number): Point => [wide[0] + u * m, wide[1], wide[2] + v * m]
          k.tri([end[0], end[1], end[2]], side(half), side(-half), blossom[Math.floor(r(5))])
        }
      }
    })
  )
  for (let i = 0; i < 10; i++)
    tuft(k, x - 1.7 + i * 0.36, z + 0.75 + (i % 3) * 0.14, 0.34, '#4f7a3c', yellow, 10)
}
const oval = (a: number, b: number): Vec2[] =>
  Array.from({ length: 14 }, (_, i) => [a * Math.cos((i * Math.PI) / 7), -b * Math.sin((i * Math.PI) / 7)])

// Posts carry separate wires, so gaps stay open to the planting behind.
function rail(
  k: Kit,
  [a, b]: [Vec2, Vec2],
  opts: { bay: number; h: number; foot?: number; wood?: boolean; hand?: string; wires: number }
) {
  const d = length(a, b),
    n = Math.max(1, Math.round(d / opts.bay))
  const foot = opts.foot ?? 0
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  const at = (t: number) => along(a, b, t)
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i / n)
    k.at(x, 0, z, yaw, () => {
      if (opts.wood) k.box(0, foot + opts.h / 2 - 0.08, 0, 0.1, opts.h + 0.12, 0.09, timber)
      else k.box(0, foot + opts.h / 2, 0, 0.05, opts.h, 0.05, steel)
    })
    if (i === n) break
    // A round timber handrail runs a little past the end posts.
    if (opts.hand) {
      const p = at((i - (i ? 0 : 0.04)) / n),
        q = at((i + (i < n - 1 ? 1 : 1.04)) / n)
      const y = foot + opts.h
      absolute(k, () =>
        k.rod(p[0], k.ground(...p) + y, p[1], q[0], k.ground(...q) + y, q[1], 0.035, opts.hand!, 10)
      )
    }
    const [u, v] = at((i + 0.5) / n)
    k.at(u, 0, v, yaw, () => {
      if (opts.wood) k.box(0, foot + opts.h + 0.02, 0, d / n + 0.02, 0.055, 0.15, timber)
      else if (!opts.hand) k.box(0, foot + opts.h, 0, d / n + 0.02, 0.045, 0.06, steel)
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
        [-0.11, '#a2977c'],
        [0.05, '#ada286'],
        [0.21, '#9d9277'],
      ] as const)
        k.box(0, y, 0, d + 0.16, 0.155, 0.24, tint)
      k.box(0, 0.315, 0, d + 0.2, 0.06, 0.3, paleStone[0])
    })
    rail(k, [a, b], { bay: 1.6, h: 0.86, foot: 0.34, wires: 4 })
  })
  // Pale kerb stones stand under the wires on the garden side.
  rail(k, terraceRail, { bay: 1.5, h: 1.08, hand: '#8f6d50', wires: 9 })
  const [p, q] = terraceRail
  k.at(...flat(along(p, q, 0.5)), Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
    for (let i = 0; i < 9; i++) k.box((i - 4) * 0.66, 0.05, -0.19, 0.65, 0.2, 0.28, paleStone[i % 2])
  })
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

function picnic(k: Kit) {
  const tint = darkWood
  for (const v of [-0.27, -0.09, 0.09, 0.27]) k.box(0, 0.74, v, 1.8, 0.04, 0.165, tint)
  for (const s of [-1, 1]) {
    k.box(0, 0.45, s * 0.63, 1.8, 0.04, 0.25, tint)
    k.box(s * 0.62, 0.68, 0, 0.07, 0.09, 0.72, tint)
    k.box(s * 0.62, 0.39, 0, 0.07, 0.09, 1.46, tint)
    for (const v of [-1, 1]) k.box(s * 0.62, 0.36, v * 0.42, 0.07, 0.84, 0.09, tint, v * 0.36)
  }
}
function bench(k: Kit, tint = darkWood) {
  for (const v of [-0.17, 0, 0.17]) k.box(0, 0.44, v, 1.6, 0.035, 0.145, tint)
  for (const y of [0.62, 0.75, 0.88]) k.box(0, y, -0.25 - (y - 0.62) * 0.2, 1.6, 0.09, 0.03, tint)
  for (const s of [-1, 1]) {
    k.box(s * 0.75, 0.46, -0.25, 0.07, 0.94, 0.07, tint)
    k.box(s * 0.75, 0.31, 0.22, 0.07, 0.64, 0.07, tint)
    k.box(s * 0.75, 0.64, -0.02, 0.07, 0.04, 0.54, tint)
  }
}

/** Plank table on square legs, with a backed bench along each side. */
function plankTable(k: Kit, frame = darkWood, top = '#7a6555') {
  for (let i = 0; i < 6; i++) k.box(0, 0.73, (i - 2.5) * 0.145, 1.7, 0.04, 0.132, top)
  for (const v of [-1, 1]) {
    for (const u of [-0.74, 0.74]) k.box(u, 0.35, v * 0.34, 0.09, 0.72, 0.09, frame)
    k.box(0, 0.65, v * 0.36, 1.5, 0.11, 0.04, frame)
    k.at(0, 0, v * 0.78, v < 0 ? 0 : Math.PI, () => bench(k, frame))
  }
}

// Low platform before the boarded wall of the Garden Room: three courses of
// broad boards and an oversailing slatted top on a pale plinth.
function platform(k: Kit) {
  const { w, d } = terraceSeat
  k.box(0, 0.04, 0, w - 0.26, 0.2, d - 0.26, paleStone[0])
  for (let i = 0; i < 3; i++)
    k.box(0, 0.195 + i * 0.113, 0, w - 0.08, 0.105, d - 0.08, i % 2 ? '#80522f' : teak)
  k.box(0, 0.46, 0, w - 0.16, 0.04, d - 0.16, '#2f2620')
  const n = Math.round(w / 0.145)
  for (let i = 0; i < n; i++)
    k.box(((i + 0.5) / n - 0.5) * w, 0.5, 0, w / n - 0.008, 0.042, d, i % 3 ? '#9a6a48' : '#8f6040')
}

function furniture(k: Kit) {
  // Weathered plank tables stand below the pergola. Photographs of the orchard
  // show one stained red-brown, and a pub table with fixed benches.
  picnicTables.forEach(([p, yaw], i) =>
    k.at(...flat(p), yaw, () => {
      if (i < 3) plankTable(k)
      else if (i === 3) plankTable(k, '#5e2f2a', '#6a3a33')
      else picnic(k)
    })
  )
  k.at(...flat(terraceSeat.centre), terraceSeat.yaw, () => platform(k))
  k.at(...flat(entryPost), collegeYaw, () => {
    k.box(0, 0.53, 0, 0.18, 1.14, 0.14, 'metal:#a7abae')
    k.box(0, 0.99, -0.075, 0.1, 0.12, 0.015, 'metal:#4a4d50')
  })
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
    // A pale slab on two T-shaped end frames.
    const cast = '#7f8983'
    for (const u of [-0.75, 0.75]) {
      k.box(u, 0.05, 0, 0.16, 0.12, 1.3, cast)
      k.box(u, 0.4, 0, 0.12, 0.62, 0.36, cast)
      k.box(u, 0.67, 0, 0.14, 0.07, 1.1, cast)
    }
    k.box(0, 0.73, 0, 2.74, 0.06, 1.53, '#a3aaa1')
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

// Wisteria over a square timber pergola, with tables beneath it. The leaves
// lie on one closed sheet about 0.4 m over the beams, and its rim bulges out
// and down to them. They hang lower beside the north and west posts. No leaf
// tip in a bay with an arriving path comes below 2.1 m.
function millennium(k: Kit) {
  const [a, b, , d] = pergola
  const w = length(a, d),
    h = length(a, b)
  const yaw = Math.atan2(a[1] - d[1], d[0] - a[0])
  const oak = '#6f5a43',
    stem = '#5a4a3b'
  k.at(...flat(pergolaCentre), yaw, () => {
    for (let i = 0; i <= pergolaBays; i++)
      for (let j = 0; j <= pergolaBays; j++) {
        const edge = i % pergolaBays === 0 || j % pergolaBays === 0
        // Leave the corner by the two steps open.
        if (i === 0 && j === 0) continue
        if (!edge && !(i === 2 && j === 2)) continue
        const x = (i / pergolaBays - 0.5) * w,
          z = (j / pergolaBays - 0.5) * h
        k.box(x, 1.2, z, 0.14, 2.5, 0.14, oak)
        // Twisted stems climb the posts at the quarter points and splay below the beams.
        if (!edge || (i % 2 === 0 && j % 2 === 0)) continue
        rigid(k, k.ground(x, z), () => {
          for (let n = 0; n < 4; n++) {
            const t = n * 1.57 + i + j,
              c = Math.cos(t + 1.9),
              s = Math.sin(t + 1.9)
            k.rod(
              x + Math.cos(t) * 0.12,
              -0.05,
              z + Math.sin(t) * 0.12,
              x + c * 0.11,
              1.35,
              z + s * 0.11,
              0.036,
              stem,
              4
            )
            k.rod(x + c * 0.11, 1.33, z + s * 0.11, x + c * 0.75, 2.46, z + s * 0.75, 0.024, stem, 4)
          }
        })
      }
    for (const s of [-1, 0, 1]) k.box(0, 2.42, (s * h) / 2, w + 0.5, 0.19, 0.08, oak)
    for (let i = 0; i <= 8; i++) k.box((i / 8 - 0.5) * w, 2.56, 0, 0.07, 0.14, h + 0.7, oak)
    const r = rng(83)
    const green = ['#dbe8a0', '#f1f3a6', '#fff9b4', '#c3d996', '#f8f0a0'],
      gold = ['#ffd27a', '#ffe48c'],
      under = 'grass:#9ad05c'
    const swell = (x: number, z: number) => 0.13 * Math.sin(x * 1.9 + 1) * Math.cos(z * 1.7)
    // The rim from its upper edge at 0 down to the beams at 1.
    const bulge = (t: number) => 0.1 + 0.32 * Math.sin(t * 2.4),
      rim = (t: number) => 3 - 0.62 * t,
      // The sheet sinks behind the leaves over its outer metre.
      sink = (inset: number) => 0.15 * Math.max(0, 1 - inset)
    absolute(k, () => {
      const n = 9
      const at = (i: number, j: number): Point => {
        const t = Math.max(0, -i, i - n, -j, j - n) / 2,
          edge = Math.min(i, n - i, j, n - j) <= 0
        const across = (m: number, span: number) =>
          (Math.min(n, Math.max(0, m)) / n - 0.5) * (span + 2 * bulge(t))
        const x = across(i, w),
          z = across(j, h)
        return [x, k.ground(x, z) + rim(t) + swell(x, z) - (edge ? sink(t) : 0), z]
      }
      // The picture runs on down the rim.
      const uv = ([x, y, z]: Point): Vec2 => [x + y, y - z]
      for (let i = -2; i < n + 2; i++)
        for (let j = -2; j < n + 2; j++) {
          // The rim has no cells at its corners.
          if ((i < 0 || i >= n) && (j < 0 || j >= n)) continue
          const [a, b, c, d] = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]
          k.tri(a, b, c, under, [a, b, c].map(uv))
          k.tri(a, c, d, under, [a, c, d].map(uv))
        }
      // The grass finish casts no shadow. This plain sheet just beneath it does.
      const [p, q, s, t] = [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ].map(([u, v]): Point => {
        const x = u * (w / 2 - 0.8),
          z = v * (h / 2 - 0.8)
        return [x, k.ground(x, z) + 2.84, z]
      })
      k.tri(p, q, s, '#3b5423')
      k.tri(p, s, t, '#3b5423')
      const place = (
        i: number,
        x: number,
        z: number,
        y: number,
        turn: number,
        fall: number,
        size: number,
        low: number
      ) => {
        const gilt = Math.sin(x * 0.8 + z) > 0.72 && i % 3 === 0
        const c = Math.cos(turn),
          s = Math.sin(turn)
        const lift = swell(x, z) + 0.05 * Math.sin(x * 5 + z * 4) ** 2,
          root = Math.max(y + lift, low + Math.max(0, fall) * size)
        twig(
          k,
          [x, k.ground(x, z) + root, z],
          [c * size, -fall * size, s * size],
          [c * fall, 1, s * fall],
          gilt ? gold[i % 2] : green[(i * 7) % 5]
        )
      }
      for (let i = 0; i < 1220; i++) {
        // Two sides along x, then two along z, facing outwards.
        const side = i % 4,
          s = side % 2 ? -1 : 1,
          lengthwise = side < 2
        const t = r(1),
          out = bulge(t) + r(0.08),
          run = r(1) - 0.5
        const x = lengthwise ? s * (w / 2 + out) : run * (w + 2 * out),
          z = lengthwise ? run * (h + 2 * out) : s * (h / 2 + out)
        const post = Math.max(0, Math.cos(run * pergolaBays * Math.PI * 2)) ** 3
        const path = side === 2 && x > -w / 4 - 0.3 && x < 0.3
        const droop = s > 0 && !path ? 0.5 * post : 0
        place(
          i,
          x,
          z,
          rim(t) + 0.05 - t * droop,
          (lengthwise ? 0 : Math.PI / 2) + (s < 0 ? Math.PI : 0) + r(2.8) - 1.4,
          0.45 + r(1.1) + t * 0.4,
          0.26 + r(0.14),
          2.12 - droop
        )
      }
      for (let i = 0; i < 760; i++) {
        // Some hang from the sheet between the rafters. Most of the rest lie
        // low over its outer metre and point outwards. A few stand up.
        const hung = i % 8 === 0,
          band = !hung && i % 8 !== 1,
          upright = i % 32 === 1
        const inset = r(1),
          side = Math.floor(r(4)),
          s = side % 2 ? -1 : 1,
          lengthwise = side < 2
        const [u, v] = [r(1) - 0.5, r(1) - 0.5]
        const x = band && lengthwise ? s * (w / 2 + 0.1 - inset) : u * (w + 0.2),
          z = band && !lengthwise ? s * (h / 2 + 0.1 - inset) : v * (h + 0.2)
        const edge = Math.min(w / 2 - Math.abs(x), h / 2 - Math.abs(z))
        place(
          i,
          x,
          z,
          rim(0) - sink(edge) + (hung ? -0.03 : 0.03 + r(0.05)),
          band ? (lengthwise ? 0 : Math.PI / 2) + (s < 0 ? Math.PI : 0) + r(1.6) - 0.8 : r(Math.PI * 2),
          hung ? 0.5 + r(0.7) : upright ? -0.4 - r(0.5) : r(0.25) - 0.05,
          0.26 + r(0.08),
          2.6
        )
      }
    })
  })
  for (const [p, q] of lattice) {
    const bay = length(p, q),
      turn = Math.atan2(p[1] - q[1], q[0] - p[0])
    k.at(...flat(along(p, q, 0.5)), turn, () => {
      for (const y of [0.09, 1.04]) k.box(0, y, 0, bay, 0.06, 0.05, '#8a6845')
      // Flat diagonal laths clipped to the panel in two directions.
      const span = 0.9,
        pitch = 0.15
      absolute(k, () => {
        for (let u = -bay / 2 - span + pitch; u < bay / 2; u += pitch) {
          const lo = Math.max(u, -bay / 2),
            hi = Math.min(u + span, bay / 2)
          if (hi - lo < 0.04) continue
          for (const side of [-1, 1]) {
            const at = (x: number, y: number): Point => [
              side * x,
              k.ground(side * x, 0) + 0.115 + x - u + y,
              side * 0.008,
            ]
            const tint = side < 0 ? '#9a7650' : '#8c6a47'
            k.tri(at(lo, -0.024), at(hi, -0.024), at(hi, 0.024), tint)
            k.tri(at(lo, -0.024), at(hi, 0.024), at(lo, 0.024), tint)
          }
        }
      })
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
