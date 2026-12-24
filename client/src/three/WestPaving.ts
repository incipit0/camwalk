import { city, type Vec2 } from '../geo'
import { rigid, type Kit } from './kit'
import { terrainHeight } from '@camwalk/shared'
import { pavementEdge } from './pavementEdge'
import { roadStencil } from './roadStencil'
import { coursing, surfaceCover } from './Stonework'
import { channels, hostelApproach, lanterns, rails } from './causeway'
import { causewayRails } from './terrainRails'
import { length, streetAxes, yawOf } from './streetPlan'
import { trinityBin } from './TrinityFurniture'
import { touringCoach } from './QueensRoadCoach'

// Sections at the Backs. Widths and colours are visual estimates.
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf
// https://www.greatercambridgeplanning.org/media/lcuasgyd/queen-s-road.pdf
const avenues = ['w12373797', 'w166155996', 'w218221811']
const east = ['w1243707570', 'w143623494']
const west = 'w143623495',
  shared = 'w80993449',
  burrell = 'w42691276'
const road = ['w3792612', 'w862944906', 'w1215347038', 'w53601936']
const westAccess = 'w1311373549'
export const westWays = new Set([...avenues, ...east, west, shared, burrell, westAccess, 'w910639178'])
export const backsRoad = new Set(road)
export const westRoad = 'w143475565'
const points = (id: string) => city.roads.find((f) => f.id === id)!.points
const iron = 'metal:#373d39',
  pale = 'metal:#b2b3ac'
const footway = 'asphalt:#948e84'
type Corner = (offset: number, y: number) => [number, number, number]

// The east kerb opens out for the coach drop-off at Queens' Green. At
// the October 2024 w11 panorama the north end lines up with the change
// in bearing. The southern taper beyond the parked coaches is estimated.
export function greenKerb(edge: Corner, z: number): Corner {
  return z >= 156 && z <= 284 ? (v, y) => edge(v + 2.09, y) : edge
}
export function coachBay(a: Corner, b: Corner) {
  const z = (a(0, 0)[2] + b(0, 0)[2]) / 2
  return z > 156 && z < 282
}

function standMarkings(k: Kit, a: Corner, b: Corner) {
  const width = 2.61
  const [x, , z] = a(-width, 0),
    [X, , Z] = b(-width, 0)
  const d = Math.hypot(X - x, Z - z),
    n = Math.round(d / 1.29),
    white = 'marking:#aba99e'
  k.at(x, 0, z, Math.atan2(z - Z, X - x), () => {
    for (let i = 0; i < n; i++) k.box(((i + 0.5) * d) / n, -0.003, 0, 0.58, 0.008, 0.058, white)
    // The east verge is traversed from south to north.
    for (const u of [0, d]) {
      if (u === d ? Z > 160 : z < 279) continue
      for (let i = 0; i < 3; i++) k.box(u, -0.003, 0.21 + i * 1.03, 0.063, 0.008, 0.46, white)
    }
  })
}

export function westVerge(k: Kit, id: string, a: Corner, b: Corner, side: number) {
  const westSt = id === westRoad
  const south = id === 'w53601936'
  function band(l: number, r: number, y: number, c: string, h = y) {
    k.tri(a(l, y), a(r, h), b(r, h), c)
    k.tri(a(l, y), b(r, h), b(l, y), c)
  }
  // The western shared use path follows its own mapped line north of
  // West Road. South of the junction the pavement hugs the boundary.
  if (westSt || south) {
    band(0.135, westSt ? 3.24 : side === -1 ? 1.992 : 2.32, 0.043, footway, 0.009)
    if (south && side === -1) {
      band(1.992, 11, -0.028, 'grass:#919e60')
      if (coachBay(a, b)) standMarkings(k, a, b)
    }
  } else {
    band(0.135, 11, -0.028, 'grass:#919e60')
    if (side === -1) band(2.94, 4.83, -0.017, 'asphalt:#b8ad96')
  }
  const backs = id === 'w862944906' || id === 'w1215347038'
  // The rails run on the carriageway side of the lamp bases, never
  // through the standard. See the Queen's Road appraisal, pages 1–2.
  const setback = south ? 2.02 : backs && side === 1 ? 0.291 : 0.38
  const p = a(setback, 0),
    q = b(setback, 0)
  const dx = q[0] - p[0],
    dz = q[2] - p[2],
    d = Math.hypot(dx, dz)
  if (d < 2 || westSt) return
  // October 2024. Fallen leaves collect on the road side of the kerb
  // and along the edge of the shared path below the tree belt.
  if ((backs || south) && d > 9) {
    const u = (p[2] + side * 10.3) / 9.81,
      v = u + d / 9.81
    const walk = south && side === 1
    const l = walk ? a(2.18, 0.016) : a(-0.067, 0.004),
      r = walk ? a(1.17, 0.033) : a(-0.92, 0.004),
      t = walk ? b(2.18, 0.016) : b(-0.067, 0.004),
      s = walk ? b(1.17, 0.033) : b(-0.92, 0.004)
    k.tri(l, r, s, 'litter:#ddd4c0', [
      [u, 1],
      [u, 0],
      [v, 0],
    ])
    k.tri(l, s, t, 'litter:#ddd4c0', [
      [u, 1],
      [v, 0],
      [v, 1],
    ])
    if (backs && side === 1 && p[2] > -93 && q[2] < 89) {
      // Beneath the trees the leaves also collect at the base of the
      // timber. Drift towards the footway as the verge widens to the south.
      const h = -0.022,
        outer = (z: number) => 0.56 + 0.62 * Math.max(0, Math.min(1, (z + 65) / 126))
      const A = a(0.228, h),
        B = a(outer(p[2]), h),
        C = b(outer(q[2]), h),
        D = b(0.228, h)
      k.tri(A, B, C, 'litter:#c8ae7d', [
        [u, 1],
        [u, 0],
        [v, 0],
      ])
      k.tri(A, C, D, 'litter:#c8ae7d', [
        [u, 1],
        [v, 0],
        [v, 1],
      ])
    }
  }
  if (south && side === 1) return
  const yaw = Math.atan2(-dz, dx)
  // Low wooden verge rail, broken around the toucan crossing and drives.
  k.at(p[0], 0, p[2], yaw, () => {
    const n = Math.ceil(d / 2.62)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        z = p[2] + dz * t
      if (
        Math.abs(z + 195) < 5 ||
        Math.abs(z - 84) < 3.2 ||
        Math.abs(z + 317) < 6 ||
        Math.abs(z + 99) < 4 ||
        (z > 102 && z < 120) ||
        (side === 1 && z < -167)
      )
        continue
      if (south) {
        // Keep an opening at the path across the Green (w1217153782).
        if (Math.abs(z - 237.3) < 2.2) continue
        k.cyl((d * i) / n, 0.201, 0, 0.052, 0.06, 0.551, iron, 7)
        k.box(d * t, 0.397, 0, d / n + 0.011, 0.041, 0.041, iron)
        continue
      }
      if (backs && z > -91 && z < 102) {
        // Square weathered posts and a single through-bolted horizontal
        // rail. Keep its top just below the projecting post heads.
        const x = (d * i) / n,
          weathered = side === 1 && z > 37,
          tint = (
            weathered
              ? ['wood:#645339', 'wood:#736349', 'wood:#725d45']
              : ['wood:#988a71', 'wood:#8f8268', 'wood:#94866a']
          )[i % 3]
        const head = (j: number) => (weathered ? 0.37 + 0.051 * Math.sin(1.27 * j) : 0.386)
        const y = head(i),
          rise = head(i + 1) - y
        k.box(d * t, y + rise / 2, 0, d / n - 0.002, 0.118, 0.052, tint, 0, 0, Math.atan2(rise, d / n))
        k.box(x, (y + 0.084) / 2, -0.074, 0.106, y + 0.179, 0.104, weathered ? tint : 'wood:#a29477')
        k.box(x, y + 0.124, -0.074, 0.107, 0.018, 0.105, 'wood:#a49179', -0.111)
        k.box(x, 0.025, -0.074, 0.109, 0.118, 0.107, 'wood:#625e45')
        k.cyl(x, y, 0.028, 0.017, 0.017, 0.008, 'metal:#6b6760', 8, Math.PI / 2)
        continue
      }
      const tint = 'wood:#726553'
      k.box(d * t, 0.374, 0, d / n + 0.012, 0.093, 0.049, tint)
      k.box((d * i) / n, 0.233, -0.04, 0.101, 0.58, 0.101, 'wood:#81735c')
    }
  })
}
// Surveyed crossing centres are OSM nodes 104567 and 1613189230.
// Geograph 712532, facing west, shows the separate pedestrian + two
// cycle lanes. Only the pedestrian side carries the L-shaped tactile.
const signals = [
  { x: -425.57, z: -194.92, angle: 0.092, half: 3.2, toucan: true },
  { x: -379.82, z: 83.85, angle: 0.225, half: 1.2, toucan: false },
]
type Signal = (typeof signals)[number]
function poles({ half, toucan }: Signal) {
  return toucan ? [-half - 0.18, 0, half + 0.18] : [-half - 0.21, half + 0.21]
}
export const westFurniture: { pos: Vec2; r: number; h: number; routePad?: number }[] = [
  { pos: [-386.4, 107.78], r: 0.058, h: 3.11 },
]
// West Road approach. The iron fence behind the path is visible between
// trees. Leave the mapped side paths w772943392 and w1311373549 open.
const parkRail: [Vec2, Vec2][] = [
  [
    [-399.88, 39.2],
    [-392.12, 74.46],
  ],
  [
    [-391.56, 76.96],
    [-388.12, 92.32],
  ],
]
for (const [a, b] of parkRail) {
  const n = Math.ceil(length(a, b) / 0.638)
  for (let i = 0; i <= n; i++) {
    westFurniture.push({
      pos: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n],
      r: 0.102,
      h: 1.084,
    })
  }
}

function parkFence(k: Kit) {
  for (const [a, b] of parkRail) {
    const w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const n = Math.ceil(w / 2.11)
      for (let i = 0; i <= n; i++) {
        const x = (w * i) / n
        k.box(x, 0.512, 0, 0.053, 1.133, 0.053, iron)
        k.box(x, 1.073, 0, 0.064, 0.023, 0.064, iron)
      }
      for (const y of [0.18, 0.451, 0.727, 1.016]) k.box(w / 2, y, 0, w, 0.027, 0.023, iron)
    })
  }
}
const roadAxis = road.flatMap((id, i) => points(id).slice(i ? 1 : 0))
// Southbound vehicle and recycling points on the park side. Offsets
// follow the road segments so the walking line and park entrance stay free.
function parallelToRoad(z: number, inset: number) {
  const line = points('w53601936')
  const i = line.findIndex(([, v]) => v > z)
  const [x0, z0] = line[i - 1],
    [x1, z1] = line[i]
  const yaw = Math.atan2(x1 - x0, z1 - z0)
  const pos: Vec2 = [x0 + ((x1 - x0) * (z - z0)) / (z1 - z0) + inset / Math.cos(yaw), z]
  return { pos, yaw }
}
const bins = [153.27, 154.02, 239.26, 240.05, 240.84, 241.63].map((z) => parallelToRoad(z, 8.26))
for (const { pos } of bins) westFurniture.push({ pos, r: 0.349, h: 1.12 })
const coach = parallelToRoad(220.21, 4.62)
for (let i = -5; i <= 5; i++) {
  const [x, z] = coach.pos
  westFurniture.push({
    pos: [x + i * 0.964 * Math.sin(coach.yaw), z + i * 0.964 * Math.cos(coach.yaw)],
    r: 1.279,
    h: 3.55,
  })
}
for (const pos of lanterns) westFurniture.push({ pos, r: 0.123, h: 4.05 })
const lit: { x: number; z: number; yaw: number }[] = []
let travelled = 0
for (let i = 1; i < roadAxis.length; i++) {
  const a = roadAxis[i - 1],
    b = roadAxis[i],
    d = length(a, b),
    yaw = yawOf(a, b)
  for (let j = Math.ceil(travelled / 33) * 33; j < travelled + d; j += 33) {
    const u = j - travelled,
      x = a[0] + ((b[0] - a[0]) * u) / d + 4.47 * Math.sin(yaw),
      z = a[1] + ((b[1] - a[1]) * u) / d + 4.47 * Math.cos(yaw)
    if (Math.abs(z + 195) < 4 || Math.abs(z - 109) < 9 || Math.abs(z - 84) < 6 || z < -407 || z > 318) continue
    const lamp = z > 202 && z < 235 ? parallelToRoad(221.43, 6.63) : null
    // The path-side standards are inferred, not surveyed OSM points.
    // Leave a gap at the painted clearway plate instead of letting the
    // post cover the path at the south end of the long straight.
    const clearway = z > 24 && z < 31
    const pos: Vec2 = lamp?.pos ?? (clearway ? [x - 1.9 * Math.cos(yaw), z + 1.9 * Math.sin(yaw)] : [x, z])
    lit.push({ x: pos[0], z: pos[1], yaw: lamp ? yaw + Math.PI : yaw })
    const slim = pos[1] > -90 && pos[1] < 104
    westFurniture.push({ pos, r: slim ? 0.112 : 0.156, h: slim ? 8.39 : 6.8 })
  }
  travelled += d
}
for (const c of signals) {
  const { x, z, angle, half, toucan } = c
  for (const s of [-1, 1]) {
    for (const v of [...poles(c), ...(toucan ? [-half / 2, half / 2] : [])]) {
      const bollard = Math.abs(v) === half / 2
      const u = (bollard ? 4.51 : 4.34) * s
      westFurniture.push({
        pos: [x + u * Math.cos(angle) + v * Math.sin(angle), z - u * Math.sin(angle) + v * Math.cos(angle)],
        r: bollard ? 0.101 : 0.078,
        h: bollard ? 0.99 : 3.69,
        // Fit the 1.2 m route grid on the east side of Queen's Road.
        // Keep a cell open on either side of the toucan's centre post.
        // At Queens' Green keep the turn inside the signals off the grass.
        routePad: s > 0 ? (toucan ? 0.6 : 1) : undefined,
      })
    }
  }
}
// Both ends of each signal crossing have a short dropped kerb. Cut the
// existing stone profile along its own mitres, including the bevel. The
// 15 mm lift and 0.9 m transition here are estimates below LiDAR resolution.
export function crossingKerb(
  from: Vec2,
  to: Vec2,
  a: Corner,
  b: Corner,
  rim: (a: Corner, b: Corner, p: number, q: number) => void
) {
  const signal = ([x, z]: Vec2) => signals.find((s) => x === s.x && z === s.z)
  const start = signal(from)
  const crossing = start ?? signal(to)
  if (!crossing) return false
  const span = length(from, to)
  function cut(distance: number): Corner {
    const t = start ? distance / span : 1 - distance / span
    return (offset, y) => {
      const [x, , z] = a(offset, y),
        [X, , Z] = b(offset, y)
      return [x + t * (X - x), y, z + t * (Z - z)]
    }
  }
  const low = cut(crossing.half + 0.12),
    high = cut(crossing.half + 1.02)
  if (start) {
    rim(a, low, 0.015, 0.015)
    rim(low, high, 0.015, 0.046)
    rim(high, b, 0.046, 0.046)
  } else {
    rim(a, high, 0.046, 0.046)
    rim(high, low, 0.046, 0.015)
    rim(low, b, 0.015, 0.015)
  }
  return true
}

type Point = [number, number, number]
const thermoplastic = 'marking:#d9d8c9'
const platform = 0.022
const paint = platform + 0.002
const padDepth = (c: Signal, s: number) => (c.toucan ? (s > 0 ? 4.8 : 2.8) : 1.6)

// Keep the walking surface in world coordinates. Both the pavement
// sampler and the renderer then follow the terrain under the whole pad.
function waitingArea(k: Kit, s: number, c: Signal) {
  const { x, z, angle, half, toucan } = c
  const cos = Math.cos(angle),
    sin = Math.sin(angle)
  const centre = (u: number): Vec2 => [x + s * u * cos, z - s * u * sin]
  const edge = ([X, Z]: Vec2, v: number, y: number): Point => [X + v * sin, y, Z + v * cos]
  // The eastern lanes turn away from the crossing. Meet the next surveyed
  // node instead of extending a straight spur past the turn. On the west
  // overlap Burrell's Walk or finish within the parallel shared path.
  const join = s > 0 ? (toucan ? hostelApproach[1] : points('w910639178')[1]) : centre(toucan ? 9.4 : 6.4)
  const width = toucan ? 1.69 : 1.02
  // Queens’ Green has a flush path. Ease down to the terrain datum
  // there and clear the slightly raised asphalt at the other three ends.
  const lift = toucan ? 0.02 : s < 0 ? 0.016 : 0
  const end = centre(4 + padDepth(c, s))
  const row = (side: number) => [
    edge(centre(4), side * half, platform),
    edge(end, side * half, platform),
    edge(join, side * width, lift),
  ]
  const a = row(-s),
    b = row(s)
  for (let i = 0; i < 2; i++) {
    const tint = i ? 'asphalt:#aca292' : 'asphalt:#aaa193'
    k.tri(a[i], b[i], b[i + 1], tint)
    k.tri(a[i], b[i + 1], a[i + 1], tint)
    pavementEdge(k, a[i], a[i + 1], tint)
    pavementEdge(k, b[i + 1], b[i], tint)
  }
  pavementEdge(k, b[0], a[0], footway)
  pavementEdge(k, a[2], b[2], footway)
}

// The tactile shader uses a separate UV square for each slab. Preserve
// those edges when a slab straddles a change of gradient.
function tactile(k: Kit, x: number, z: number, color: string) {
  const y = platform + 0.003,
    r = 0.198
  const a: Point = [x - r, y, z - r],
    b: Point = [x - r, y, z + r]
  const c: Point = [x + r, y, z + r],
    d: Point = [x + r, y, z - r]
  k.tri(a, b, c, color, [
    [0, 1],
    [0, 0],
    [1, 0],
  ])
  k.tri(a, c, d, color, [
    [0, 1],
    [1, 0],
    [1, 1],
  ])
}

function approach(k: Kit, s: number, c: Signal) {
  const { half, toucan } = c
  const d = padDepth(c, s)
  const side = toucan ? 0 : -half
  for (let j = 0; j < d / 0.4 - 0.01; j++) {
    // A full-width warning mat by the dropped kerb, the stem marks
    // the control position, clear of the two cycle tracks to the north.
    for (let i = 0; i < (j < 2 ? (half - side) / 0.4 : 2); i++)
      tactile(k, (4.2 + j * 0.4) * s, side + 0.2 + i * 0.4, toucan ? 'tactile:#ce8c76' : 'tactile:#d2beaa')
  }
  if (!toucan) return
  for (const z of [0, -1.6]) {
    if (!z) k.box(s * (4 + d / 2), paint, -0.04, d, 0.004, 0.079, thermoplastic)
    else
      for (let j = 0; j < d - 0.6; j += 1.72) k.box(s * (4.49 + j), paint, z, 0.93, 0.004, 0.073, thermoplastic)
  }
  for (const v of [-0.82, -2.4, 1.96]) {
    k.at(s * 5.69, 0, v, v < -1.6 ? 0 : Math.PI, () => roadStencil(k, v < 0, paint))
  }
  for (const z of [-1.6, 1.6]) {
    k.box(s * 4.51, 0.49, z, 0.126, 0.972, 0.147, 'wood:#908a77')
    k.box(s * 4.51, 0.83, z, 0.131, 0.099, 0.151, 'marking:#ded9b7')
    k.box(s * 4.51, 0.967, z, 0.134, 0.035, 0.156, iron)
  }
}
function crossing(k: Kit) {
  // Queen's Road at Burrell's Walk. The red kiosk is beyond the signal,
  // set back at the edge of the woods, rather than in the cycle track.
  for (const c of signals) {
    const { x, z, angle, half } = c
    for (const s of [-1, 1]) waitingArea(k, s, c)
    k.at(x, 0, z, angle, () => {
      for (const s of [-1, 1]) {
        approach(k, s, c)
        for (let j = -10; j <= 10; j++) k.box(0.363 * j, 0.002, s * half, 0.108, 0.008, 0.1, 'marking:#cfcfc6')
        k.box(s * 1.95, 0.003, s * (half + 1.49), 3.73, 0.01, 0.153, 'marking:#dfded3')
        for (const v of poles(c))
          k.at(4.34 * s, 0, v, s === 1 ? 0 : Math.PI, () => {
            k.cyl(0, 1.82, 0, 0.059, 0.075, 3.73, iron)
            k.cyl(0, 0.138, 0, 0.096, 0.108, 0.258, iron)
            // A button box on both sides of the centre post, one on
            // each flank. Pedestrian signal heads face across Queen's Rd.
            for (const u of v === 0 ? [-1, 1] : [-s * Math.sign(v)]) {
              k.at(0, 0, 0, u < 0 ? Math.PI : 0, () => {
                k.box(0, 1.04, 0.15, 0.186, 0.322, 0.21, '#e4b33c')
                k.box(0, 1.04, 0.26, 0.139, 0.246, 0.021, iron)
                k.cyl(0, 0.985, 0.275, 0.034, 0.034, 0.018, pale, 12, Math.PI / 2)
                k.box(0, 1.105, 0.276, 0.091, 0.032, 0.009, '#e5dbb5')
              })
            }
            if (v === 0 || (v > 0 && s < 0) || (v < 0 && s > 0))
              k.at(0, 0, 0, -Math.PI / 2, () => {
                k.box(0, 2.435, 0.144, 0.358, 0.677, 0.205, iron)
                for (const y of [2.282, 2.59]) {
                  k.cyl(0, y, 0.253, 0.124, 0.124, 0.035, '#161d20', 16, Math.PI / 2)
                  k.box(0, y + 0.132, 0.335, 0.267, 0.018, 0.17, iron)
                }
                const lit = '!#d64830'
                k.cyl(0, 2.665, 0.276, 0.021, 0.021, 0.012, lit, 10, Math.PI / 2)
                k.box(0, 2.599, 0.276, 0.049, 0.081, 0.011, lit)
                for (const a of [-1, 1]) {
                  k.box(a * 0.046, 2.601, 0.276, 0.013, 0.074, 0.011, lit)
                  k.box(a * 0.014, 2.528, 0.276, 0.018, 0.067, 0.011, lit)
                }
              })
            if (!v) return
            k.box(0, 2.88, 0.097, 0.487, 1.178, 0.172, iron)
            k.box(0, 2.88, 0.012, 0.516, 1.205, 0.032, pale)
            for (let i = 0; i < 3; i++) {
              const y = 3.22 - 0.34 * i
              k.cyl(0, y, 0.197, 0.127, 0.127, 0.057, iron, 16, Math.PI / 2)
              k.ball(0, y, 0.233, 0.107, 0.107, 0.031, i === 2 ? '!#48ba8b' : i === 1 ? '#443624' : '#522b27')
              k.box(0, y + 0.13, 0.299, 0.285, 0.027, 0.21, iron)
            }
          })
      }
    })
  }
  // The boundary fence turns in alongside Garret Hostel Lane. Leave
  // the crossing paths clear through to the causeway (Geograph 712532).
  k.at(-425.57, 0, -194.92, -0.043, () => {
    for (const s of [-1, 1]) {
      for (const [u, v, w] of [
        [4.37, 3.92, 2.28],
        [12.63, 2.44, 3.62],
        [16.25, 2.44, 3.72],
        [19.97, 2.44, 3.72],
        [23.69, 2.44, 3.72],
      ]) {
        for (const j of [0, 0.5, 1]) k.box(u + j * w, 0.31, s * v, 0.105, 0.73, 0.11, 'wood:#827964')
        k.box(u + w / 2, 0.502, s * (v - 0.076), w, 0.122, 0.057, 'wood:#968869')
      }
    }
    for (let i = 0; i < 12; i++) {
      const d = 0.66 + 0.24 * Math.sin(i)
      k.ball(14.5 + i * 1.068, d - 0.12, -3.4, 0.876, d, 0.827, 'grass:#4e6a39')
      k.ball(14.13 + i * 1.068, d * 0.63, -3.04, 0.743, d * 0.81, 0.56, 'grass:#61783f')
    }
  })
  k.at(-434.07, 0, -200.4, 1.5, () => {
    const red = '#ac231e'
    k.box(0, 1.176, 0, 0.883, 2.41, 0.883, '#272c29')
    k.box(0, 0.169, 0, 0.937, 0.418, 0.937, red)
    k.box(0, 2.26, 0, 0.974, 0.248, 0.974, red)
    k.ball(0, 2.388, 0, 0.639, 0.17, 0.639, red)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        k.sign(0, 2.27, 0.492, 0.819, 0.146, 'TELEPHONE', '#efe8ce', '#282729')
        for (const u of [-0.419, -0.199, 0.199, 0.419]) k.box(u, 1.223, 0.428, 0.049, 1.854, 0.068, red)
        for (let j = 0; j < 9; j++) k.box(0, 0.385 + j * 0.218, 0.447, 0.886, 0.026, 0.039, red)
      })
  })
}
function linework(k: Kit) {
  const route = roadAxis
  let total = 0
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i],
      d = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (let j = Math.ceil((total - 2) / 7) * 7; j < total + d; j += 7) {
        const u = Math.max(0, j - total),
          v = Math.min(d, j - total + 2)
        const z = a[1] + ((b[1] - a[1]) * (u + v) * 0.5) / d
        if (v - u > 0.01 && Math.abs(z + 195) > 22 && Math.abs(z - 109) > 7 && Math.abs(z - 84) > 19)
          k.box(
            (u + v) / 2,
            -0.003,
            0,
            v - u,
            0.007,
            z > 110 ? 0.066 : 0.089,
            z > 110 ? 'marking:#989896' : 'marking:#bcb9ac'
          )
      }
    })
    total += d
  }
  // Follow the road axes either side of each stop bar. The two legs
  // have different bearings at both crossings.
  for (const { x, z, half, toucan } of signals) {
    // The 2024 Queen's Road junction view shows an unmarked run of
    // asphalt south from the lights. Zigzags are present by Burrell's Walk.
    if (!toucan) continue
    const ix = route.findIndex(([X, Z]) => X === x && Z === z)
    for (const s of [-1, 1]) {
      const [X, Z] = route[ix + s]
      k.at(x, 0, z, Math.atan2((X - x) * s, (Z - z) * s), () => {
        for (const a of [-1, 0, 1]) {
          for (let i = 0; i < 8; i++) {
            const slope = (i % 2 ? 1 : -1) * 0.47
            k.box(
              a * 3.39,
              0.001,
              s * (half + 2.73 + i * 2),
              0.088,
              0.007,
              2.016,
              'marking:#cdc9bb',
              0,
              Math.atan2(slope * s, 2)
            )
          }
        }
      })
    }
  }
  for (const { x, z, yaw } of lit) {
    k.at(x, 0, z, yaw, () => {
      if (z > -90 && z < 104) return backsLamp(k, z > 24 && z < 31)
      k.cyl(0, 3.31, 0, 0.055, 0.11, 6.77, pale)
      k.cyl(0, 0.61, 0, 0.14, 0.17, 1.32, pale)
      k.cyl(0, 1.34, 0, 0.108, 0.171, 0.157, pale)
      k.rod(0, 6.62, 0, 0, 6.9, -0.77, 0.039, pale)
      k.ball(0, 6.89, -0.95, 0.166, 0.063, 0.39, iron)
      k.ball(0, 6.846, -0.95, 0.143, 0.039, 0.321, '!#e3d8bb')
    })
  }
}

// Slim pale shaft, short arm and dark flat lantern above the timber
// barrier. The lamp lies between the rail and the shared footway.
function backsLamp(k: Kit, clearway: boolean) {
  const paint = 'enamel:#d2d2c8'
  k.cyl(0, 0.564, 0, 0.092, 0.103, 1.231, paint, 16)
  k.cyl(0, 0.036, 0, 0.105, 0.109, 0.144, 'metal:#8d8c7c', 16)
  k.cyl(0, 1.216, 0, 0.072, 0.092, 0.084, paint, 16)
  k.cyl(0, 4.816, 0, 0.044, 0.072, 7.12, paint, 16)
  k.cyl(0, 8.378, 0, 0.048, 0.049, 0.027, pale)
  // Small flush access door on the footpath side.
  k.box(0, 0.659, 0.085, 0.11, 0.472, 0.012, 'metal:#8e8d82')
  k.box(0, 0.659, 0.092, 0.098, 0.458, 0.009, 'enamel:#bfbfb5')
  for (const y of [0.462, 0.856]) k.cyl(0, y, 0.098, 0.009, 0.009, 0.006, iron, 6, Math.PI / 2)
  k.cyl(0, 7.684, 0, 0.056, 0.056, 0.119, pale)
  k.rod(0, 7.684, 0, 0, 7.859, -1.144, 0.034, paint)
  k.ball(0, 7.849, -1.275, 0.167, 0.075, 0.375, iron)
  k.ball(0, 7.81, -1.284, 0.144, 0.045, 0.329, '!#e1dbc2')
  if (clearway) clearwayPlate(k)
}

function clearwayPlate(k: Kit) {
  // Northbound traffic sees the south face. The lower right of the board
  // was blanked off in the October 2024 panorama at 52.203736, 0.111690.
  for (const y of [2.283, 2.551]) {
    k.cyl(0, y, 0, 0.076, 0.076, 0.03, 'metal:#9a9d97', 14)
    k.box(0.075, y, 0, 0.059, 0.038, 0.055, pale)
  }
  k.at(0.11, 2.417, 0, Math.PI / 2, () => {
    const black = '#28282a',
      yellow = '#f8ce37',
      white = '#efece2'
    const print = { border: false, font: 'Arial, sans-serif', weight: 700, height: 1.043, pixelsPerMetre: 712 }
    // DfT's urban plate uses a single diagonal, unlike a 24-hour clearway.
    // https://assets.publishing.service.gov.uk/media/65e85672dbd12e001176aaa8/urban-clearway.svg
    k.box(0, 0, 0, 0.845, 0.574, 0.026, black)
    k.box(0, 0.099, 0.014, 0.812, 0.338, 0.006, yellow)
    k.cyl(-0.301, 0.166, 0.019, 0.065, 0.065, 0.006, 'enamel:#be312a', 24, Math.PI / 2)
    k.cyl(-0.301, 0.166, 0.022, 0.051, 0.051, 0.004, 'enamel:#175499', 24, Math.PI / 2)
    k.box(-0.301, 0.166, 0.026, 0.111, 0.014, 0.004, 'enamel:#be312a', 0, 0, -Math.PI / 4)
    k.sign(0.109, 0.198, 0.02, 0.434, 0.098, 'URBAN', yellow, black, 0, print)
    k.sign(0.109, 0.099, 0.02, 0.523, 0.098, 'CLEARWAY', yellow, black, 0, print)
    k.sign(0.066, -0.014, 0.02, 0.626, 0.088, 'Monday to Friday', yellow, black, 0, print)
    k.box(-0.141, -0.173, 0.014, 0.531, 0.189, 0.006, white)
    k.sign(-0.141, -0.129, 0.02, 0.231, 0.066, 'am', white, black, 0, print)
    k.sign(-0.141, -0.211, 0.02, 0.48, 0.086, '7.00 - 9.30', white, black, 0, print)
  })
}

export function boundaryBoards(k: Kit, w: number, pickets = false) {
  const n = Math.ceil(w / (pickets ? 0.159 : 0.225))
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    k.box(
      x,
      pickets ? 0.441 : 0.698,
      0,
      w / n - (pickets ? 0.067 : 0.003),
      (pickets ? 0.962 : 1.525) + 0.012 * Math.sin(j * 5),
      0.072,
      ['wood:#7f8159', 'wood:#878563', 'wood:#888462', 'wood:#7b7b55'][j % 4]
    )
  }
  for (const y of [0.23, pickets ? 0.741 : 1.2]) k.box(0, y, 0, w, 0.095, 0.094, 'wood:#787057')
  if (pickets) {
    // Facing north, local -Z is behind the pickets.
    for (let i = 0; i < w / 1.45; i++) {
      const x = -w / 2 + (i + 0.5) * 1.45
      k.ball(x, 0.614, -1.315, 1.88, 0.78 + 0.21 * Math.sin(i), 1.23, i % 3 ? 'grass:#637244' : 'grass:#63794c')
    }
  }
}
function westCorner(k: Kit) {
  k.at(-386.4, 0.02, 107.78, 1.805, () => {
    k.cyl(0, 1.53, 0, 0.036, 0.044, 3.12, iron)
    k.box(0, 2.632, 0, 0.66, 1.05, 0.065, iron)
    k.box(0, 2.632, 0.038, 0.609, 0.985, 0.022, '#ece8d8')
    k.ball(0, 2.77, 0.056, 0.277, 0.277, 0.012, '#a21a18')
    k.ball(0, 2.77, 0.063, 0.218, 0.218, 0.014, '#ece8d8')
    const face = { border: false, height: 1.07, weight: 700, font: 'Arial, sans-serif', pixelsPerMetre: 720 }
    k.sign(0, 2.773, 0.084, 0.325, 0.228, '20', 'transparent', '#262627', 0, face)
    k.sign(0, 2.38, 0.061, 0.462, 0.136, 'ZONE', '#ece8d8', '#262627', 0, face)
  })
  // Notice rail parallel to the north kerb. Leave the walking line at
  // the end of the shared footway open before the corner.
  k.at(-389.58, 0, 107.487, 0.239, () => {
    for (let j = 0; j < 6; j++) k.box(j * 1.64, 0.43, 0, 0.074, 0.975, 0.076, iron)
    for (const y of [0.414, 0.81]) k.box(4.1, y, 0, 8.21, 0.044, 0.042, iron)
    for (let i = 0; i < 19; i++) {
      const y = i % 4 === 0 ? 0.44 : 0.741
      k.box(
        i * 0.44,
        y,
        0.042,
        0.388,
        0.285,
        0.011,
        ['#947348', '#5f8597', '#a25250', '#dbc999', '#263643'][i % 5]
      )
      for (let j = 0; j < 3; j++)
        k.box(i * 0.44, y + 0.087 - j * 0.032, 0.051, 0.245 - j * 0.024, 0.017, 0.005, '#d2c9b4')
    }
  })
}
function hostel(k: Kit) {
  // South bank and college end of the lane have different edge treatments.
  const path = [...points(east[0]), ...points(east[1]).slice(1)]
  path[path.length - 1] = [-82, -229.74]
  coursing(k, path, (a, b, strip) => {
    // The broad cobbled shoulder stops before New Court. The adjoining
    // narrow runs have inset drains, bitumen repairs and faded edge lines.
    const through = a.centre[0] < -194
    if (through) {
      // The narrow apron next to Thornton is bitumen up to the kerb.
      // The separate slip has small worn cobbles along the clunch wall.
      strip(-1.93, 1.93, 0.009, 'asphalt:#aaa394')
      strip(-1.93, -3.517, 0.011, 'cobble:#b5b0a6', 0.019, -1.93, -3.517, 1.44)
      strip(1.93, 2.1, 0.011, 'stone:#999282', 0.05)
      strip(2.1, 3.48, 0.05, 'asphalt:#a69f8e', 0.043)
      return
    }
    const pinch = a.centre[0] > -177
    // Join at the true shoulder width so the edge stripes bend with
    // the road instead of stopping or jumping at the next survey node.
    const left = pinch ? -1.48 : -1.93,
      right = pinch ? 1.74 : 1.93
    const L = b.centre[0] > -177 ? -1.48 : -1.93,
      R = b.centre[0] > -177 ? 1.74 : 1.93
    strip(left, -0.735, 0.009, 'asphalt:#9c9890', 0.009, L, -0.735)
    strip(-0.735, 0.18, 0.009, 'asphalt:#95948d')
    strip(0.18, right, 0.009, 'asphalt:#9d9992', 0.009, 0.18, R)
    for (const s of [-1, 1]) {
      const x = s > 0 ? right : left
      const X = s > 0 ? R : L
      // The painted bend gives way to a pale, flush channel along
      // New Court. The opposite line continues by the library.
      if (pinch && s < 0) {
        strip(x + 0.325, x + 0.281, 0.011, 'asphalt:#78776f', 0.011, X + 0.325, X + 0.281)
        strip(x + 0.281, x - 0.15, 0.012, 'aggregate:#c9c7be', 0.014, X + 0.281, X - 0.15)
        strip(x - 0.15, -3.74, 0.014, 'aggregate:#bdbcb4', 0.024, X - 0.15, -3.74)
        continue
      }
      strip(x, x + s * 0.198, 0.009, 'stone:#958f80', 0.013, X, X + s * 0.198)
      strip(x + s * 0.198, s * 3.74, 0.013, 'york:#c4baaa', 0.027, X + s * 0.198, s * 3.74)
      for (const j of [0.138, 0.264])
        strip(
          x - s * j,
          x - s * (j + 0.047),
          0.012,
          pinch ? 'marking:#a49874' : 'marking:#c0ab73',
          0.012,
          X - s * j,
          X - s * (j + 0.047)
        )
    }
  })
  surfaceCover(k, -142.4, -238.23, 0.009, -0.142)
  hostelCauseway(k)
}

export function hostelCauseway(k: Kit) {
  coursing(k, hostelApproach, (_a, _b, strip, i) => {
    strip(-1.94, 1.94, 0.015, 'asphalt:#bfa998')
    for (const side of [-1, 1]) {
      strip(side * 1.94, side * 2.135, 0.015, 'aggregate:#c8b896', -0.014)
      if (i !== 3) continue
      strip(side * 1.896, side * 1.898, 0.015, 'stone:#948d79', 0.174)
      strip(side * 1.898, side * 2.174, 0.174, 'stone:#b7b098', 0.174)
      strip(side * 2.174, side * 2.176, 0.174, 'stone:#797468', -0.035)
      const [p, q] = rails[side < 0 ? 0 : 1]
      const n = Math.ceil(length(p, q) / 2.23)
      causewayRails(k, p, q, iron)
      for (let j = 0; j <= n; j++) {
        const x = p[0] + ((q[0] - p[0]) * j) / n,
          z = p[1] + ((q[1] - p[1]) * j) / n
        k.cyl(x, 0.477, z, 0.046, 0.058, 1.047, iron)
        k.ball(x, 1.038, z, 0.068, 0.063, 0.068, iron)
        k.box(x, 0.178, z, 0.136, 0.032, 0.121, iron)
        k.cyl(x, 0.21, z, 0.06, 0.071, 0.067, iron)
      }
    }
  })
}
export function westPaving(k: Kit) {
  rigid(k, terrainHeight(...coach.pos), () =>
    k.at(coach.pos[0], -0.008, coach.pos[1], coach.yaw, () => touringCoach(k))
  )
  parkFence(k)
  for (const {
    pos: [x, z],
    yaw,
  } of bins)
    k.at(x, -0.022, z, yaw, () => trinityBin(k))
  // Vegetated land beyond the map boundary should not read as stone plaza.
  const field = 'grass:#858c59'
  k.tri([-650, -0.065, -570], [-650, -0.065, 467], [-292, -0.065, 467], field)
  k.tri([-650, -0.065, -570], [-292, -0.065, 467], [-402, -0.065, -570], field)
  // The shared-use path tapers beside the grass approaching West Road.
  // Keep the surveyed walking line on asphalt as the two axes converge.
  // The east edge is on the positive side of this northbound path.
  const path: Vec2[] = [
    [-380.84, 103.79],
    [-383.9, 92.91],
    [-388.24, 74.75],
    [-392.44, 55.46],
    [-397.87, 29.33],
    [-414.36, -43.93],
    [-423.28, -83.53],
    [-426.62, -92.86],
    ...streetAxes.find((f) => f.id === shared)!.points.slice(5),
  ]
  const shoulder = (i: number) => {
    // Tuck the east edge behind the signals and the first lamp by the kiosk.
    if (i >= 9 && i <= 11) return 1.1
    return [1.38, 1.38, 1.131, 1.116, 1.032, 1.355][i] ?? 1.38
  }
  coursing(k, path, (a, b, strip, i) => {
    if (i === path.length - 2) {
      // Ease down to the regional cycleway at -17 mm over the last 1.5 m.
      // Split at zero so the pavement collector retains the raised half.
      const edge = (side: number, y: number): [number, number, number] => {
        const p = a.point(side * 1.38, y),
          q = b.point(side * 0.5, y),
          t = (0.014 - y) / 0.031
        return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]
      }
      for (const [low, high] of [
        [0, 0.014],
        [-0.017, 0],
      ]) {
        const p = edge(-1, high),
          q = edge(1, high),
          r = edge(1, low),
          s = edge(-1, low)
        k.tri(p, q, r, 'asphalt:#878680')
        k.tri(p, r, s, 'asphalt:#878680')
      }
      return
    }
    const start = shoulder(i),
      end = shoulder(i + 1)
    strip(-1.38, start, 0.014, 'asphalt:#878680', 0.014, -1.38, end)
    if (i >= 1 && i <= 6) {
      // Drop the cut asphalt edge to the verge rather than leave a
      // vertical gap over bare soil. No edging kerb in the road view.
      strip(start, start + 0.045, 0.014, 'asphalt:#6e6d60', -0.016, end, end + 0.045)
      strip(start + 0.045, start + 0.158, -0.016, 'grass:#a29e68', -0.029, end + 0.045, end + 0.158)
      strip(-1.38, -1.431, 0.014, 'asphalt:#706d60', -0.03)
    }
    for (const side of [-1, 1]) {
      const u0 = side < 0 ? -1.38 : start,
        u1 = side < 0 ? -1.38 : end
      const l = a.point(u0, 0.017),
        r = a.point(u0 - side * 0.762, 0.017)
      const t = b.point(u1, 0.017),
        s = b.point(u1 - side * 0.762, 0.017)
      const u = (side * a.along) / 8.7,
        v = (side * b.along) / 8.7
      k.tri(l, r, s, 'litter:#efe4cd', [
        [u, 1],
        [u, 0],
        [v, 0],
      ])
      k.tri(l, s, t, 'litter:#efe4cd', [
        [u, 1],
        [v, 0],
        [v, 1],
      ])
    }
  })
  coursing(k, points(westAccess), (_a, _b, strip) => strip(-0.81, 0.81, 0.011, 'asphalt:#8f8c88'))
  const walk = points(burrell).slice()
  walk[walk.length - 1] = [-429.6, -194.8]
  coursing(k, walk, (_a, _b, strip) => strip(-1.78, 1.78, 0.017, footway))
  const avenue = avenues.flatMap((id, i) => points(id).slice(i ? 1 : 0))
  avenue[0] = [-436.42, -316.47]
  coursing(k, avenue, (a, _b, strip) => {
    // The raised deck in Bridges continues the avenue across the Cam.
    if (a.centre[0] >= -259.67 && a.centre[0] < -239.39) return
    strip(-2.065, 2.065, 0.028, 'asphalt:#958e7e')
    for (const s of [-1, 1]) strip(s * 2.065, s * 2.23, 0.028, 'stone:#98947f', 0.011)
  })
  crossing(k)
  linework(k)
  westCorner(k)
  hostel(k)
  // The causeway is bounded by two mapped drainage channels with low
  // grass banks. The stone coping and rail stand above the water margin.
  for (const line of channels)
    coursing(k, line, (_a, _b, strip) => {
      strip(-0.85, 0.85, -0.012, 'water:#384d3c')
      for (const s of [-1, 1]) {
        strip(0.85 * s, 1.12 * s, -0.012, 'grass:#787e49', 0.091)
        strip(1.12 * s, 1.52 * s, 0.091, 'grass:#81964d', -0.03)
      }
    })
  for (const [x, z] of lanterns)
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 1.639, 0, 0.043, 0.07, 3.28, iron)
      k.cyl(0, 0.393, 0, 0.087, 0.138, 0.79, iron)
      for (const y of [0.12, 0.74, 0.82, 2.93, 3.09, 3.22]) k.cyl(0, y, 0, 0.106, 0.11, 0.058, iron)
      k.rod(-0.249, 2.91, 0, 0.249, 2.91, 0, 0.026, iron)
      k.cyl(0, 3.52, 0, 0.274, 0.159, 0.552, '#e8dfc5', 4)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => k.rod(0, 3.21, 0.151, 0, 3.8, 0.275, 0.017, iron))
      k.cyl(0, 3.889, 0, 0.049, 0.358, 0.173, iron, 4)
      k.ball(0, 4, 0, 0.046, 0.087, 0.046, iron)
    })
}
