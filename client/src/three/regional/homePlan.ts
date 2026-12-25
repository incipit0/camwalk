import { insetCityPoint, withinCity } from '@camwalk/shared'
import { city, type Feature, type Vec2 } from '../../geo'
import { region } from '../../geo/region'
import models from '../../geo/regionalBlockViews.json'
import { foundationLevel } from '../foundations'
import {
  fullBay,
  homeTypes,
  resolve,
  type Bay,
  type HomeChange,
  type HomeOptions,
  type HomeRow,
} from './homeTypes'
import type { Edging, HomeType, Wing, WingRoof } from './homeTypes'
import { porchPosts, postThick } from './homeVillaPlan'
import {
  cutCorner,
  freeBehind,
  outriggerDepth,
  outriggerParts,
  stepsOf,
  yardItems,
  type Obstacle,
} from './homeTerracePlan'
import { studies } from './streetStudies'

// Lay out the suburban homes named in the street files. The walls, roofs and
// gardens are painted from this plan and navigation takes its solids from the
// same place, so keep rendering code out of here.
//
// Every home has its own frame on the ground. U runs along the front from the
// viewer's left and V runs into the house, both in metres from the front left
// corner. The front garden has negative V.
export type Frame = { x: number; z: number; dx: number; dz: number }
/** Height over the datum at a point of the frame: a * u + b * v + c. */
export type Plane = [a: number, b: number, c: number]
export type Cover = {
  from: number
  to: number
  top: number
  joined: boolean
  /** Underside of a wing with an open passage below it. */
  low?: number
  /** Lowest point of the other roof along the stretch. */
  least?: number
}
export type Edge = {
  p: Vec2
  q: Vec2
  face: 'front' | 'right' | 'rear' | 'left'
  /** Along the edge, what already stands against it and how high. */
  covers: Cover[]
  /** Gap to the neighbour at both ends of a party wall. The survey can draw a wedge. */
  seam?: Vec2
  /** Stretch of a party wall in front of a neighbour which stands further back. */
  bare?: Vec2
  /** The corner between the front and a side is cut off here. */
  splay?: true
}
export type Block = {
  ring: Vec2[]
  edges: Edge[]
  planes: Plane[]
  /** Continuation of a tall wing up to the slope of the main roof. */
  over?: { ring: Vec2[]; against: Plane }
  wing?: Exclude<Wing, number | unknown[]>
  /** Where a wing stands. The main block has no place. */
  place?: 'front' | 'rear' | 'left' | 'right'
}
export type PlacedBay = Bay & { centre: number }
export type ItemKind = Exclude<Edging, 'open' | 'none' | 'paved'> | 'screen' | 'bins'
/** A straight piece of garden between two points of the home's frame. */
export type Item = { kind: ItemKind; a: Vec2; b: Vec2; thick: number; height: number; colour?: string }
export type Garden = {
  items: Item[]
  paving: Vec2[][]
  gates: Vec2[]
  left: number
  right: number
  /** Middle of the way from the footway to the front door. */
  path?: Vec2[]
}
export type HomePlan = {
  /** Building ID, with the place in the row for a shared outline. */
  id: string
  site: Feature
  /** Part of the street in front of the home. */
  way: Feature
  seed: number
  type: HomeType
  options: HomeOptions
  frame: Frame
  wide: number
  depth: number
  /** -1 at the left end, 1 at the right end, 0 in the middle. */
  side: -1 | 0 | 1
  door: number
  bay?: PlacedBay
  main: Block
  wings: Block[]
  /** Home or other building against the left and right end of the main roof. */
  joined: [HomePlan | boolean, HomePlan | boolean]
  /** First home under the same unbroken roof. */
  roof: string
  /** Level of the shared roof above the Cam. */
  datum: number
  eaves: number
  ridge: number
  /** Only ever seen from a distance. */
  far: boolean
  garden?: Garden
  /** Rooms named in `add` stand where its outrigger would be. */
  replaced?: true
}

export const toWorld = ({ x, z, dx, dz }: Frame, [u, v]: Vec2): Vec2 => [
  x + u * dx + v * dz,
  z + u * dz - v * dx,
]
export const toLocal = ({ x, z, dx, dz }: Frame, [px, pz]: Vec2): Vec2 => [
  (px - x) * dx + (pz - z) * dz,
  (px - x) * dz - (pz - z) * dx,
]
export const heightAt = ([a, b, c]: Plane, [u, v]: Vec2) => a * u + b * v + c
export const roofHeight = (planes: Plane[], p: Vec2) => Math.min(...planes.map((plane) => heightAt(plane, p)))
/** The same slope seen from another frame. */
function moved([a, b, c]: Plane, from: Frame, to: Frame): Plane {
  const x = a * from.dx + b * from.dz,
    z = a * from.dz - b * from.dx
  const rest = c - x * from.x - z * from.z
  return [x * to.dx + z * to.dz, x * to.dz - z * to.dx, x * to.x + z * to.z + rest]
}
export const area = (ring: Vec2[]) =>
  ring.reduce((s, [u, v], i) => {
    const [a, b] = ring[(i + 1) % ring.length]
    return s + (u * b - a * v) / 2
  }, 0)
/** Keep the part of a ring where the plane is not negative. Outlines lose their needless points as well. */
export const cut = (ring: Vec2[], plane: Plane) => tidy(clip(ring, plane))
/** The exact part, for faces which have to meet without a slit. */
export function clip(ring: Vec2[], plane: Plane): Vec2[] {
  const result: Vec2[] = []
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const s = heightAt(plane, p),
      t = heightAt(plane, q)
    if (s >= -1e-7) result.push(p)
    if ((s < -1e-7 && t > 1e-7) || (s > 1e-7 && t < -1e-7)) {
      const f = s / (s - t)
      result.push([p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])])
    }
  })
  return result.length > 2 && area(result) > 1e-5 ? result : []
}
function tidy(ring: Vec2[]) {
  let result = ring.filter((p, i) => {
    const q = ring[(i + 1) % ring.length]
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02
  })
  // Drop survey points on a straight run. They only add seams.
  result = result.filter((p, i) => {
    const a = result[(i + result.length - 1) % result.length],
      b = result[(i + 1) % result.length]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return d < 0.02 || Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / d > 0.012
  })
  return result.length > 2 && area(result) > 0.05 ? result : []
}
export const bounds = (ring: Vec2[]) => ({
  u0: Math.min(...ring.map((p) => p[0])),
  u1: Math.max(...ring.map((p) => p[0])),
  v0: Math.min(...ring.map((p) => p[1])),
  v1: Math.max(...ring.map((p) => p[1])),
})
function crossings(ring: Vec2[], v: number) {
  const hits: number[] = []
  ring.forEach(([u, s], i) => {
    const [a, t] = ring[(i + 1) % ring.length]
    if (s > v !== t > v) hits.push(u + ((v - s) / (t - s)) * (a - u))
  })
  return hits.sort((a, b) => a - b)
}
function acrossAt(ring: Vec2[], v: number) {
  const hits = crossings(ring, v)
  let total = 0
  for (let i = 1; i < hits.length; i += 2) total += hits[i] - hits[i - 1]
  return total
}
const median = (list: number[]) => list.slice().sort((a, b) => a - b)[Math.floor((list.length - 1) / 2)]

// Conservative half widths for keeping gardens clear of mapped ways. They
// include the modelled footway only for the street in front of the home.
function halfWidth({ tags }: Feature) {
  const explicit = Number.parseFloat(tags.width)
  if (explicit > 0 && explicit < 15) return explicit / 2
  switch (tags.highway) {
    case 'residential':
    case 'living_street':
    case 'unclassified':
    case 'tertiary':
      return 2.95
    case 'primary':
      return 4
    case 'secondary':
      return 3.5
    case 'pedestrian':
      return 2.5
    case 'cycleway':
      return 1.45
    case 'service':
      return 1.8
    case 'trunk':
    case 'motorway':
      return 5
    default:
      return 0.82
  }
}
/** From the axis to the garden wall, a hand's breadth behind the footway. */
function boundary(way: Feature) {
  const half = halfWidth(way),
    named = studies.get(way.id)?.footway
  if (named) return half + named + 0.25
  switch (way.tags.highway) {
    case 'residential':
    case 'living_street':
    case 'unclassified':
      return half + 1.73
    case 'primary':
    case 'secondary':
    case 'tertiary':
      return half + 2.13
    default:
      return half + 0.3
  }
}

type Segment = {
  a: Vec2
  b: Vec2
  half: number
  owner: string
  name?: string
  kerb?: number
  /** Number of the last search which listed this segment. */
  listed?: number
}
const cell = 14
const square = 8
// Streets and walls in cells of 14 m. Look up which features come near a square
// of 8 by 8 cells once and list their segments there on the first search.
function gridOf(features: Feature[], segments: (f: Feature) => Segment[], reach: number) {
  const near = new Map<number, number[]>()
  const wide = cell * square
  features.forEach(({ points }, n) => {
    let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity]
    for (const [x, z] of points) {
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (z < z0) z0 = z
      if (z > z1) z1 = z
    }
    for (let i = Math.floor((x0 - reach) / wide); i <= Math.floor((x1 + reach) / wide); i++)
      for (let j = Math.floor((z0 - reach) / wide); j <= Math.floor((z1 + reach) / wide); j++) {
        const key = i * 65536 + j
        const list = near.get(key)
        if (list) list.push(n)
        else near.set(key, [n])
      }
  })
  const cut: (Segment[] | undefined)[] = new Array(features.length)
  const grid = new Map<number, Segment[]>()
  const none: Segment[] = []
  function fill(i: number, j: number) {
    const [left, top] = [i * square, j * square]
    for (let u = left; u < left + square; u++)
      for (let v = top; v < top + square; v++) grid.set(u * 65536 + v, none)
    for (const n of near.get(i * 65536 + j) ?? [])
      for (const s of (cut[n] ??= segments(features[n]))) {
        const r = s.half + 1
        const u0 = Math.max(left, Math.floor((Math.min(s.a[0], s.b[0]) - r) / cell)),
          u1 = Math.min(left + square - 1, Math.floor((Math.max(s.a[0], s.b[0]) + r) / cell))
        const v0 = Math.max(top, Math.floor((Math.min(s.a[1], s.b[1]) - r) / cell)),
          v1 = Math.min(top + square - 1, Math.floor((Math.max(s.a[1], s.b[1]) + r) / cell))
        for (let u = u0; u <= u1; u++)
          for (let v = v0; v <= v1; v++) {
            const key = u * 65536 + v
            const bucket = grid.get(key)!
            if (bucket === none) grid.set(key, [s])
            else bucket.push(s)
          }
      }
  }
  function at(i: number, j: number) {
    const key = i * 65536 + j
    let bucket = grid.get(key)
    if (!bucket) {
      fill(Math.floor(i / square), Math.floor(j / square))
      bucket = grid.get(key)!
    }
    return bucket
  }
  // Planning takes many thousands of searches. Share the list of a single cell
  // and mark what several cells have in common.
  let search = 0
  return (x: number, z: number, r = 0): readonly Segment[] => {
    const [i0, i1] = [Math.floor((x - r) / cell), Math.floor((x + r) / cell)]
    const [j0, j1] = [Math.floor((z - r) / cell), Math.floor((z + r) / cell)]
    if (i0 === i1 && j0 === j1) return at(i0, j0)
    const result: Segment[] = []
    search++
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++)
        for (const s of at(i, j))
          if (s.listed !== search) {
            s.listed = search
            result.push(s)
          }
    return result
  }
}
type Grid = ReturnType<typeof gridOf>
const wallSegments = (f: Feature): Segment[] =>
  f.points.map((a, i) => ({ a, b: f.points[(i + 1) % f.points.length], half: 0, owner: f.id }))
function waySegments(f: Feature): Segment[] {
  if (f.tags.tunnel === 'yes') return []
  const half = halfWidth(f),
    kerb = boundary(f)
  return f.points.slice(1).map((b, i) => ({ a: f.points[i], b, half, owner: f.id, name: f.tags.name, kerb }))
}
function distance(x: number, z: number, { a, b }: Segment) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
}

const explain = (wing: Wing): NonNullable<Block['wing']> =>
  typeof wing === 'number'
    ? { eaves: wing, roof: 'flat' }
    : Array.isArray(wing)
      ? { eaves: wing[0], ridge: wing[1], roof: wing[2] ?? 'lean' }
      : wing

/** The house number of a building ID, mixed so that every remainder and every bit is fair. */
export function mixed(id: string, home = 0) {
  let n = (Number.parseInt(id.slice(1)) + home * 7919) | 0
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return ((n ^ (n >>> 15)) >>> 0) % 1000003
}

/** Slopes of a wing. `away` points from the house. */
function wingPlanes(
  ring: Vec2[],
  place: NonNullable<Block['place']>,
  {
    eaves,
    ridge = eaves,
    roof = ridge > eaves ? 'lean' : 'flat',
  }: { eaves: number; ridge?: number; roof?: WingRoof },
  party: -1 | 1
): Plane[] {
  if (roof === 'flat' || ridge <= eaves) return [[0, 0, eaves]]
  const { u0, u1, v0, v1 } = bounds(ring)
  const rise = ridge - eaves
  const lengthwise = (place === 'rear' || place === 'front') !== (roof === 'cross')
  const deep = lengthwise ? v1 - v0 : u1 - u0,
    span = lengthwise ? u1 - u0 : v1 - v0
  // Height above the eaves at one metre in from the named side.
  const rising = (from: 'u0' | 'u1' | 'v0' | 'v1', slope: number, start = eaves): Plane => {
    if (from === 'u0') return [slope, 0, start - slope * u0]
    if (from === 'u1') return [-slope, 0, start + slope * u1]
    if (from === 'v0') return [0, slope, start - slope * v0]
    return [0, -slope, start + slope * v1]
  }
  const end = ({ rear: 'v1', front: 'v0', left: 'u0', right: 'u1' } as const)[place]
  if (roof === 'lean') return [rising(end, rise / deep)]
  if (roof === 'shed') return [rising(party < 0 ? 'u1' : 'u0', rise / (u1 - u0))]
  const slope = rise / (span / 2)
  const planes = lengthwise
    ? [rising('u0', slope), rising('u1', slope)]
    : [rising('v0', slope), rising('v1', slope)]
  if (roof === 'hip') planes.push(rising(end, Math.max(slope, rise / (deep * 0.96))))
  return planes
}

function edgesOf(ring: Vec2[]): Edge[] {
  return ring.map((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const u = q[0] - p[0],
      v = q[1] - p[1]
    const face = Math.abs(u) > Math.abs(v) ? (u > 0 ? 'front' : 'rear') : v > 0 ? 'right' : 'left'
    return { p, q, face, covers: [] }
  })
}
// Overlap of two edges which run against each other, in metres along the first.
function against(p: Vec2, q: Vec2, a: Vec2, b: Vec2, reach: number) {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1])
  const u = (q[0] - p[0]) / d,
    v = (q[1] - p[1]) / d
  const e = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (d < 0.05 || e < 0.05 || Math.abs((u * (b[0] - a[0]) + v * (b[1] - a[1])) / e) < 0.985) return
  const along = (r: Vec2) => (r[0] - p[0]) * u + (r[1] - p[1]) * v
  const off = (r: Vec2) => (r[0] - p[0]) * v - (r[1] - p[1]) * u
  const from = Math.max(0, Math.min(along(a), along(b))),
    to = Math.min(d, Math.max(along(a), along(b)))
  if (to - from < 0.2) return
  const gapAt = (t: number) => off(a) + ((t - along(a)) / (along(b) - along(a))) * (off(b) - off(a))
  if (Math.abs(gapAt((from + to) / 2)) >= reach) return
  // Past the end of the neighbour the wall stands free. The line runs on there, but never into the wall.
  const beyond = (t: number) => Math.max(0, Math.min(reach, gapAt(t)))
  const seam: Vec2 = [from < 0.35 ? gapAt(0) : beyond(0), to > d - 0.35 ? gapAt(d) : beyond(d)]
  return { from, to, seam }
}

type Draft = HomePlan & { own: string; end: number }

function frontFrame(b: Feature, edge: HomeOptions['edge'], way: Feature, fill = false) {
  const p = b.points,
    n = p.length
  const flipped = p.reduce((s, [x, z], i) => s + x * p[(i + 1) % n][1] - z * p[(i + 1) % n][0], 0) > 0
  function frame(first: number, last: number) {
    // Every wall of a stepped front which looks at the street. The home stands
    // on the one furthest back and the rest come forward as wings.
    const line = [p[first]]
    for (let i = first; i !== last; i = (i + 1) % n) line.push(p[(i + 1) % n])
    line.push(p[(last + 1) % n])
    if (flipped) line.reverse()
    const [a, c] = [line[0], line.at(-1)!]
    const walls = line.slice(1).map((q, i) => [q[0] - line[i][0], q[1] - line[i][1]])
    const chord = [c[0] - a[0], c[1] - a[1]]
    const front = walls.map(
      ([x, z]) => x * chord[0] + z * chord[1] > 0.7 * Math.hypot(x, z) * Math.hypot(chord[0], chord[1])
    )
    const [x, z] = walls.reduce((s, w, i) => (front[i] ? [s[0] + w[0], s[1] + w[1]] : s), [0, 0])
    const long = Math.hypot(x, z)
    const f = { x: a[0], z: a[1], dx: x / long, dz: z / long }
    const local = line.filter((_, i) => front[i] || front[i - 1]).map((q) => toLocal(f, q))
    const { u0, u1, v0, v1 } = bounds(local)
    const [ox, oz] = toWorld(f, [u0, line.length === 2 ? 0 : fill ? v0 : v1])
    return { ...f, x: ox, z: oz, wide: u1 - u0 }
  }
  if (Array.isArray(edge)) return frame(edge[0], edge[1])
  if (edge !== undefined) return frame(edge, edge)
  // Without an edge take the wall which looks straight at the street.
  let best = frame(0, 0),
    score = -Infinity
  for (let i = 0; i < n; i++) {
    const f = frame(i, i)
    if (f.wide < 2.4) continue
    const [mx, mz] = toWorld(f, [f.wide / 2, 0])
    for (let j = 1; j < way.points.length; j++) {
      const s = { a: way.points[j - 1], b: way.points[j], half: 0, owner: '' }
      const d = distance(mx, mz, s)
      const e = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1
      const parallel = Math.abs((f.dx * (s.b[0] - s.a[0]) + f.dz * (s.b[1] - s.a[1])) / e)
      // The street has to lie on the outer side.
      const t = Math.max(
        0,
        Math.min(1, ((mx - s.a[0]) * (s.b[0] - s.a[0]) + (mz - s.a[1]) * (s.b[1] - s.a[1])) / (e * e))
      )
      const [, v] = toLocal(f, [s.a[0] + t * (s.b[0] - s.a[0]), s.a[1] + t * (s.b[1] - s.a[1])])
      if (v > 0 || parallel < 0.8) continue
      const value = Math.min(f.wide, 9) - d
      if (value > score) {
        score = value
        best = f
      }
    }
  }
  return best
}

// The map cuts most streets into several ways of one name. Take the one the home
// stands on.
type Roads = { byId: Map<string, Feature>; byName: Map<string, Feature[]> }
function roadIndex(): Roads {
  const byName = new Map<string, Feature[]>()
  for (const way of region.roads) {
    const { name } = way.tags
    if (!name) continue
    const parts = byName.get(name)
    if (parts) parts.push(way)
    else byName.set(name, [way])
  }
  return { byId: new Map(region.roads.map((f) => [f.id, f])), byName }
}
function nearestPart(b: Feature, street: Feature, { byName }: Roads) {
  const { name } = street.tags
  if (!name) return street
  const xs = b.points.map((p) => p[0]),
    zs = b.points.map((p) => p[1])
  const x = (Math.min(...xs) + Math.max(...xs)) / 2,
    z = (Math.min(...zs) + Math.max(...zs)) / 2
  let best = street,
    least = Infinity
  for (const way of [street, ...byName.get(name)!])
    for (let i = 1; i < way.points.length; i++) {
      const d = distance(x, z, { a: way.points[i - 1], b: way.points[i], half: 0, owner: '' })
      if (d < least - 0.01) [best, least] = [way, d]
    }
  return best
}

const finish = /^(brick|gault|render|dash|tile|board|plank|painted|zinc)(:#[0-9a-f]{6})?$/i,
  covering = /^(plain|concrete|pantile|slate|felt|zinc)(:#[0-9a-f]{6})?$/i,
  hex = /^#[0-9a-f]{6}$/i
// Street files are written by hand. Name the building in every complaint.
function check(b: Feature, doors: string, { type, homes: _homes, ...row }: HomeRow, change: HomeChange = {}) {
  const fail = (text: string): never => {
    throw new Error('Home ' + b.id + ': ' + text)
  }
  if (!/^[LRC]+$/.test(doors)) fail('doors have to be L, R or C, not ' + doors)
  const n = b.points.length
  for (const edge of [change.edge ?? row.edge ?? []].flat())
    if (!Number.isInteger(edge) || edge < 0 || edge >= n) fail('edge ' + edge + ' of ' + n + ' edges')
  const at = change.at ?? row.at
  if (at && (at.length !== doors.length - 1 || at.some((u, i) => u <= (at[i - 1] ?? 0))))
    fail('`at` needs ' + (doors.length - 1) + ' rising party lines')
  for (const i of Object.keys({ ...row.each, ...change.each }))
    if (!(Number(i) < doors.length)) fail('`each` names home ' + i + ' of ' + doors.length)
  const look = (value: unknown, test: RegExp, name: string) => {
    if (value !== undefined && !test.test(value as string)) fail(name + ' cannot be ' + value)
  }
  doors.split('').forEach((_, i) => {
    const o = resolve(type, row, row.each?.[i], change, change.each?.[i])
    for (const key of ['wall', 'upper', 'sides', 'quoins', 'band', 'dentil', 'panels', 'lintel'] as const)
      look(o[key], finish, key)
    for (const key of ['jambs', 'stackWall', 'stackBand', 'doorHead', 'plinth', 'porchBase', 'coat'] as const)
      look(o[key], finish, key)
    for (const key of ['crest', 'trim', 'gutter', 'pipe', 'paint', 'frame', 'sill'] as const)
      look(o[key], hex, key)
    look(o.gardenWall, finish, 'gardenWall')
    look(o.dormerWall, finish, 'dormerWall')
    look(o.upstand, hex, 'upstand')
    for (const patch of o.patches ?? []) look(patch[4], finish, 'patch')
    look(o.cover, covering, 'cover')
    look(o.hood, o.hood?.startsWith('#') ? hex : covering, 'hood')
    for (const bay of [o.bay, o.walls?.left?.bay, o.walls?.right?.bay]) {
      for (const key of ['apron', 'base', 'gable', 'brick'] as const) look(bay?.[key], finish, 'bay ' + key)
      look(bay?.paint, hex, 'bay paint')
    }
    for (const { wall, cover } of [o.outrigger || []].flat()) {
      look(wall, finish, 'outrigger wall')
      look(cover, covering, 'outrigger cover')
    }
    if (o.shop)
      for (const key of ['paint', 'fascia', 'ink', 'awning'] as const) look(o.shop[key], hex, 'shop ' + key)
    if (o.walls?.rear?.bay) fail('a bay belongs to the front or to an end wall, not to the rear')
    if (o.fences?.length && o.garden === 'none') fail('fences need a garden')
    for (const [kind, , , , colour] of o.fences ?? []) look(colour, hex, kind + ' colour')
    for (const wall of [o.walls?.left, o.walls?.right, o.walls?.rear]) look(wall?.board?.[4], hex, 'board ink')
    const { rear } = o
    const slices =
      Array.isArray(rear) && Array.isArray(rear[0]) ? (rear as [number, Wing | false][]) : undefined
    for (const wing of [
      ...(slices?.map((slice) => slice[1]) ?? [rear as Wing | false | undefined]),
      o.side,
      o.front,
      ...(o.add?.map((part) => part.wing) ?? []),
    ]) {
      if (!wing && wing !== 0) continue
      const { wall, cover, paint, trim, timber, eaves } = explain(wing)
      look(wall, finish, 'wing wall')
      look(cover, covering, 'wing cover')
      for (const [name, value] of Object.entries({ paint, trim, timber })) look(value, hex, 'wing ' + name)
      if (!(eaves > 0.5)) fail('a wing is ' + eaves + ' m high')
    }
  })
}

/** Width of the front door with its frame and the light beside it. */
export function doorWidth({ options, wide }: Pick<HomePlan, 'options' | 'wide'>) {
  const { porch, doorStyle, glazing, sideLight } = options
  if (porch === 'arch' || porch === 'recess') return 1.16
  if (porch === 'round') return 1.04
  const beside = doorStyle === 'panel' && glazing !== 'sash' && porch !== 'glazed' && wide > 5.6
  return beside || sideLight ? 1.38 : 0.96
}
/** Bricks at an open corner of the front, with the longest of their teeth. */
export const quoin = { wide: 0.34, tooth: 0.115 }

/** Largest part of a strip beside the front wall which really is a step back and not a crooked side wall. */
function steps(ring: Vec2[], wide: number): Vec2 {
  const stepped = (out: (u: number) => number) =>
    ring.some(([u, v], i) => {
      const [a, t] = ring[(i + 1) % ring.length]
      return Math.abs(a - u) > 3 * Math.abs(t - v) && Math.max(out(u), out(a)) > 0.6 && out(u) + out(a) > 0.5
    })
  return [stepped((u) => -u) ? 0 : -Infinity, stepped((u) => u - wide) ? wide : Infinity]
}

function drafts(
  b: Feature,
  study: Feature,
  row: HomeRow,
  doors: string,
  roads: Roads,
  change?: HomeChange
): Draft[] {
  const { type, homes: _homes, ...common } = row
  check(b, doors, row, change)
  const named = change?.road ?? row.road
  const street = named ? roads.byId.get(named) : study
  if (!street) throw new Error('Home ' + b.id + ': there is no road ' + named)
  const way = nearestPart(b, street, roads)
  const fill = change?.fill ?? row.fill
  const mapped = frontFrame(b, change?.edge ?? row.edge, way, fill)
  const [west, east] = change?.stretch ?? row.stretch ?? [0, 0]
  const whole = { ...mapped, ...pointOf(mapped, -west, 0), wide: mapped.wide + west + east }
  const count = doors.length
  const lines = [
    0,
    ...(change?.at ?? row.at ?? Array.from({ length: count - 1 }, (_, i) => ((i + 1) * whole.wide) / count)),
    whole.wide,
  ]
  let outline = b.points.map((p) => toLocal(whole, p))
  if (west || east) {
    const middle = west + mapped.wide / 2
    outline = outline.map(([u, v]) => [u < middle ? u - west : u + east, v])
  }
  if (area(outline) < 0) outline.reverse()
  if (fill) {
    const { u0, u1, v0, v1 } = bounds(outline)
    outline = rect(u0, u1, v0, v1)
  }
  return Array.from(doors, (letter, i) => {
    const seed = mixed(b.id, i)
    const changes = [common, common.each?.[i], change, change?.each?.[i]]
    let options = resolve(type, ...changes)
    const said = changes.some((c) => c && (c.garden || c.drive))
    if (options.mix && !said) {
      const [garden, drive] = options.mix[(seed >>> 2) % options.mix.length]
      options = { ...options, garden, drive }
    }
    const wide = lines[i + 1] - lines[i]
    const back0 = count > 1 ? ownFront(outline, lines[i], lines[i + 1]) : 0
    const frame = { ...whole, ...pointOf(whole, lines[i], back0 + (options.setBack ?? 0)) }
    const full = tidy(outline).map(([u, v]): Vec2 => [u - lines[i], v - back0])
    let ring = full
    if (i) ring = cut(ring, [1, 0, 0])
    if (i < count - 1) ring = cut(ring, [-1, 0, wide])
    if (options.setBack && options.depth) ring = cut(ring, [0, -1, options.depth])
    const side = letter === 'L' ? -1 : letter === 'R' ? 1 : 0
    const { v1: end } = bounds(ring)
    // The main roof ends where the outline steps in to a rear wing.
    let depth = options.depth
    if (depth === undefined) {
      const most = Math.max(acrossAt(ring, 0.6), acrossAt(ring, 2.2))
      depth = end
      for (const v of ring.map((p) => p[1]).sort((s, t) => s - t)) {
        const step = Math.max(0.9, most * 0.12)
        if (v < 3.4 || v > end - 0.6 || acrossAt(ring, v + 0.12) > most - step) continue
        depth = v
        break
      }
    }
    // The survey is a hand's breadth or two out here and there. Trim a strip
    // which is too shallow for a wing, or the eaves would dip to reach it.
    const over = end - depth,
      ahead = -bounds(ring).v0
    const back = over > 0.6 ? depth : Infinity
    const front = ahead > (options.front === undefined ? 0.6 : 0.25) ? 0 : -Infinity
    const slab = (from: number, to: number, of = ring) => {
      let part = of
      if (from > -Infinity) part = cut(part, [0, 1, -from])
      if (to < Infinity) part = cut(part, [0, -1, to])
      return part
    }
    const party = side > 0 ? -1 : 1
    const wings: Block[] = []
    function wing(part: Vec2[], place: NonNullable<Block['place']>, wing: Wing, roofed = part) {
      if (!part.length) return
      const about = explain(wing)
      const { u0, u1 } = bounds(part)
      // A single slope starts at the party wall beside the wing.
      const high = Math.abs(u0 + u1 - wide) < 0.6 ? party : u0 + u1 < wide ? -1 : 1
      wings.push({
        ring: part,
        edges: edgesOf(part),
        planes: wingPlanes(about.roof === 'shed' ? part : roofed, place, about, high),
        wing: about,
        place,
      })
    }
    // One wing for each part of the outline in front of the main roof or behind
    // it. Two homes in one outline share the roof over a common wing.
    function wingsAt(place: 'front' | 'rear', from: number, to: number, about: Wing) {
      for (const [a, b] of parts(slab(from, to, full), place)) {
        const within = (r: Vec2[]) => cut(cut(r, [1, 0, -a]), [-1, 0, b])
        const part = within(slab(from, to))
        if (area(part) > 0.5) wing(part, place, about, within(slab(from, to, full)))
      }
    }
    const middle = slab(ahead > 0.3 ? 0 : front, over > 0.2 ? depth : back)
    // A part of the outline which stands back beside the front wall is a side
    // wing. The main roof cannot reach it without dropping below its eaves.
    const main: Vec2 = options.main ?? steps(middle, wide)
    let body = middle
    const low = options.side ?? 2.5
    if (main[0] > -Infinity) {
      body = cut(body, [1, 0, -main[0]])
      if (low !== false) wing(cut(middle, [-1, 0, main[0]]), 'left', low)
    }
    if (main[1] < Infinity) {
      body = cut(body, [-1, 0, main[1]])
      if (low !== false) wing(cut(middle, [1, 0, -main[1]]), 'right', low)
    }
    if (front === 0) wingsAt('front', -Infinity, 0, options.front ?? 2.7)
    if (back < Infinity) {
      const { rear } = options
      const slices: [number, Wing | false][] =
        Array.isArray(rear) && Array.isArray(rear[0])
          ? (rear as [number, Wing | false][])
          : [[Infinity, (rear as Wing | false | undefined) ?? (end - depth < 3.2 ? [2.4, 3.3] : 2.7)]]
      let from = depth
      slices.forEach(([deep, about], j) => {
        const to = j === slices.length - 1 ? Infinity : from + deep
        if (about !== false) wingsAt('rear', from, to, about)
        from = to
      })
    }
    // Bring an added part up to the wall where the numbers leave a gap.
    const { u0, u1, v0 } = bounds(body)
    const snap = (value: number, wall: number) => (Math.abs(value - wall) < 0.4 ? wall : value)
    const add = options.add?.map(({ at: [l, r, f, k], ...part }) => {
      const behind = f > depth - 0.5 && l < u1 && r > u0
      const at: [number, number, number, number] = behind
        ? [l, r, snap(f, over > 0.2 ? depth : end), k]
        : k < 0.5
          ? [l, r, f, snap(k, ahead > 0.3 ? 0 : v0)]
          : [snap(l, u1), snap(r, u0), f, k]
      return { ...part, at }
    })
    if (add) options = { ...options, add }
    for (const {
      at: [l, r, f, k],
      wing: about,
      under,
    } of add ?? []) {
      const part: Vec2[] = [
        [l, f],
        [r, f],
        [r, k],
        [l, k],
      ]
      const place = k <= 0.1 ? 'front' : f >= depth - 0.1 ? 'rear' : r <= 0.1 ? 'left' : 'right'
      wing(hug(part, place, edgesOf(body)), place, about, under && rect(...under, f, k))
    }
    let bay: Draft['bay']
    if (options.bay) {
      const size = Math.min(options.bay.wide, wide - 1.7)
      const reach = options.bay.at === undefined ? wide - size / 2 - 0.1 : options.bay.at * wide
      // A bay keeps to the front wall, also where that is shorter than the home.
      const walls = edgesOf(body).filter((e) => e.face === 'front')
      const [from, to] = [Math.min(...walls.map((e) => e.p[0])), Math.max(...walls.map((e) => e.q[0]))]
      const wish = side > 0 ? wide - reach : reach
      const least = from + size / 2 + 0.02,
        most = to - size / 2 - 0.02
      const centre =
        most < least || (wish > least - 0.05 && wish < most + 0.05)
          ? wish
          : Math.max(least, Math.min(most, wish))
      bay = { ...options.bay, wide: size, centre }
    }
    const inset = options.door ?? Math.min(options.porch === 'arch' ? 1.1 : 0.95, wide * 0.24)
    const door = options.door === undefined && !side ? wide / 2 : side > 0 ? wide - inset : inset
    const [mx, mz] = toWorld(frame, [wide / 2, depth / 2])
    const [bx, bz] = insetCityPoint(mx, mz)
    return {
      id: count > 1 ? b.id + '-' + i : b.id,
      own: b.id,
      end: i,
      site: b,
      seed,
      type,
      options,
      frame,
      wide,
      depth,
      side,
      door,
      bay,
      main: { ring: body, edges: edgesOf(body), planes: [] },
      wings,
      joined: [i > 0, i < count - 1],
      roof: '',
      datum: foundationLevel(b),
      eaves: options.eaves ?? 5.2,
      ridge: options.ridge ?? options.eaves ?? 8,
      far: !withinCity(mx, mz) && Math.hypot(mx - bx, mz - bz) > 60,
      way,
    }
  })
}
// Rooms behind a terrace which the map leaves out. They keep off other buildings and every way.
function outriggers(plans: Draft[], walls: Grid, ways: Grid) {
  const yards = new Map<Draft, number>()
  for (const p of plans) {
    const { outrigger, yard } = p.options
    if (!outrigger && !yard) continue
    // An outline which has its own rear part needs no more, unless the data asks for it.
    const end = Math.max(p.depth, ...p.main.ring.map((q) => q[1]))
    const own = p.wings.some((w) => w.place === 'rear')
    if (own && outrigger && p.options.add?.some(({ at }) => at[2] > p.depth - 1)) p.replaced = true
    if (own && !yard) continue
    const rooms = outrigger && !own ? outriggerDepth(p.options) + 1 : 0
    const deep = Math.max(rooms, yard ? yard.deep + 1 : 0)
    const [x, z] = toWorld(p.frame, [p.wide / 2, end + deep / 2])
    // They start at the wall behind them, which is seldom quite square to the front.
    const back = (l: number, r: number) => {
      let [best, v] = [0.3, end]
      for (const { p: a, q: b, face } of p.main.edges) {
        if (face !== 'rear') continue
        const [s, t] = [Math.max(l, Math.min(a[0], b[0])), Math.min(r, Math.max(a[0], b[0]))]
        if (t - s > best) [best, v] = [t - s, a[1] + (((s + t) / 2 - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]
      }
      return v
    }
    const near: Obstacle[] = []
    const line = (s: Segment, clear: number) =>
      near.push({ a: toLocal(p.frame, s.a), b: toLocal(p.frame, s.b), clear })
    for (const s of walls(x, z, (deep + p.wide) / 2)) if (s.owner !== p.own) line(s, 0.05)
    for (const s of ways(x, z, (deep + p.wide) / 2 + 2)) line(s, s.half + 0.45)
    const parts = own ? [] : outriggerParts(p, back, near)
    if (yard && !p.far) {
      const run = Math.min(yard.deep, freeBehind(0, p.wide, end, near))
      const rear = Math.max(...p.wings.map((w) => bounds(w.ring).v1), ...parts.map((part) => part.at[3]), end)
      if (end + run > rear + 0.6) {
        yards.set(p, end + run)
        const at: [number, number] = yard.gate === 'left' ? [p.wide - 1.95, p.wide - 0.15] : [0.15, 1.95]
        if (yard.shed && end + run > rear + 2.6)
          parts.push({
            at: [...at, end + run - 1.55, end + run - 0.2],
            wing: { eaves: 1.95, ridge: 2.3, roof: 'lean', walls: { front: { door: 0.5 }, rear: {} } },
          })
      }
    }
    if (!parts.length) continue
    p.options = { ...p.options, add: [...(p.options.add ?? []), ...parts] }
    for (const { at, wing } of parts) {
      const [l, r, f, k] = at
      const ring = hug(rect(l, r, f, k), 'rear', p.main.edges)
      const high = Math.abs(l + r - p.wide) < 0.6 ? (p.side > 0 ? -1 : 1) : l + r < p.wide ? -1 : 1
      const about = explain(wing)
      p.wings.push({
        ring,
        edges: edgesOf(ring),
        planes: wingPlanes(ring, 'rear', about, high),
        wing: about,
        place: 'rear',
      })
    }
  }
  return yards
}
const pointOf = (f: Frame, u: number, v: number) => {
  const [x, z] = toWorld(f, [u, v])
  return { x, z }
}
/** Front of one home in a stepped outline, where a single wall spans it. */
function ownFront(outline: Vec2[], from: number, to: number) {
  for (const [i, [u, v]] of outline.entries()) {
    const [a, t] = outline[(i + 1) % outline.length]
    if (a - u < Math.abs(t - v)) continue
    if (Math.min(a, to) - Math.max(u, from) > (to - from) * 0.85)
      return v + (((from + to) / 2 - u) / (a - u)) * (t - v)
  }
  return 0
}
/** Separate parts of a strip along the house, from left to right. A crooked survey leaves slivers, which are dropped. */
function parts(strip: Vec2[], place: 'front' | 'rear') {
  const result: Vec2[] = []
  if (!strip.length) return result
  const { v0, v1 } = bounds(strip)
  const deep = v1 - v0
  for (let d = Math.min(0.4, deep / 2); d < deep; d += 0.35) {
    const hits = crossings(strip, place === 'front' ? v1 - d : v0 + d)
    for (let i = 1; i < hits.length; i += 2) {
      let [a, b] = [hits[i - 1], hits[i]]
      for (let j = result.length - 1; j >= 0; j--)
        if (result[j][0] < b + 0.05 && result[j][1] > a - 0.05) {
          const [[c, e]] = result.splice(j, 1)
          ;[a, b] = [Math.min(a, c), Math.max(b, e)]
        }
      result.push([a, b])
    }
  }
  return result.filter(([a, b]) => b - a > 0.3).sort((s, t) => s[0] - t[0])
}

/** Bring the near side of an added part against a wall which is not square to the front. */
function hug(part: Vec2[], place: Block['place'], edges: Edge[]) {
  // The part is a rectangle from its front left corner round to the rear left one. Along the wall counts I.
  const [i, near] = ({ front: [0, [3, 2]], rear: [0, [0, 1]], left: [1, [1, 2]], right: [1, [0, 3]] } as const)[
    place!
  ]
  const o = 1 - i
  const [from, to] = near.map((n) => part[n][i])
  for (const { p, q, face } of edges) {
    if (face !== place || Math.abs(p[o] - q[o]) < 0.03) continue
    const [s, e] = [Math.max(from, Math.min(p[i], q[i])), Math.min(to, Math.max(p[i], q[i]))]
    // A part at the side may run on past the end of the house.
    if (i ? e - s < (to - from) * 0.6 : s > from + 0.1 || e < to - 0.1) continue
    const at = (t: number) => p[o] + ((t - p[i]) / (q[i] - p[i])) * (q[o] - p[o])
    if (near.some((n) => Math.abs(at(part[n][i]) - part[n][o]) > (i ? 0.3 : 0.75))) continue
    return part.map((c, n): Vec2 => {
      if (!near.some((m) => m === n)) return c
      return i ? [at(c[1]), c[1]] : [c[0], at(c[0])]
    })
  }
  return part
}

// Party walls. Use the drawn main blocks where both are in the plan and the
// surveyed outline for any other building.
function join(plans: Iterable<Draft>, walls: Grid, sites: Neighbours) {
  for (const p of plans) {
    const row = sites.get(p.own)!
    const blocks = [p.main, ...p.wings]
    // Pieces of the same home.
    for (const block of blocks)
      for (const other of blocks) {
        if (block === other) continue
        for (const edge of block.edges)
          for (const e of other.edges) {
            const hit = against(edge.p, edge.q, e.p, e.q, 0.06)
            if (!hit) continue
            const mid: Vec2 = [(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2]
            const top = other.planes.length ? roofHeight(other.planes, mid) : p.eaves
            const long = Math.hypot(edge.q[0] - edge.p[0], edge.q[1] - edge.p[1])
            const heights = [hit.from, hit.to].map((t) =>
              roofHeight(other.planes, [
                edge.p[0] + ((edge.q[0] - edge.p[0]) * t) / long,
                edge.p[1] + ((edge.q[1] - edge.p[1]) * t) / long,
              ])
            )
            edge.covers.push({
              from: hit.from,
              to: hit.to,
              top,
              joined: false,
              low: other.wing?.open,
              least: Math.min(top, ...heights),
            })
          }
      }
    for (const [s, neighbour] of [row[p.end - 1], row[p.end + 1]].entries())
      if (neighbour) p.joined[s] = neighbour
    for (const block of blocks)
      for (const edge of block.edges) {
        // The cut between two homes in one outline.
        for (const neighbour of [row[p.end - 1], row[p.end + 1]]) {
          if (!neighbour) continue
          for (const other of [neighbour.main, ...neighbour.wings])
            for (const e of other.edges) {
              const hit = against(
                edge.p,
                edge.q,
                toLocal(p.frame, toWorld(neighbour.frame, e.p)),
                toLocal(p.frame, toWorld(neighbour.frame, e.q)),
                0.06
              )
              if (hit)
                edge.covers.push({
                  from: hit.from,
                  to: hit.to,
                  top: other === neighbour.main ? neighbour.eaves : other.wing!.eaves,
                  joined: true,
                })
            }
        }
        const a = toWorld(p.frame, edge.p),
          c = toWorld(p.frame, edge.q)
        const long = Math.hypot(a[0] - c[0], a[1] - c[1])
        let widest = 0
        for (const s of walls((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, long / 2 + 0.5)) {
          if (s.owner === p.own) continue
          // In the frame of the home, where a gap counts as positive. The map is its mirror image.
          const hit = against(edge.p, edge.q, toLocal(p.frame, s.a), toLocal(p.frame, s.b), 0.42)
          if (!hit) continue
          const others = sites.get(s.owner)
          const x = a[0] + ((hit.from + hit.to) / 2 / long) * (c[0] - a[0]),
            z = a[1] + ((hit.from + hit.to) / 2 / long) * (c[1] - a[1])
          // Of several homes in one outline take the one next to this wall.
          const other = others?.reduce((best, o) => {
            const off = (q: Draft) => {
              const [u] = toLocal(q.frame, [x, z])
              return Math.abs(u - q.wide / 2) - q.wide / 2
            }
            return off(o) < off(best) ? o : best
          })
          const low = !other && /^(garage|garages|shed|carport|hut|service)$/.test(sheds.get(s.owner) ?? '')
          const top = other ? touched(other, [x, z]) : low ? 2.3 : 9
          edge.covers.push({ from: hit.from, to: hit.to, top, joined: true })
          if (block !== p.main || (edge.face !== 'left' && edge.face !== 'right')) continue
          // Both homes have to agree, so the shallower of the two counts.
          if (top < p.eaves - 1 || hit.to - hit.from < Math.min(p.depth, other?.depth ?? Infinity) * 0.4)
            continue
          p.joined[edge.face === 'left' ? 0 : 1] = other ?? true
          // The wall stands free as far as the drawn front of the next house.
          if (other?.options.setBack) {
            const [, v] = toLocal(p.frame, toWorld(other.frame, [0, 0]))
            const at = ((v - edge.p[1]) / (edge.q[1] - edge.p[1])) * long
            if (v > Math.min(edge.p[1], edge.q[1]) + 0.1)
              edge.bare = edge.face === 'left' ? [Math.max(0, at), long] : [0, Math.min(long, at)]
          }
          if (hit.to - hit.from > widest) edge.seam = hit.seam
          widest = Math.max(widest, hit.to - hit.from)
        }
      }
    // Leave room for the bricks at an open corner beside the door.
    const { quoins, wall, door } = p.options
    if (!quoins || quoins === wall || door !== undefined || !p.side || p.joined[p.side > 0 ? 1 : 0]) continue
    const least = quoin.wide + quoin.tooth + 0.06 + doorWidth(p) / 2
    p.door = p.side > 0 ? Math.min(p.door, p.wide - least) : Math.max(p.door, least)
  }
}
const sheds = new Map(region.buildings.map((b) => [b.id, b.tags.building]))
/** Eaves of the piece of a home nearest a point of its party wall. */
function touched(p: Draft, at: Vec2) {
  const local = toLocal(p.frame, at)
  let best = Infinity,
    top = p.eaves
  for (const block of [p.main, ...p.wings]) {
    const { u0, u1, v0, v1 } = bounds(block.ring.length ? block.ring : [[0, 0]])
    const d = Math.hypot(Math.max(u0 - local[0], 0, local[0] - u1), Math.max(v0 - local[1], 0, local[1] - v1))
    if (d < best - 0.05) {
      best = d
      top = block.wing?.eaves ?? p.eaves
    }
  }
  return top
}

/** Wings drawn past two outlines meet on the party line as well. */
function pair(plans: Iterable<Draft>) {
  for (const p of plans)
    for (const next of p.joined) {
      if (typeof next === 'boolean' || next.site === p.site) continue
      const here = (q: Vec2) => toLocal(p.frame, toWorld(next.frame, q))
      for (const { edges, place } of p.wings)
        for (const edge of edges) {
          if (place !== 'rear' && place !== 'front') continue
          if (edge.face !== 'left' && edge.face !== 'right') continue
          if (edge.covers.some((c) => c.joined)) continue
          for (const other of next.wings)
            for (const e of other.place === place ? other.edges : []) {
              const hit = against(edge.p, edge.q, here(e.p), here(e.q), 0.36)
              if (!hit) continue
              edge.covers.push({ from: hit.from, to: hit.to, top: other.wing!.eaves, joined: true })
              edge.seam = hit.seam
            }
        }
    }
}

/** Corners cut off between the front and an open side. A party wall keeps its corner. */
function splays(plans: Draft[]) {
  for (const p of plans) {
    const { splay, shop } = p.options
    if (!splay) continue
    const [left, right] = p.joined.map((other) => !other)
    const end = splay.end ?? (left && right ? (p.side < 0 ? 'left' : 'right') : left ? 'left' : 'right')
    const size =
      (end === 'left' ? left : right) && p.id === p.site.id
        ? cutCorner(p.main, end === 'right', splay.size ?? 1.2)
        : 0
    if (size) {
      p.options = { ...p.options, splay: { ...splay, end } }
      if (!splay.door) continue
      p.side = end === 'right' ? 1 : -1
      p.door = end === 'right' ? p.wide - size / 2 : size / 2
    } else if (splay.end)
      throw new Error('Home ' + p.id + ': there is no open corner at the ' + end + ' for a splay')
    // In the middle of a row the type keeps its plain front.
    else p.options = { ...p.options, splay: false, shop: shop && { ...shop, door: 'middle', round: 0 } }
  }
}

const own = (p: Draft, key: 'eaves' | 'ridge') => p.options.levels?.[key === 'eaves' ? 0 : 1] ?? p[key]
/** Homes under one unbroken roof. */
function shares(a: Draft, b: Draft) {
  if (a.options.ridges === 'each' || b.options.ridges === 'each' || a.options.ridges !== b.options.ridges)
    return
  if (Math.abs(own(a, 'eaves') - own(b, 'eaves')) > 0.02 || Math.abs(own(a, 'ridge') - own(b, 'ridge')) > 0.02)
    return
  if (Math.abs(a.depth - b.depth) > 0.75 || a.options.ridgeAt !== b.options.ridgeAt) return
  if (a.options.mono !== b.options.mono || /left|right/.test(a.options.mono ?? '')) return
  if (a.options.knee?.join() !== b.options.knee?.join() || a.options.parapet !== b.options.parapet) return
  if (a.options.rearEaves !== b.options.rearEaves || a.options.crown !== b.options.crown) return
  if (a.frame.dx * b.frame.dx + a.frame.dz * b.frame.dz < 0.9975) return
  // A bend of a few centimetres would tilt the eaves below a slope as steep as a mansard.
  const bend = a.options.knee ? 0.025 : 0.38
  const ends = a.options.knee ? [0, b.wide] : [0]
  if (ends.some((u) => Math.abs(toLocal(a.frame, toWorld(b.frame, [u, 0]))[1]) > bend)) return
  return Math.abs(foundationLevel(a.site) - foundationLevel(b.site)) < 0.5
}
/** Outer wall at the left or right end of a main block, from the bottom to the top of its plan. */
function endWall(p: Draft, end: number): Vec2[] {
  const { v0, v1 } = bounds(p.main.ring)
  let best = (v1 - v0) * 0.45,
    wall: Vec2[] = end
      ? [
          [p.wide, v0],
          [p.wide, v1],
        ]
      : [
          [0, v1],
          [0, v0],
        ]
  for (const { p: a, q: b, face } of p.main.edges) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (face === (end ? 'right' : 'left') && long > best) [best, wall] = [long, [a, b]]
  }
  return wall
}
function roofs(plans: Draft[]) {
  const known = new Set(plans)
  const right = new Map<Draft, Draft>(),
    left = new Map<Draft, Draft>()
  for (const p of plans) {
    const next = p.joined[1] as Draft | boolean
    if (typeof next === 'boolean' || !known.has(next) || left.has(next) || next.joined[0] !== p) continue
    if (!shares(p, next)) continue
    right.set(p, next)
    left.set(next, p)
  }
  for (const first of plans) {
    if (left.has(first)) continue
    const row = [first]
    while (right.has(row.at(-1)!)) row.push(right.get(row.at(-1)!)!)
    const last = row.at(-1)!
    const { options } = first
    const end = toWorld(last.frame, [last.wide, 0])
    const span = Math.hypot(end[0] - first.frame.x, end[1] - first.frame.z)
    const frame = {
      ...first.frame,
      dx: (end[0] - first.frame.x) / span,
      dz: (end[1] - first.frame.z) / span,
    }
    const datum = median([...new Set(row.map((p) => p.site))].map(foundationLevel))
    const eaves = options.levels ? options.levels[0] - datum : first.eaves,
      ridge = options.levels ? options.levels[1] - datum : first.ridge
    const v0 = row.reduce((s, p) => s + toLocal(frame, toWorld(p.frame, [p.wide / 2, 0]))[1], 0) / row.length
    const depths = row.map((p) => p.depth)
    const depth = (Math.min(...depths) + Math.max(...depths)) / 2
    const rise = ridge - eaves
    const roof = (p: Draft, i: 0 | 1) => {
      const { roof: r = 'gable' } = p.options
      return Array.isArray(r) ? r[i] : r
    }
    // The outer walls can stand a little outside the front corners.
    const west = Math.min(0, bounds(first.main.ring).u0),
      east = span + Math.max(0, bounds(last.main.ring).u1 - last.wide)
    // A hip follows its own end wall, also where that is not square to the
    // front. Beside a small step it starts from the outer part.
    function hip(i: number, slope: number, start: number): Plane {
      const p = i ? last : first
      const [a, b] = endWall(p, i).map((q) => toLocal(frame, toWorld(p.frame, q)))
      const long = Math.hypot(b[0] - a[0], b[1] - a[1])
      const u = (a[1] - b[1]) / long,
        v = (b[0] - a[0]) / long
      const outer = Math.min(
        ...p.main.ring.map((q) => {
          const [x, y] = toLocal(frame, toWorld(p.frame, q))
          return (x - a[0]) * u + (y - a[1]) * v
        })
      )
      const from = Math.min(0, outer + 0.2)
      return [slope * u, slope * v, start - slope * (a[0] * u + a[1] * v + from)]
    }
    const planes: Plane[] = []
    if (rise < 0.05) planes.push([0, 0, eaves])
    else if (options.mono) {
      const high = options.mono
      const over = rise / (/left|right/.test(high) ? east - west : depth)
      if (high === 'rear') planes.push([0, over, eaves - over * v0])
      else if (high === 'front') planes.push([0, -over, ridge + over * v0])
      else if (high === 'right') planes.push([over, 0, eaves - over * west])
      else planes.push([-over, 0, eaves + over * east])
    } else if (options.knee && options.ridges !== 'across' && options.ridges !== 'each') {
      // The steep slopes come first, for everything which starts at the eaves.
      const [up, within] = options.knee
      const at = options.ridgeAt ?? depth / 2
      const steep = up / within,
        slack = (rise - up) / (at - within)
      if (options.ridgeAt || options.rearEaves !== undefined) {
        // Steep at the front only. One plain slope runs down to the rear eaves.
        const low = options.rearEaves ?? eaves
        const back = (ridge - low) / (depth - at)
        planes.push([0, steep, eaves - steep * v0], [0, slack, eaves + up - slack * (v0 + within)])
        planes.push([0, -back, low + back * (v0 + depth)])
      } else {
        planes.push([0, steep, eaves - steep * v0], [0, -steep, eaves + steep * (v0 + depth)])
        planes.push(
          [0, slack, eaves + up - slack * (v0 + within)],
          [0, -slack, eaves + up + slack * (v0 + depth - within)]
        )
      }
      const free = [!first.joined[0], !last.joined[1]]
      for (const [i, end] of [roof(first, 0), roof(last, 1)].entries())
        if (free[i] && end !== 'gable')
          planes.push(hip(i, steep, eaves), hip(i, slack, eaves + up - slack * within))
    } else if (options.ridges === 'along') {
      const at = options.crown ?? options.ridgeAt ?? depth / 2
      const low = options.rearEaves ?? eaves
      const front = rise / at,
        back = (ridge - low) / (options.crown ?? depth - at)
      planes.push([0, front, eaves - front * v0], [0, -back, low + back * (v0 + depth)])
      if (options.crown) planes.push([0, 0, ridge])
      const free = [!first.joined[0], !last.joined[1]]
      const ends = [roof(first, 0), roof(last, 1)].map((e, i) => (free[i] ? e : 'gable'))
      const hips = ends.filter((e) => e !== 'gable').length
      const slope = Math.max(front, rise / (((east - west) / Math.max(1, hips)) * 0.94))
      ends.forEach((e, i) => {
        if (e === 'gable') return
        const start = e === 'half' ? eaves + rise * 0.5 : eaves
        planes.push(hip(i, slope, start))
      })
    } else {
      const slope = rise / ((east - west) / 2)
      planes.push([slope, 0, eaves - slope * west], [-slope, 0, eaves + slope * east])
      const ends = [roof(first, 0), roof(first, 1)]
      const steep = Math.max(slope, rise / (depth * 0.48))
      ends.forEach((e, i) => {
        if (e === 'gable') return
        const start = e === 'half' ? eaves + rise * 0.5 : eaves
        planes.push(i ? [0, -steep, start + steep * (v0 + depth)] : [0, steep, start - steep * v0])
      })
    }
    // A slope of its own over each splayed corner, so that the gutter runs on level round it.
    for (const p of row)
      for (const { p: a, q: b, splay } of p.main.edges) {
        if (!splay || rise < 0.05 || options.ridges !== 'along' || options.mono || options.knee) continue
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]),
          slope = rise / (options.crown ?? options.ridgeAt ?? depth / 2)
        const [u, v] = [((a[1] - b[1]) / long) * slope, ((b[0] - a[0]) / long) * slope]
        planes.push(moved([u, v, eaves - u * a[0] - v * a[1]], p.frame, frame))
      }
    for (const p of row) {
      p.roof = first.id
      p.datum = datum
      p.eaves = eaves
      p.ridge = ridge
      p.main.planes = planes.map((plane) => moved(plane, frame, p.frame))
      for (const wing of p.wings) lift(p, wing)
    }
  }
}
// A tall wing runs on until it meets the slope of the main roof.
function lift(p: Draft, wing: Block) {
  const { place, planes, ring } = wing
  if (place !== 'rear' && place !== 'front') return
  const { u0, u1, v0, v1 } = bounds(ring)
  const slope = p.main.planes.find((plane) => (place === 'rear' ? plane[1] < -0.05 : plane[1] > 0.05))
  if (!slope) return
  // A lean-to as steep as the main roof stops at the wall.
  if (planes.length === 1 && Math.abs(planes[0][1]) > Math.abs(slope[1]) - 0.1) return
  // One which would come out over the ridge stops there as well.
  if (planes.length === 1 && Math.abs(planes[0][1]) > 0.05) {
    const meet = (planes[0][2] - slope[2]) / (slope[1] - planes[0][1])
    if (heightAt(slope, [(u0 + u1) / 2, meet]) > p.ridge - 0.05) return
  }
  const line = place === 'rear' ? v0 : v1
  if (Math.abs(line - (place === 'rear' ? p.depth : 0)) > 0.2) return
  const mid = (u0 + u1) / 2
  const top = Math.max(...[u0, mid, u1].map((u) => roofHeight(planes, [u, line])))
  if (top < heightAt(slope, [mid, line]) + 0.05) return
  const far = place === 'rear' ? Math.max(line - p.depth * 0.8, 0.3) : Math.min(line + p.depth * 0.8, p.depth)
  wing.over = {
    ring: [
      [u0, Math.min(line, far)],
      [u1, Math.min(line, far)],
      [u1, Math.max(line, far)],
      [u0, Math.max(line, far)],
    ],
    against: slope,
  }
}

const pathHalf = 0.5
export const thickness: Record<ItemKind, number> = {
  hedge: 0.46,
  fence: 0.1,
  picket: 0.08,
  wall: 0.23,
  rail: 0.08,
  privet: 0.46,
  ranch: 0.1,
  screen: 0.08,
  bins: 0.72,
  beds: 1.5,
}
/** Bay against the wall, in U and distance from the wall. Clockwise from outside, as four corners. */
export function bayRing({ shape, wide, out }: Bay, centre: number): Vec2[] {
  const splay = shape === 'square' ? 0.02 : Math.min(shape === 'bow' ? out * 0.35 : out * 0.86, wide * 0.27)
  return [
    [centre - wide / 2, 0],
    [centre - wide / 2 + splay, out],
    [centre + wide / 2 - splay, out],
    [centre + wide / 2, 0],
  ]
}
/** The bay of the front and its twin. */
export const frontBays = ({ bay, wide }: HomePlan): PlacedBay[] =>
  bay ? (bay.twin ? [bay, { ...bay, centre: wide - bay.centre }] : [bay]) : []
/** Free wall of the main block on one side of the home, as named in the data. */
export const longest = (block: Block, face: Edge['face']) => {
  const long = ({ p, q }: Edge) => Math.hypot(q[0] - p[0], q[1] - p[1])
  return block.edges.filter((e) => e.face === face).sort((a, b) => long(b) - long(a))[0] as Edge | undefined
}
/** Bays on the end walls, each with its centre along that wall. */
export const endBays = ({ options, main }: HomePlan): { edge: Edge; bay: PlacedBay }[] =>
  (['left', 'right'] as const).flatMap((face) => {
    const bay = options.walls?.[face]?.bay,
      edge = longest(main, face)
    if (!bay || !edge) return []
    const long = Math.hypot(edge.q[0] - edge.p[0], edge.q[1] - edge.p[1])
    const whole = fullBay(options.bay, bay)
    return [{ edge, bay: { ...whole, centre: (whole.at ?? 0.5) * long } }]
  })

export const lengthOf = ({ p, q }: Pick<Edge, 'p' | 'q'>) => Math.hypot(q[0] - p[0], q[1] - p[1])
/** Something stands against this part of the wall. X runs along the edge. */
export const covered = (edge: Edge, o: { x: number; w: number; low: number; top: number }, room = 0.08) =>
  edge.covers.some(
    (c) =>
      c.top > o.low - 0.05 &&
      (c.low ?? -1) < o.top &&
      Math.min(c.to, o.x + o.w / 2 + room) - Math.max(c.from, o.x - o.w / 2 - room) > 0.03
  )
/** A door between what stands against the wall on both sides, and below a roof over it. */
export function beside(edge: Edge, o: { x: number; w: number; low: number; top: number }) {
  let [l, r, top] = [o.x - o.w / 2, o.x + o.w / 2, o.top]
  for (const c of edge.covers) {
    if (c.to < l || c.from > r || c.top < o.low + 0.1) continue
    if (c.low && c.low > o.low + 1.85) top = Math.min(top, c.low - 0.01)
    else if (c.to < o.x) l = Math.max(l, c.to)
    else if (c.from > o.x) r = Math.min(r, c.from)
  }
  return r - l < 0.6 ? o : { ...o, x: (l + r) / 2, w: r - l, top }
}
const passageTop = 2.36
/** Least width of wall beside a passage, which often runs along the party wall. */
export const jamb = 0.03
/**
 * Open way from the front of a home to the rear, or into a parking bay: centre, width and shape,
 * how deep it runs, whether it comes out at the back and how high it is at either end.
 */
export function passageOf({ options, wide, side, main, depth }: HomePlan) {
  if (!options.passage) return
  const [at, w, shape] = options.passage
  const u = side > 0 ? wide * (1 - at) : wide * at
  const way = { u, w, arch: shape === 'arch', top: passageTop }
  for (const edge of main.edges) {
    // A bay for cars ends at a wall.
    if (w > 2 || edge.face !== 'rear' || Math.abs(edge.p[1] - edge.q[1]) > 0.6) continue
    const x = edge.p[0] - u
    if (x < w / 2 + jamb || lengthOf(edge) - x < w / 2 + jamb) continue
    // A bridge on the far side leaves the way below it open.
    const over = edge.covers.filter((c) => c.low && c.from < x + w / 2 && c.to > x - w / 2)
    const end = Math.min(passageTop, ...over.map((c) => c.low!))
    if (end < 2 || covered(edge, { x, w, low: 0.2, top: end })) continue
    return { ...way, deep: edge.p[1] + ((edge.q[1] - edge.p[1]) * x) / lengthOf(edge), through: true, end }
  }
  return { ...way, deep: Math.min(4.5, depth - 1), through: false, end: passageTop }
}

/** Glazed porch in front of the door. */
export const porchBox = { wide: 1.9, out: 1.25, high: 2.55 }
/** Side walls of a flat porch, left and right of the door. */
export const cheeks = { half: 0.8, thick: 0.22, out: 0.95, high: 2.42 }
/** Left and right side of a glazed porch. It stops at a bay beside it. */
export function porchSides(plan: HomePlan): Vec2 {
  let [l, r] = [plan.door - porchBox.wide / 2, plan.door + porchBox.wide / 2]
  for (const { centre, wide } of frontBays(plan)) {
    if (centre > plan.door) r = Math.min(r, centre - wide / 2 - 0.04)
    else l = Math.max(l, centre + wide / 2 + 0.04)
  }
  return [l, r]
}
export function porchCheeks({ door, wide }: Pick<HomePlan, 'door' | 'wide'>): Vec2[] {
  const l = Math.max(0, door - cheeks.half),
    r = Math.min(wide, door + cheeks.half)
  return [
    [l, l + cheeks.thick],
    [r - cheeks.thick, r],
  ]
}

/** Take away what stands on the paving of the home next door. */
function keepOff(p: Draft, next: Draft) {
  const there = (at: Vec2) => toLocal(next.frame, toWorld(p.frame, at))
  // Rounding only: the sides of a boundary may touch the paving.
  const on = (at: Vec2, room: number) => {
    const [u, v] = there(at)
    return next.garden!.paving.some((ring) =>
      ring.every(([x, y], i) => {
        const [z, w] = ring[(i + 1) % ring.length]
        const turn = Math.sign(area(ring)) || 1
        return turn * ((z - x) * (v - y) - (w - y) * (u - x)) > -room * Math.hypot(z - x, w - y)
      })
    )
  }
  p.garden!.items = p.garden!.items.flatMap((item) => {
    const { a, b, thick, kind } = item
    if (kind === 'screen') return [item]
    const long = Math.hypot(b[0] - a[0], b[1] - a[1])
    const steps = Math.max(1, Math.ceil(long / 0.1))
    const at = (i: number): Vec2 => [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps]
    const line = Array.from({ length: steps + 1 }, (_, i) => at(i))
    if (!line.some((c) => on(c, 0))) return [item]
    const parts: Item[] = []
    let start = -1
    for (let i = 0; i <= steps + 1; i++) {
      const good = i <= steps && !on(line[i], thick / 2)
      if (good && start < 0) start = i
      if (good || start < 0) continue
      if (((i - 1 - start) * long) / steps >= 0.45) parts.push({ ...item, a: line[start], b: line[i - 1] })
      start = -1
    }
    return parts
  })
}

function gardens(plans: Iterable<Draft>, { walls, ways, roads, paths }: Surroundings, homes: Neighbours) {
  const neighbours: Draft[] = []
  const clear = (p: Draft, at: Vec2, own: number, footway = false) => {
    const [x, z] = toWorld(p.frame, at)
    const { id, tags } = p.way
    for (const s of ways(x, z, 3)) {
      // Keep behind the footway of the home's own street, also round a bend.
      const front = footway && (s.owner === id || (tags.name && s.name === tags.name))
      // At a corner that goes for the footway of the side street as well, unless
      // the end wall itself stands as near to it.
      const beyond = footway && (at[0] < -0.06 || at[0] > p.wide + 0.06)
      const least = front
        ? (p.options.footway ?? boundary(p.way)) - 0.05
        : Math.max(s.half + 0.3 + own, beyond ? s.kerb! - 0.05 : 0)
      if (distance(x, z, s) < least) return false
    }
    return true
  }
  for (const p of plans) {
    const { options, frame, wide, door, depth, seed } = p
    const { garden = 'open', drive = 'none' } = options
    if (p.far || garden === 'none') continue
    const { way } = p
    // The garden ends at the back of the footway. On the larger roads that is a
    // way of its own.
    const [mx, mz] = toWorld(frame, [wide / 2, 0])
    // Every part of the street in front, and the paths along it.
    const lines = (way.tags.name ? roads.byName.get(way.tags.name)! : [way])
      .flatMap(waySegments)
      .map((s) => ({ ...s, half: options.footway ?? boundary(way) }))
    if (options.footway === undefined)
      for (const s of ways(mx, mz, 24)) if (paths.has(s.owner)) lines.push({ ...s, half: s.half + 0.55 })
    // The drive to a garage can be longer than any front garden.
    const limit = drive === 'garage' ? 45 : 26
    // Intersect the outward normal with each of them.
    function reach(u: number, least = 0.4) {
      const [px, pz] = toWorld(frame, [u, 0])
      let best = Infinity
      for (const { a, b, half: offset } of lines) {
        const [ax, az] = a,
          [bx, bz] = b
        const d = Math.hypot(bx - ax, bz - az)
        if (d < 0.01) continue
        const s = (bx - ax) / d,
          t = (bz - az) / d
        const dot = s * frame.dx + t * frame.dz
        if (Math.abs(dot) < 0.8) continue
        const out = ((az - pz) * s - (ax - px) * t - Math.sign(dot) * offset) / dot
        const at = (px - ax - out * frame.dz) * s + (pz - az + out * frame.dx) * t
        if (out > least && out < limit && at > -3 && at < d + 3) best = Math.min(best, out)
      }
      return best
    }
    // Ground beside a free end, shared fairly with the next house.
    const beside = [0, 1].map((s) => {
      const joined = p.joined[s]
      if (typeof joined === 'object') neighbours.push(joined as Draft)
      if (joined) return { gap: 0, next: true, whole: 0, front: 0 }
      let gap = 8,
        owner = ''
      const start = s ? wide : 0,
        turn = s ? 1 : -1
      for (const v of [0.3, depth / 2, depth - 0.3]) {
        // Only a few walls come near the line on which the gap is measured.
        const [mx, mz] = toWorld(frame, [start + turn * 4, v])
        const near = walls(mx, mz, 4.1).filter((w) => w.owner !== p.own && distance(mx, mz, w) < 4.1)
        for (let r = 0.1; near.length && r < 8 && r < gap; r += 0.1) {
          const [x, z] = toWorld(frame, [start + turn * r, v])
          for (const wall of near)
            if (distance(x, z, wall) < 0.08 && r < gap) {
              gap = r
              owner = wall.owner
            }
        }
      }
      const whole = owner ? gap : 0
      // How far back the front of the next house stands.
      const other = homes.get(owner)?.at(s ? 0 : -1)
      if (other) neighbours.push(other)
      const front = other
        ? Math.max(0, Math.min(depth, toLocal(frame, toWorld(other.frame, [s ? 0 : other.wide, 0]))[1]))
        : 0
      gap = owner ? gap / 2 : 1.7
      gap = Math.min(gap, 3)
      const ahead = -Math.min(8, reach(start))
      const free = (g: number) => {
        for (let v = ahead; v < 1; v += 0.5) if (v > -30 && !clear(p, [start + turn * g, v], 0.2)) return false
        return true
      }
      while (gap > 0.1 && !free(gap)) gap -= 0.15
      // A boundary round the corner stands behind the footway of the side street.
      const behind = (g: number) => {
        for (let v = ahead; v < depth; v += 0.5) {
          const [x, z] = toWorld(frame, [start + turn * g, v])
          for (const s of ways(x, z, 5))
            if (s.owner !== way.id && s.name !== way.tags.name && distance(x, z, s) < s.kerb!) return false
        }
        return true
      }
      if (options.flank && !owner) while (gap > 0.1 && !behind(gap)) gap -= 0.1
      return { gap: Math.max(0, gap), next: homes.has(owner), whole, front }
    })
    const left = -beside[0].gap,
      right = wide + beside[1].gap
    if (garden === 'paved') {
      // A strip from the wall to the footway and a little way under it. Some
      // fronts stand in the drawn footway, so the distance can be negative.
      const [from, to] = [Math.max(left, -1.2), Math.min(right, wide + 1.2)]
      const [a, b] = [from, to].map((u) => Math.max(0.1, reach(u, -1.5)) + 0.35)
      if (Math.max(a, b) > 6) continue
      const strip: Vec2[] = [
        [from, -a],
        [to, -b],
        [to, -0.02],
        [from, -0.02],
      ]
      p.garden = { items: [], paving: [strip], gates: [[from, to]], left, right }
      continue
    }
    const { plot } = options
    const depths = plot
      ? [plot, plot, plot]
      : [reach(Math.max(left, -0.2)), reach(door), reach(Math.min(right, wide + 0.2))]
    const paving: Vec2[][] = [],
      items: Item[] = [],
      gates: Vec2[] = []
    if (depths.some((d) => !Number.isFinite(d)) || depths[1] < 0.45) {
      // A home off the street keeps a short path at the door.
      paving.push(rect(door - pathHalf, door + pathHalf, -1.6, -0.02))
      p.garden = { items, paving, gates, left, right }
      continue
    }
    const west = Math.max(left, -0.2),
      along = Math.min(right, wide + 0.2) - west
    const chord = (f: number) => depths[0] + (depths[2] - depths[0]) * f
    // With a footway of its own the straight boundary keeps behind a bend as well.
    const bend =
      options.footway === undefined
        ? 0
        : Math.max(0, ...Array.from({ length: 17 }, (_, i) => chord(i / 16) - reach(west + (along * i) / 16)))
    const line = (u: number) => chord((u - west) / along) - bend
    const skirt = 0.27
    // Beyond the boundary the paving crosses a verge which is part of the street.
    const verge = Math.max(0, (options.footway ?? boundary(way)) - (options.crossing ?? Infinity))
    function pave(from: number, to: number, back = -0.02) {
      paving.push([
        [from, -line(from) - skirt - verge],
        [to, -line(to) - skirt - verge],
        [to, back],
        [from, back],
      ])
    }
    // Side drives need a car's width up to the plot line, or a path beside it.
    const s = p.side <= 0 ? 0 : 1
    const free = !p.joined[s] ? s : !p.joined[1 - s] ? 1 - s : -1
    const deep = Math.min(...depths)
    const kind =
      drive === 'side' && (free < 0 || beside[free].gap < 1.1)
        ? deep > 4.6
          ? 'front'
          : 'none'
        : drive === 'front' && deep < 4.6
          ? 'none'
          : drive
    // Keep a shoulder's width from the wall of a garage beside the path.
    let mark = door
    for (const {
      at: [l, r, front],
    } of options.add ?? []) {
      if (front > -0.6) continue
      if (r <= door) mark = Math.max(mark, r + 0.52)
      if (l >= door) mark = Math.min(mark, l - 0.52)
    }
    const path: Vec2 = [mark - pathHalf, mark + pathHalf]
    // Where the door is named beyond a corner, the path runs on to the one in that end wall.
    const { left: l, right: r } = options.walls ?? {}
    const round = door < 0 && l?.door ? 1 - l.door : door > wide ? r?.door : undefined
    /** End of a paved front: the plot, less a boundary which runs back beside the house. */
    function yard(t: 0 | 1) {
      const [{ flank, fences = [] }, s] = [options, t ? -1 : 1]
      const ends = [(t ? right : left) + s * (flank && !p.joined[t] ? thickness[flank] + 0.02 : 0.05)]
      for (const [kind, [u], [v]] of fences)
        if (Math.abs(u - v) < 0.2 && (t ? u > wide : u < 0)) ends.push(u + s * (thickness[kind] / 2 + 0.01))
      return t ? Math.min(...ends) : Math.max(...ends)
    }
    const port = p.wings.find((w) => w.place === 'front' && w.wing!.garage)
    const step = (options.porch === 'glazed' ? -porchBox.out - 0.52 : -0.52) - stepsOf(options).out
    const gateAt = (u: number): Vec2 => [u, -line(u) - verge - 1]
    let walk: Vec2[] = [gateAt(mark), [mark, round ? round * depth : step]]
    if (kind === 'garage' && port) {
      // In line with the garage door, with a path to the house beside it.
      const { u0, u1, v0, v1 } = bounds(port.ring)
      const half = Math.min(1.5, (u1 - u0) / 2),
        mid = (u0 + u1) / 2
      const lane: Vec2 = [mid - half, mid + half]
      const loose = v1 < -1.2
      const near = path[0] < lane[1] + 0.9 && path[1] > lane[0] - 0.9
      if (loose || near) gates.push(loose ? lane : [Math.min(lane[0], path[0]), Math.max(lane[1], path[1])])
      else gates.push(lane, path)
      pave(...lane, v0 - 0.02)
      if (loose) {
        // A garage of its own: the path leaves the drive in front of it.
        const left = path[0] < lane[0]
        walk = [gateAt(mid), [mid, v0 - 1], [door, v0 - 1], [door, step]]
        paving.push(
          rect(left ? path[0] : lane[1], left ? lane[0] : path[1], v0 - 1.5, v0 - 0.5),
          rect(path[0], path[1], v0 - 0.5, -0.02)
        )
      } else if (path[0] < lane[0]) pave(path[0], lane[0] - path[1] < 0.45 ? lane[0] : path[1])
      else if (path[1] > lane[1]) pave(path[0] - lane[1] < 0.45 ? lane[1] : path[0], path[1])
    } else if (kind === 'full') gates.push([yard(0), yard(1)])
    else if (kind === 'side') {
      const outer = free ? right - 0.12 : left + 0.12
      const car = free ? outer - 2.7 : outer + 2.7
      const lane: Vec2 = free ? [car, outer] : [outer, car]
      if (path[0] < lane[1] + 0.9 && path[1] > lane[0] - 0.9)
        gates.push([Math.min(lane[0], path[0]), Math.max(lane[1], path[1])])
      else gates.push(lane, path)
      if (beside[free].gap > 1.6)
        paving.push(
          free ? rect(wide + 0.02, right - 0.12, -0.02, depth) : rect(left + 0.12, -0.02, -0.02, depth)
        )
    } else if (kind === 'front') {
      const from = Math.max(left + 0.15, Math.min(door - 1.2, right - 3.15))
      gates.push([from, Math.min(right - 0.15, from + 3)])
    } else gates.push(path)
    if (kind !== 'garage' || !port) {
      // A passage to the rear has a way in as well, together with the path or drive where they are near.
      const through = passageOf(p)
      if (through) {
        const half = Math.max(through.w / 2, pathHalf)
        const from = Math.max(left + 0.02, Math.min(right - 0.02 - 2 * half, through.u - half))
        const to = from + 2 * half
        const near = gates.find(([g0, g1]) => from < g1 + 0.45 && to > g0 - 0.45)
        if (near) [near[0], near[1]] = [Math.min(near[0], from), Math.max(near[1], to)]
        else gates.push([from, to])
      }
      for (const g of gates) pave(...g, round && g === path ? round * depth + 0.6 : undefined)
      if (verge)
        for (const { at, wing } of options.add ?? [])
          if (explain(wing).garage && at[2] < 0) pave(at[0] + 0.15, at[1] - 0.15, at[2])
    }
    // A garage behind a corner house opens on to the side street. Pave the ground up to its footway.
    for (const { at, wing } of options.add ?? [])
      for (const side of [0, 1]) {
        const [, , front, back] = at
        const wall = explain(wing).walls?.[side ? 'right' : 'left']
        if (front < depth || !wall?.lower?.some(([, w, low]) => w > 2 && low === 0)) continue
        const met = (r: number) => {
          const [x, z] = toWorld(frame, [at[side] + (side ? r : -r), (front + back) / 2])
          return ways(x, z, 5).some((s) => s.name !== way.tags.name && distance(x, z, s) < s.half - 0.1)
        }
        let r = 0
        while (r < 8 && !met(r)) r += 0.1
        if (r < 8)
          paving.push(
            side
              ? rect(at[1], at[1] + r, front + 0.3, back - 0.3)
              : rect(at[0] - r, at[0], front + 0.3, back - 0.3)
          )
      }

    const edging = garden === 'open' ? undefined : garden
    const height = (k: ItemKind) =>
      k === 'hedge'
        ? 1.05 + (seed % 5) * 0.11
        : k === 'fence'
          ? 0.95 + (seed % 3) * 0.12
          : k === 'wall'
            ? 0.62 + (seed % 3) * 0.1
            : k === 'screen'
              ? 1.8
              : k === 'privet'
                ? 1.15 + (seed % 4) * 0.14
                : k === 'beds'
                  ? 0.62
                  : k === 'bins'
                    ? 1.07
                    : 0.92
    // Keep only the runs which leave every mapped way open.
    function add(k: ItemKind, a: Vec2, b: Vec2, least = k === 'hedge' ? 0.6 : 0.45) {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (long < least) return
      const steps = Math.max(1, Math.ceil(long / 0.4))
      const at = (i: number): Vec2 => [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps]
      let start = -1
      for (let i = 0; i <= steps + 1; i++) {
        const good = i <= steps && clear(p, at(i), thickness[k] / 2, true)
        if (good && start < 0) start = i
        if (good || start < 0) continue
        if (i - 1 > start && ((i - 1 - start) * long) / steps >= least)
          items.push({ kind: k, a: at(start), b: at(i - 1), thick: thickness[k], height: height(k) })
        start = -1
      }
    }
    // How far forward a boundary beside the house runs. A bay keeps some room.
    const stop = (u: number) => {
      const near = frontBays(p).find((bay) => Math.abs(u - bay.centre) < bay.wide / 2 + 0.4)
      return -(near ? near.out + 0.45 : 0.9)
    }
    if (edging && deep > 0.75) {
      // A bed lies behind the boundary and not across it.
      const inside = edging === 'beds' ? thickness.beds / 2 : 0
      // Its square ends would reach into a path where the street runs askew.
      const askew = (inside * Math.abs(line(right) - line(left))) / (right - left)
      // A garage in front of the house stands in this line. Short ends beside it are left out.
      const inLine = (options.add ?? [])
        .filter(({ at: [l, r, front, back] }) => {
          const v = -line((l + r) / 2)
          return front < v && v < back
        })
        .sort((a, b) => a.at[0] - b.at[0])
      const edge = (from: number, to: number) => {
        let least: number | undefined
        for (const {
          at: [l, r],
        } of inLine) {
          if (l > to || r < from) continue
          least = 1
          if (l > from) add(edging, [from, inside - line(from)], [l, inside - line(l)], least)
          from = r
        }
        if (to > from) add(edging, [from, inside - line(from)], [to, inside - line(to)], least)
      }
      // An opening in a boundary which runs askew is a little narrower than its path.
      const slack = 0.03
      const stops = gates.slice().sort((a, b) => a[0] - b[0])
      let from = left + 0.05
      for (const [g0, g1] of [...stops, [right - 0.05, right] as Vec2]) {
        const to = Math.min(g0 - slack, right - 0.05) - askew
        if (to > from) edge(from, to)
        from = Math.max(from, g1 + slack + askew)
      }
      // Each home keeps the boundary on its left. The last one closes the row.
      const divider: ItemKind =
        options.divider ??
        (edging === 'wall' || edging === 'rail' ? 'fence' : edging === 'privet' ? 'hedge' : edging)
      const half = thickness[divider] / 2 + 0.03
      for (const t of [0, 1]) {
        if (t && beside[1].next) continue
        if (options.flank && !p.joined[t]) continue
        const u = t ? right - half : left + half
        if (gates.some(([g0, g1]) => u > g0 - half && u < g1 + half)) continue
        const beyond = inLine.find(({ at: [l, r] }) => l < u + half && r > u - half)
        const front = beyond ? beyond.at[3] : -line(u) + thickness[edging] / 2
        add(divider, [u, front + 0.02], [u, stop(u)], 0.8)
      }
    }
    const { flank } = options
    for (const t of flank ? [0, 1] : []) {
      const half = thickness[flank!] / 2 + 0.01
      if (p.joined[t]) continue
      const u = t ? right - half : left + half
      if (gates.some(([g0, g1]) => u > g0 - half && u < g1 + half)) continue
      const start = edging ? thickness[edging] / 2 + 0.02 : 0
      // An end wall at the footway itself leaves the front garden to close.
      const back = beside[t].gap < half * 2 ? -0.02 : beside[t].whole ? stop(u) : depth
      add(flank!, [u, start - line(u)], [u, back], 0.8)
    }
    // One boarded gate across the whole passage, level with the house which
    // stands further back. The home on the left of the passage builds it.
    if (options.screen)
      for (const t of [0, 1]) {
        const { gap, next, whole, front } = beside[t]
        if (p.joined[t] || gap < 0.55 || (!t && next)) continue
        if (options.screen === 'some' && (seed >>> 5) % 5 > 1) continue
        const v = front + 0.8
        const across = next ? whole : gap
        if (across > 4.2) continue
        if (t) add('screen', [wide + 0.02, v], [wide + across - 0.02, v], 0.4)
        else add('screen', [0.02 - across, v], [-0.02, v], 0.4)
      }
    if (options.bins ?? (seed % 4 === 0 && deep > 3)) {
      const u = p.side > 0 ? left + 1.15 : right - 1.15
      const v = -line(u) + 0.95
      if (!gates.some(([g0, g1]) => u + 0.75 > g0 && u - 0.75 < g1)) add('bins', [u - 0.62, v], [u + 0.62, v])
    }
    p.garden = { items, paving, gates, left, right, path: walk }
  }
  return neighbours
}
const rect = (u0: number, u1: number, v0: number, v1: number): Vec2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]

/** Posts of an open part: one in each corner and more along the sides, at most 3.1 m apart. */
export function carportPosts(ring: Vec2[]): Vec2[] {
  const { u0, u1, v0, v1 } = bounds(ring)
  const inset = 0.12
  const [l, r, f, k] = [u0 + inset, u1 - inset, v0 + inset, v1 - inset]
  const along = r - l > k - f
  const n = Math.max(1, Math.ceil((along ? r - l : k - f) / 3.1))
  return Array.from({ length: n + 1 }, (_, i) => i / n).flatMap((t): Vec2[] =>
    along
      ? [
          [l + t * (r - l), f],
          [l + t * (r - l), k],
        ]
      : [
          [l, f + t * (k - f)],
          [r, f + t * (k - f)],
        ]
  )
}

/** Ground floor with a way through it, in map metres. The outline itself is the storey above. */
export type OpenFloor = { solid: Vec2[][]; ceilings: Vec2[][]; walks: Vec2[][] }
/** What a passage leaves of the ground floor of its outline, with its ceiling and the way along it. */
function openFloor(p: HomePlan): OpenFloor | undefined {
  const way = passageOf(p)
  if (!way) return
  const { u, w, deep, through } = way
  const [l, r] = [u - w / 2, u + w / 2]
  const outline = p.site.points.map((q) => toLocal(p.frame, q))
  if (area(outline) < 0) outline.reverse()
  const solid = [clip(outline, [-1, 0, l]), clip(outline, [1, 0, -r])]
  if (!through) solid.push(clip(clip(clip(outline, [1, 0, -l]), [-1, 0, r]), [0, 1, -deep]))
  const { v0 } = bounds(p.main.ring)
  const line: Vec2[] = [
    [u, v0 - 1.3],
    [u, through ? deep + 1.2 : deep - 0.6],
  ]
  const world = (ring: Vec2[]) => ring.map((q) => toWorld(p.frame, q))
  return {
    solid: solid.filter((ring) => ring.length).map(world),
    ceilings: [world(rect(l, r, v0, deep))],
    walks: [world(line)],
  }
}

type Solid = Feature & { height: number }
/** Solid pieces of one home outside its surveyed outline, as four corners and a height. */
export function homeSolids(p: HomePlan) {
  const solids: Solid[] = []
  // Same turn as the gardens of the older terraces, seen from above.
  const guard = (label: string, local: Vec2[], height: number) => {
    const ring = area(local) > 0 ? local : local.slice().reverse()
    solids.push({ id: p.id + '-' + label, tags: {}, height, points: ring.map((q) => toWorld(p.frame, q)) })
  }
  p.garden?.items.forEach(({ kind, a, b, thick, height }, i) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const u = ((b[1] - a[1]) / d) * (thick / 2),
      v = ((a[0] - b[0]) / d) * (thick / 2)
    guard(
      kind + '-' + i,
      [
        [a[0] - u, a[1] - v],
        [b[0] - u, b[1] - v],
        [b[0] + u, b[1] + v],
        [a[0] + u, a[1] + v],
      ],
      height
    )
  })
  const { options } = p
  frontBays(p).forEach((bay, i) =>
    guard(
      i ? 'bay-2' : 'bay',
      bayRing(bay, bay.centre).map(([u, out]): Vec2 => [u, -out]),
      2.6
    )
  )
  for (const { edge, bay } of endBays(p)) {
    const { p: a, q: b } = edge
    const long = Math.hypot(b[0] - a[0], b[1] - a[1])
    const du = (b[0] - a[0]) / long,
      dv = (b[1] - a[1]) / long
    guard(
      'bay-' + edge.face,
      bayRing(bay, bay.centre).map(([t, out]): Vec2 => [a[0] + t * du + out * dv, a[1] + t * dv - out * du]),
      2.6
    )
  }
  if (options.porch === 'glazed') guard('porch', rect(...porchSides(p), -porchBox.out, 0), porchBox.high)
  porchPosts(p, true).forEach(([u, out], i) => {
    const half = postThick / 2
    guard('fret-' + i, rect(u - half, u + half, -out - half, half - out), 2.4)
  })
  const steps = stepsOf(options)
  if (steps.count)
    guard('steps', rect(p.door - steps.half, p.door + steps.half, -steps.out, 0), options.raise! + 0.07)
  if (options.fill || options.stretch || options.setBack || options.splay)
    // The added parts follow below.
    [p.main, ...p.wings.slice(0, p.wings.length - (options.add?.length ?? 0))].forEach(({ ring, wing }, i) => {
      if (ring.length) guard(i ? 'main-' + i : 'main', ring, wing?.eaves ?? p.eaves)
    })
  if (options.porch === 'cheeks')
    porchCheeks(p).forEach(([l, r], i) => guard('cheek-' + i, rect(l, r, -cheeks.out, 0), cheeks.high))
  options.add?.forEach(({ at: [l, r, f, k], wing }, i) => {
    const { open, posts, eaves } = explain(wing)
    if (!open) guard('wing-' + i, rect(l, r, f, k), eaves)
    else if (posts)
      carportPosts(rect(l, r, f, k)).forEach(([u, v], j) =>
        guard('post-' + i + '-' + j, rect(u - 0.07, u + 0.07, v - 0.07, v + 0.07), open)
      )
  })
  return solids
}

type Neighbours = Pick<ReadonlyMap<string, Draft[]>, 'get' | 'has'>
type Surroundings = { walls: Grid; ways: Grid; roads: Roads; paths: Set<string> }
type Box = { west: number; east: number; north: number; south: number }
type Entry = {
  site: Feature
  way: Feature
  row: HomeRow
  doors: string
  change?: HomeChange
  /** Everything that belongs to the home stands in here. */
  box: Box
  drafts?: Draft[]
}
let mapped: (Surroundings & { sites: Map<string, Feature>; taken: Set<string> }) | undefined
function surroundings() {
  if (mapped) return mapped
  const ways = [...region.roads, ...city.roads]
  return (mapped = {
    walls: gridOf(region.buildings, wallSegments, 1),
    ways: gridOf(ways, waySegments, 9),
    roads: roadIndex(),
    paths: new Set(
      ways
        .filter((f) => /^(footway|cycleway|path)$/.test(f.tags.highway) && f.tags.footway !== 'crossing')
        .map((f) => f.id)
    ),
    sites: new Map(region.buildings.map((b) => [b.id, b])),
    // A model of its own has the whole building and its garden.
    taken: new Set(models.map((m) => m.id)),
  })
}
const layers = ({ row, change }: Pick<Entry, 'row' | 'change'>): HomeChange[] => [
  homeTypes[row.type],
  row,
  ...Object.values(row.each ?? {}),
  ...(change ? [change, ...Object.values(change.each ?? {})] : []),
]
/** How far the pieces of a home can stand from its outline. The garden ends at the street in front. */
function reachOf(entry: Pick<Entry, 'row' | 'change'>) {
  let reach = 32
  const include = (...points: Vec2[]) => {
    for (const [u, v] of points) reach = Math.max(reach, Math.hypot(u, v) + 5)
  }
  for (const { drive, plot, add, fences, yard } of layers(entry)) {
    if (drive === 'garage') reach = Math.max(reach, 50)
    if (plot) include([5, plot])
    if (yard) include([5, yard.deep])
    for (const { at } of add ?? []) include([at[0], at[2]], [at[1], at[2]], [at[0], at[3]], [at[1], at[3]])
    for (const [, a, b] of fences ?? []) include(a, b)
  }
  return reach
}
function boxOf(points: Vec2[], reach: number): Box {
  const { u0, u1, v0, v1 } = bounds(points)
  return { west: u0 - reach, east: u1 + reach, north: v0 - reach, south: v1 + reach }
}

/**
 * Homes from street data by building ID, from the left of each outline. Thousands of homes are listed
 * and a walk sees a few hundred, so each one is planned when somebody asks for it or for a place near it.
 * The result does not depend on the order: a home reads the outlines of its neighbours as they were drafted,
 * and a roof is laid over all the homes below it at once.
 */
export class Homes {
  private list: Entry[] = []
  private byId = new Map<string, Entry[]>()
  private known = new Map<string, HomePlan[]>()
  private attached = new Set<Draft>()
  private roofed = new Set<Draft>()
  private planted = new Set<Draft>()
  /** Homes with a garden of their own next to that of a home. */
  private beside = new Map<Draft, Draft[]>()
  /** How far the walled yard behind a terrace runs back. */
  private yards = new Map<Draft, number>()
  private drafts: Neighbours = {
    has: (id) => this.byId.has(id),
    get: (id) => this.byId.get(id)?.flatMap((entry) => this.draft(entry)),
  }

  constructor(rows: { way: Feature; row: HomeRow }[]) {
    if (!rows.length) return
    const { sites, taken } = surroundings()
    for (const { way, row } of rows)
      for (const [id, doors = 'L', change] of row.homes) {
        const site = sites.get(id)
        if (!site) throw new Error('Home ' + id + ': the map has no such building in the region')
        if (taken.has(id))
          throw new Error('Home ' + id + ' has a model of its own. Take it off the list of ' + way.id)
        const entry = { site, way, row, doors, change, box: boxOf(site.points, reachOf({ row, change })) }
        this.list.push(entry)
        this.byId.set(id, [...(this.byId.get(id) ?? []), entry])
      }
  }

  private draft(entry: Entry) {
    if (entry.drafts) return entry.drafts
    const { roads, walls, ways } = surroundings()
    const plans = drafts(entry.site, entry.way, entry.row, entry.doors, roads, entry.change)
    for (const [p, back] of outriggers(plans, walls, ways)) this.yards.set(p, back)
    return (entry.drafts = plans)
  }
  /** Find what stands against the walls. */
  private attach(p: Draft) {
    if (this.attached.has(p)) return
    this.attached.add(p)
    join([p], surroundings().walls, this.drafts)
    pair([p])
    splays([p])
    if (/garage|none/.test(p.options.doorStyle ?? '')) return
    for (const { centre, wide } of frontBays(p))
      if (Math.abs(p.door - centre) < wide / 2 + 0.4)
        throw new Error('Home ' + p.id + ': the bay covers the door. Move it with `at` or make it narrower')
  }
  /** Lay the roof over this home and every one which can lie under it. */
  private roof(p: Draft) {
    if (this.roofed.has(p)) return
    const row = new Set([p])
    for (const q of row) {
      this.attach(q)
      for (const [end, next] of q.joined.entries()) {
        if (typeof next === 'boolean') continue
        this.attach(next as Draft)
        if (next.joined[1 - end] === q) row.add(next as Draft)
      }
    }
    roofs([...row])
    for (const q of row) this.roofed.add(q)
  }
  /** Lay out the ground in front of a home. The finish keeps it off the paths next door. */
  private plant(p: Draft) {
    if (this.beside.has(p)) return
    this.beside.set(p, [])
    this.roof(p)
    for (const next of p.joined) if (typeof next !== 'boolean') this.roof(next as Draft)
    this.beside.set(p, gardens([p], surroundings(), this.drafts))
  }
  private finish(p: Draft) {
    if (this.planted.has(p)) return p
    this.planted.add(p)
    this.plant(p)
    // Two homes a few degrees apart both claim the ground between them.
    for (const next of this.beside.get(p) ?? []) {
      this.plant(next)
      if (p.garden && next.garden) keepOff(p, next)
    }
    const back = this.yards.get(p)
    if (back !== undefined) {
      const next = p.joined[1]
      const items = yardItems(p, back, typeof next !== 'object' || !this.yards.has(next as Draft))
      p.garden ??= { items: [], paving: [], gates: [], left: 0, right: p.wide }
      p.garden.items.push(...items.map((item): Item => ({ ...item, thick: thickness[item.kind] })))
    }
    for (const [kind, a, b, height = 1.8, colour] of p.options.fences ?? [])
      p.garden?.items.push({ kind, a, b, thick: thickness[kind], height, colour })
    return p
  }
  private plans(entry: Entry): HomePlan[] {
    return this.draft(entry).map((p) => this.finish(p))
  }

  /** All homes in the order of their rows. */
  all() {
    return this.list.flatMap((entry) => this.plans(entry))
  }
  /** Homes a walker can reach which have a piece in this part of the map, and a few more. */
  near({ west, east, north, south }: Box) {
    const result: HomePlan[] = []
    for (const entry of this.list) {
      const { box } = entry
      if (box.west > east || box.east < west || box.north > south || box.south < north) continue
      if (this.draft(entry).every((p) => p.far)) continue
      for (const p of this.plans(entry)) if (!p.far) result.push(p)
    }
    return result
  }
  /** Ground floor of a home which has a way through it or stands behind its outline. */
  open(site: Feature): OpenFloor | undefined {
    let result: OpenFloor | undefined
    const homes = this.drafts.get(site.id) ?? []
    const own = homes.every((p) => p.options.setBack || p.options.splay)
    for (const p of homes) {
      if (p.far) continue
      if (p.options.splay) this.attach(p)
      // A home which stands back leaves the front of its outline open, and so does a splayed corner.
      // Its own walls are solid pieces. In a row this holds once every home has walls of its own.
      if (own) result = { solid: [], ceilings: [], walks: [] }
      else if (p.options.passage) {
        this.attach(p)
        result = openFloor(p) ?? result
      }
    }
    return result
  }
  /** Buildings which may have an open ground floor. */
  gaps() {
    return this.list.filter((e) => layers(e).some((o) => o.passage || o.setBack || o.splay)).map((e) => e.site)
  }

  has(id: string) {
    return this.byId.has(id)
  }
  get(id: string) {
    let plans = this.known.get(id)
    if (!plans) {
      plans = this.byId.get(id)?.flatMap((entry) => this.plans(entry))
      if (plans) this.known.set(id, plans)
    }
    return plans
  }
  get size() {
    return this.byId.size
  }
  keys() {
    return this.byId.keys()
  }
  *values() {
    for (const id of this.byId.keys()) yield this.get(id)!
  }
  *[Symbol.iterator](): Generator<[string, HomePlan[]]> {
    for (const id of this.byId.keys()) yield [id, this.get(id)!]
  }
}

/** Plan all homes of some rows. */
export const planHomes = (rows: { way: Feature; row: HomeRow }[]) => new Homes(rows).all()

/** Homes of the street files. */
export const homePlans = new Homes(
  region.roads.flatMap((way) => studies.get(way.id)?.homes?.map((row) => ({ way, row })) ?? [])
)
const solids = new Map<HomePlan, Solid[]>()
/** Garden walls, bays and other solid pieces of the homes near a place, within reach of a walker. */
export const homePieces = (box: Box) =>
  homePlans.near(box).flatMap((p) => {
    let pieces = solids.get(p)
    if (!pieces) solids.set(p, (pieces = homeSolids(p)))
    return pieces
  })
/** Those of every home. This plans them all, so leave it to tests and tools. */
export const homeEdges = () =>
  homePieces({ west: -Infinity, east: Infinity, north: -Infinity, south: Infinity })
/** Middle of the garden paths near a place, from the footway to the door, in map metres. */
export const homePaths = (box: Box) =>
  homePlans
    .near(box)
    .flatMap(({ garden, frame }) => (garden?.path ? [garden.path.map((p) => toWorld(frame, p))] : []))

const floors = new Map<Feature, OpenFloor | null | undefined>(homePlans.gaps().map((site) => [site, null]))
/** Homes whose outline is not solid all over: one passage each at most, or a front which stands back. */
export const openHomes = {
  get(site: Feature) {
    let floor = floors.get(site)
    if (floor === null) floors.set(site, (floor = homePlans.open(site)))
    return floor
  },
  has: (site: Feature) => openHomes.get(site) !== undefined,
  *[Symbol.iterator](): Generator<[Feature, OpenFloor]> {
    for (const site of floors.keys()) {
      const floor = openHomes.get(site)
      if (floor) yield [site, floor]
    }
  },
}
