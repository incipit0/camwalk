import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { boundarySpan } from './boundarySpan'
import { planFlats } from './estatePlan'
import { toWorld } from './homePlan'

// Everything that stands on the ground beside the hall, the pub, the flats and
// the shops around Lichfield Road. The models draw from these places and
// navigation takes its solids from `lichfieldFurniture`, so keep drawing code
// out of here. Homes and their gardens bring their own solids.

const site = (id: string) => region.buildings.find((b) => b.id === id)!
const length = ([a, b]: Vec2, [c, d]: Vec2) => Math.hypot(c - a, d - b)

type Solid = ReturnType<typeof boundarySpan> & { id: string; height: number }
export const lichfieldFurniture: Solid[] = []
function guard(id: string, a: Vec2, b: Vec2, depth: number | 'square', height: number) {
  lichfieldFurniture.push({ ...boundarySpan(a, b, depth), id, height })
}
/** Map position in the frame of a wall seen from outside, as in `along` of wallFrame.ts. */
function wallPoint(id: string, edge: number) {
  const { points } = site(id)
  const a = points[edge],
    b = points[(edge + 1) % points.length]
  const d = length(a, b),
    dx = (b[0] - a[0]) / d,
    dz = (b[1] - a[1]) / d
  return (x: number, z: number): Vec2 => [a[0] + x * dx - z * dz, a[1] + x * dz + z * dx]
}
/** Middle of a round thing with its radius. */
function round(id: string, [x, z]: Vec2, r: number, height: number) {
  guard(id, [x - r, z], [x + r, z], 'square', height)
}

export const hallId = 'w172660675',
  annexeId = 'w172660704',
  pubId = 'w172791781',
  shopsId = 'r10326739'

/** Clipped shrubs beside both doors of the hall: place, radius, height and seed. */
export const shrubs: [x: number, z: number, r: number, h: number, seed: number][] = [
  [2371.9, 1621.9, 0.62, 0.95, 3],
  [2371.3, 1620.4, 0.6, 0.9, 5],
  [2360.7, 1631.9, 0.6, 1.25, 7],
  [2357.9, 1626.7, 0.55, 0.75, 9],
]
for (const [i, [x, z, r, h]] of shrubs.entries()) round(hallId + '-shrub-' + i, [x, z], r * 0.85, h)

/**
 * Beside the road in front of the hall: middle, width along the road and height. The map has the
 * pillar box. The others stand in a row with it in the photograph of March 2024.
 */
export const roadside: { kind: 'pillar' | 'bin' | 'grey' | 'green'; at: Vec2; wide: number; high: number }[] = [
  { kind: 'pillar', at: [2349.4, 1631.1], wide: 0.5, high: 1.42 },
  { kind: 'bin', at: [2350.6, 1632.6], wide: 0.5, high: 0.95 },
  { kind: 'grey', at: [2351.8, 1634.2], wide: 0.84, high: 0.86 },
  { kind: 'green', at: [2352.9, 1635.6], wide: 0.6, high: 1 },
]
/** Turn from the map's X axis to the side of these things which faces the road. */
export const roadsideYaw = Math.atan2(-0.762, 0.648)
for (const {
  kind,
  at: [x, z],
  wide,
  high,
} of roadside) {
  const [u, v] = [(0.648 * wide) / 2, (0.762 * wide) / 2]
  guard(hallId + '-' + kind, [x - u, z - v], [x + u, z + v], kind === 'green' ? 0.42 : 0.5, high)
}
/** Birches on the lawns there with their heights, read off the same photograph to about 2 m. */
export const birches: [at: Vec2, height: number][] = [
  [[2356, 1626.6], 6],
  [[2341.5, 1642.6], 9],
  [[2343.2, 1650.8], 9.5],
]
for (const [i, [at]] of birches.entries()) round(hallId + '-birch-' + i, at, 0.15, 1.7)

/** Hedge under the windows of the building beside the hall. */
export const annexeHedge = { a: [2366.35, 1603.2] as Vec2, b: [2370.3, 1610.55] as Vec2, h: 1.02, deep: 0.75 }
guard(annexeId + '-hedge', annexeHedge.a, annexeHedge.b, annexeHedge.deep, annexeHedge.h)

/** Bins at its south end, in metres from the left end of that wall. */
export const bins: Vec2[] = [
  [0.5, 0.62],
  [1.12, 0.7],
  [1.05, 1.5],
]
const southEnd = wallPoint(annexeId, 0)
for (const [i, [x, z]] of bins.entries())
  guard(annexeId + '-bin-' + i, southEnd(x - 0.285, z), southEnd(x + 0.285, z), 0.66, 1.05)

/** Landing at its door and the ramp past the corner, from the left end of the entrance wall. */
export const ramp = { from: 10.84, foot: 13.39, far: 16.04, out: 1.42, floor: 0.32, rail: 0.95, end: 14.54 }
{
  const { from, foot, far, out, floor, rail, end } = ramp
  const at = wallPoint(annexeId, 3)
  const slab = (id: string, l: number, r: number, height: number) =>
    guard(annexeId + '-' + id, at(l, out / 2), at(r, out / 2), out, height)
  slab('landing', from, foot, floor)
  // The slope as low steps. A walker takes each in his stride.
  const steps = 4,
    each = (far - foot) / steps
  for (let i = 0; i < steps; i++)
    slab('ramp-' + i, foot + i * each, foot + (i + 1) * each, floor * (1 - (i + 0.5) / steps))
  const line = (id: string, a: Vec2, b: Vec2, height: number) =>
    guard(annexeId + '-rail-' + id, at(...a), at(...b), 0.1, height)
  line('end', [from + 0.06, 0.12], [from + 0.06, out], floor + rail)
  line('landing', [from, out - 0.06], [foot, out - 0.06], floor + rail)
  line('ramp', [foot, out - 0.06], [far - 0.1, out - 0.06], floor / 2 + rail)
  line('corner', [end + 0.1, 0.06], [far - 0.1, 0.06], floor / 2 + rail)
}

/** Planters of the pub, from the left end of its front: middle, length and whether they stand across it. */
export const planters: { at: Vec2; long: number; across?: true }[] = [
  { at: [0.05, -5.2], long: 2.7, across: true },
  { at: [2.1, -2.1], long: 2.5 },
]
const pubFront = wallPoint(pubId, 2)
for (const [
  i,
  {
    at: [x, z],
    long,
    across,
  },
] of planters.entries()) {
  const [u, v] = across ? [0, long / 2] : [long / 2, 0]
  guard(pubId + '-planter-' + i, pubFront(x - u, z - v), pubFront(x + u, z + v), 0.66, 0.8)
}

/** Evenly spaced points on a curve through its first and last control point. */
export function curve([p0, p1, p2, p3]: [Vec2, Vec2, Vec2, Vec2], pieces: number): Vec2[] {
  const at = (t: number): Vec2 => {
    const s = 1 - t
    const part = (i: 0 | 1) => s ** 3 * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t ** 3 * p3[i]
    return [part(0), part(1)]
  }
  const fine = Array.from({ length: 241 }, (_, i) => at(i / 240))
  const run = [0]
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + length(fine[i - 1], fine[i]))
  const total = run[240]
  return Array.from({ length: pieces + 1 }, (_, n) => {
    if (!n) return p0
    if (n === pieces) return p3
    const target = (total * n) / pieces
    const i = run.findIndex((d) => d >= target)
    const f = (target - run[i - 1]) / (run[i] - run[i - 1])
    const [a, b] = [fine[i - 1], fine[i]]
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  })
}
/** Move every point of a line towards the inside, or outwards for a negative distance. */
export function inset(path: Vec2[], by: number): Vec2[] {
  return path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)]
    const d = length(a, b)
    return [p[0] - ((a[1] - b[1]) / d) * by, p[1] - ((b[0] - a[0]) / d) * by]
  })
}
/** Length of the straight shopfront at Adkins Corner and the control points of the bend after it. */
export const straight = 17.4
const shopFront = wallPoint(shopsId, 7)
const [endX, endZ] = site(shopsId).points[2]
export const bend: Parameters<typeof curve>[0] = [
  shopFront(straight, 0),
  shopFront(straight + 3.2, 0),
  [endX - 2.58, endZ - 1.53],
  [endX, endZ],
]
const kerb = inset(curve(bend, 8), -2.1)
export const bollards: Vec2[] = [1, 3, 5, 7].map((i) => kerb[i])
for (const [i, at] of bollards.entries()) round(shopsId + '-bollard-' + i, at, 0.075, 1.01)

/** Ramp to the kitchen door at the back of 161–171, in metres from the free corner of that wall. */
export const kitchenRamp = {
  door: 2.7,
  landing: [2.05, 3.55] as Vec2,
  foot: -0.35,
  out: 1.3,
  floor: 0.16,
  rail: 0.95,
}
{
  const { frame, bar } = planFlats(site('w173044313'), 10, -1)
  const [, , [u, v], [far, back]] = bar
  const long = length([u, v], [far, back]),
    du = (u - far) / long,
    dv = (v - back) / long
  const at = (d: number, out: number): Vec2 =>
    toWorld(frame, [far + d * du - out * dv, back + d * dv + out * du])
  const { landing, foot, out, floor, rail } = kitchenRamp
  const id = 'w173044313-door-'
  const slab = (label: string, from: number, to: number, height: number) =>
    guard(id + label, at(from, out / 2), at(to, out / 2), out, height)
  const middle = (landing[0] + foot) / 2
  slab('step', ...landing, floor)
  slab('upper', middle, landing[0], floor * 0.75)
  slab('lower', foot, middle, floor * 0.25)
  guard(id + 'rail', at(foot, out - 0.05), at(landing[1], out - 0.05), 0.1, floor + rail)
  guard(id + 'end', at(landing[1] - 0.05, 0.12), at(landing[1] - 0.05, out), 0.1, floor + rail)
}

/** Clipped hedge between the stair side of the same flats and the road. */
export const flatsHedge = { a: [2358.1, 1641.4] as Vec2, b: [2356.3, 1649.2] as Vec2, h: 1.3, deep: 2.6 }
guard('w173044313-hedge', flatsHedge.a, flatsHedge.b, flatsHedge.deep, flatsHedge.h)

/** Another one between the kitchen side and the garages, with one round back. */
export const garageHedge = { at: [2380.1, 1636.4] as Vec2, long: 4.2, deep: 1.7, h: 1.55, turn: 0.24 }
{
  const {
    at: [x, z],
    long,
    deep,
    h,
    turn,
  } = garageHedge
  const [u, v] = [(Math.cos(turn) * long) / 2, (Math.sin(turn) * long) / 2]
  guard('w173044313-hedge-2', [x - u, z - v], [x + u, z + v], deep - 0.1, h)
}

/**
 * Tarmac in front of the two rows of garages, as convex pieces. The council's site plan has the
 * court of the south row with its lane to the archway under 301 and 309. The model lacks that
 * archway. No plan covers the north row. Its court is an estimate and its way in is unknown.
 */
export const courts: { north: Vec2[][]; south: Vec2[][] } = {
  north: [
    [
      [2381.2, 1641.8],
      [2395, 1645.2],
      [2393.6, 1651],
      [2379.8, 1647.6],
    ],
  ],
  south: [
    [
      [2339.6, 1834.8],
      [2342.5, 1826.3],
      [2360, 1826.4],
      [2357.7, 1837.1],
      [2352.9, 1837.8],
    ],
    [
      [2346.6, 1826.4],
      [2348, 1821.2],
      [2349.9, 1817.1],
      [2361.6, 1819.6],
      [2360, 1826.4],
    ],
    [
      [2329.4, 1816.4],
      [2329.4, 1813.1],
      [2349.9, 1817.1],
      [2348, 1821.2],
    ],
  ],
}

/** Slatted screen at the corner of the flats on the bend, past the rear end of the gable. */
export const screen = { from: 0.02, to: 0.46, back: 0.06, height: 1.7 }
export const screenBlock = { id: 'w173044319', edge: 12, flight: -1 as const }
{
  const { id, edge, flight } = screenBlock
  const { frame, bar } = planFlats(site(id), edge, flight)
  const [, p, q] = bar
  const d = length(p, q),
    du = (q[0] - p[0]) / d,
    dv = (q[1] - p[1]) / d
  const at = (t: number): Vec2 =>
    toWorld(frame, [q[0] + t * du - screen.back * dv, q[1] + t * dv + screen.back * du])
  guard(id + '-screen', at(screen.from), at(screen.to), 0.1, screen.height)
}
