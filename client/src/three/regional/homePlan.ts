import { insetCityPoint, withinCity } from '@camwalk/shared'
import { city, type Feature, type Vec2 } from '../../geo'
import { region } from '../../geo/region'
import models from '../../geo/regionalBlockViews.json'
import { foundationLevel } from '../foundations'
import { homeTypes, resolve, type Bay, type HomeChange, type HomeOptions, type HomeRow } from './homeTypes'
import type { Edging, HomeType, Wing, WingRoof } from './homeTypes'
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
export type Cover = { from: number; to: number; top: number; joined: boolean }
export type Edge = {
  p: Vec2
  q: Vec2
  face: 'front' | 'right' | 'rear' | 'left'
  /** Along the edge, what already stands against it and how high. */
  covers: Cover[]
  /** Gap to the neighbour at both ends of a party wall. The survey can draw a wedge. */
  seam?: Vec2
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
export type ItemKind = Exclude<Edging, 'open' | 'none'> | 'screen' | 'bins'
/** A straight piece of garden between two points of the home's frame. */
export type Item = { kind: ItemKind; a: Vec2; b: Vec2; thick: number; height: number }
export type Garden = { items: Item[]; paving: Vec2[][]; gates: Vec2[]; left: number; right: number }
export type HomePlan = {
  /** Building ID, with the place in the row for a shared outline. */
  id: string
  site: Feature
  seed: number
  type: HomeType
  options: HomeOptions
  frame: Frame
  wide: number
  depth: number
  /** -1 at the left end, 1 at the right end, 0 in the middle. */
  side: -1 | 0 | 1
  door: number
  bay?: Bay & { centre: number }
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
const bounds = (ring: Vec2[]) => ({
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
  const half = halfWidth(way)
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

type Segment = { a: Vec2; b: Vec2; half: number; owner: string }
const cell = 14
// Cells around the planned homes. The rest of the city stays out of the grid.
function around(plans: Draft[]) {
  const cells = new Set<number>()
  for (const { site } of plans) {
    const xs = site.points.map((p) => p[0]),
      zs = site.points.map((p) => p[1])
    const r = 32
    for (let i = Math.floor((Math.min(...xs) - r) / cell); i <= Math.floor((Math.max(...xs) + r) / cell); i++)
      for (let j = Math.floor((Math.min(...zs) - r) / cell); j <= Math.floor((Math.max(...zs) + r) / cell); j++)
        cells.add(i * 65536 + j)
  }
  return cells
}
function gridOf(segments: Iterable<Segment>, wanted: Set<number>) {
  const grid = new Map<number, Segment[]>()
  for (const s of segments) {
    const r = s.half + 1
    const [x0, x1] = [Math.min(s.a[0], s.b[0]) - r, Math.max(s.a[0], s.b[0]) + r]
    const [z0, z1] = [Math.min(s.a[1], s.b[1]) - r, Math.max(s.a[1], s.b[1]) + r]
    for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++)
      for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) {
        const key = i * 65536 + j
        if (!wanted.has(key)) continue
        const bucket = grid.get(key)
        if (bucket) bucket.push(s)
        else grid.set(key, [s])
      }
  }
  return (x: number, z: number, r = 0) => {
    const result = new Set<Segment>()
    for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++)
      for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++)
        for (const s of grid.get(i * 65536 + j) ?? []) result.add(s)
    return result
  }
}
type Grid = ReturnType<typeof gridOf>
function* wallSegments() {
  for (const f of region.buildings)
    for (let i = 0; i < f.points.length; i++)
      yield { a: f.points[i], b: f.points[(i + 1) % f.points.length], half: 0, owner: f.id }
}
function* waySegments() {
  for (const f of [...region.roads, ...city.roads])
    if (f.tags.tunnel !== 'yes')
      for (let i = 1; i < f.points.length; i++)
        yield { a: f.points[i - 1], b: f.points[i], half: halfWidth(f), owner: f.id }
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
  const lengthwise = place === 'rear' || place === 'front'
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
  // Past the end of the neighbour the wall stands free.
  const seam: Vec2 = [from < 0.35 ? gapAt(0) : 0, to > d - 0.35 ? gapAt(d) : 0]
  return { from, to, seam }
}

type Draft = HomePlan & { way: Feature; own: string; end: number }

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

function drafts(b: Feature, way: Feature, row: HomeRow, doors: string, change?: HomeChange): Draft[] {
  const { type, homes: _homes, ...common } = row
  const fill = change?.fill ?? row.fill
  const whole = frontFrame(b, change?.edge ?? row.edge ?? homeTypeEdge(type), way, fill)
  const count = doors.length
  const lines = [
    0,
    ...(change?.at ?? row.at ?? Array.from({ length: count - 1 }, (_, i) => ((i + 1) * whole.wide) / count)),
    whole.wide,
  ]
  let outline = b.points.map((p) => toLocal(whole, p))
  if (area(outline) < 0) outline.reverse()
  if (fill) {
    const { u0, u1, v0, v1 } = bounds(outline)
    outline = rect(u0, u1, v0, v1)
  }
  return Array.from(doors, (letter, i) => {
    const seed = (Number.parseInt(b.id.slice(1)) % 100003) * 7 + i * 13
    let options = resolve(type, common, change, change?.each?.[i])
    const said = [common, change, change?.each?.[i]].some((c) => c && (c.garden || c.drive))
    if (options.mix && !said) {
      const [garden, drive] = options.mix[(seed >>> 2) % options.mix.length]
      options = { ...options, garden, drive }
    }
    const wide = lines[i + 1] - lines[i]
    const back0 = count > 1 ? ownFront(outline, lines[i], lines[i + 1]) : 0
    const frame = { ...whole, ...pointOf(whole, lines[i], back0) }
    const full = tidy(outline).map(([u, v]): Vec2 => [u - lines[i], v - back0])
    let ring = full
    if (i) ring = cut(ring, [1, 0, 0])
    if (i < count - 1) ring = cut(ring, [-1, 0, wide])
    const side = letter === 'L' ? -1 : letter === 'R' ? 1 : 0
    const { v1: end } = bounds(ring)
    // The main roof ends where the outline narrows to a rear wing.
    let depth = options.depth
    if (depth === undefined) {
      const most = Math.max(acrossAt(ring, 0.6), acrossAt(ring, 2.2))
      depth = end
      for (const v of ring.map((p) => p[1]).sort((s, t) => s - t)) {
        if (v < 3.4 || v > end - 0.6 || acrossAt(ring, v + 0.12) > most * 0.8) continue
        depth = v
        break
      }
    }
    const main: Vec2 = options.main ?? [-Infinity, Infinity]
    const back = end > depth + 0.6 ? depth : Infinity
    const front = bounds(ring).v0 < -0.6 ? 0 : -Infinity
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
    const middle = slab(front, back)
    let body = middle
    if (options.main) {
      body = cut(cut(middle, [1, 0, -main[0]]), [-1, 0, main[1]])
      const low = options.side ?? 2.5
      wing(cut(middle, [-1, 0, main[0]]), 'left', low)
      wing(cut(middle, [1, 0, -main[1]]), 'right', low)
    }
    if (front === 0) wingsAt('front', -Infinity, 0, options.front ?? 2.7)
    if (back < Infinity) {
      const { rear } = options
      const slices: [number, Wing][] =
        Array.isArray(rear) && Array.isArray(rear[0])
          ? (rear as [number, Wing][])
          : [[Infinity, (rear as Wing | undefined) ?? (end - depth < 3.2 ? [2.4, 3.3] : 2.7)]]
      let from = depth
      slices.forEach(([deep, about], j) => {
        const to = j === slices.length - 1 ? Infinity : from + deep
        wingsAt('rear', from, to, about)
        from = to
      })
    }
    for (const {
      at: [l, r, f, k],
      wing: about,
    } of options.add ?? []) {
      const part: Vec2[] = [
        [l, f],
        [r, f],
        [r, k],
        [l, k],
      ]
      wing(part, k <= 0.1 ? 'front' : f >= depth - 0.1 ? 'rear' : r <= 0.1 ? 'left' : 'right', about)
    }
    const door =
      options.door !== undefined
        ? side > 0
          ? wide - options.door
          : options.door
        : side === 0
          ? wide / 2
          : side < 0
            ? Math.min(options.porch === 'arch' ? 1.1 : 0.95, wide * 0.24)
            : wide - Math.min(options.porch === 'arch' ? 1.1 : 0.95, wide * 0.24)
    let bay: Draft['bay']
    if (options.bay) {
      const size = Math.min(options.bay.wide, wide - 1.7)
      const reach = options.bay.at === undefined ? wide - size / 2 - 0.1 : options.bay.at * wide
      bay = { ...options.bay, wide: size, centre: side > 0 ? wide - reach : reach }
    }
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
const homeTypeEdge = (type: HomeType) => (homeTypes[type] as HomeOptions).edge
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

// Party walls. Use the drawn main blocks where both are in the plan and the
// surveyed outline for any other building.
function join(plans: Draft[], walls: Grid) {
  const sites = new Map<string, Draft[]>()
  for (const p of plans) sites.set(p.own, [...(sites.get(p.own) ?? []), p])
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
            edge.covers.push({ from: hit.from, to: hit.to, top, joined: false })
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
          const hit = against(a, c, s.a, s.b, 0.42)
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
          if (top < p.eaves - 1 || hit.to - hit.from < p.depth * 0.4) continue
          p.joined[edge.face === 'left' ? 0 : 1] = other ?? true
          if (hit.to - hit.from > widest) edge.seam = hit.seam
          widest = Math.max(widest, hit.to - hit.from)
        }
      }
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

const own = (p: Draft, key: 'eaves' | 'ridge') => p.options.levels?.[key === 'eaves' ? 0 : 1] ?? p[key]
/** Homes under one unbroken roof. */
function shares(a: Draft, b: Draft) {
  if (a.options.ridges === 'each' || b.options.ridges === 'each' || a.options.ridges !== b.options.ridges)
    return
  if (Math.abs(own(a, 'eaves') - own(b, 'eaves')) > 0.02 || Math.abs(own(a, 'ridge') - own(b, 'ridge')) > 0.02)
    return
  if (Math.abs(a.depth - b.depth) > 0.75 || a.options.ridgeAt !== b.options.ridgeAt) return
  if (a.options.rearEaves !== b.options.rearEaves) return
  if (a.frame.dx * b.frame.dx + a.frame.dz * b.frame.dz < 0.9975) return
  if (Math.abs(toLocal(a.frame, [b.frame.x, b.frame.z])[1]) > 0.38) return
  return Math.abs(foundationLevel(a.site) - foundationLevel(b.site)) < 0.5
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
    const depth = median(row.map((p) => p.depth))
    const rise = ridge - eaves
    const roof = (p: Draft, i: 0 | 1) => {
      const { roof: r = 'gable' } = p.options
      return Array.isArray(r) ? r[i] : r
    }
    // The outer walls can stand a little outside the front corners.
    const west = Math.min(0, Math.max(-0.6, bounds(first.main.ring).u0)),
      east = span + Math.max(0, Math.min(0.6, bounds(last.main.ring).u1 - last.wide))
    const planes: Plane[] = []
    if (rise < 0.05) planes.push([0, 0, eaves])
    else if (options.ridges === 'along') {
      const at = options.ridgeAt ?? depth / 2
      const low = options.rearEaves ?? eaves
      const front = rise / at,
        back = (ridge - low) / (depth - at)
      planes.push([0, front, eaves - front * v0], [0, -back, low + back * (v0 + depth)])
      const free = [!first.joined[0], !last.joined[1]]
      const ends = [roof(first, 0), roof(last, 1)].map((e, i) => (free[i] ? e : 'gable'))
      const hips = ends.filter((e) => e !== 'gable').length
      const slope = Math.max(front, rise / (((east - west) / Math.max(1, hips)) * 0.94))
      ends.forEach((e, i) => {
        if (e === 'gable') return
        const start = e === 'half' ? eaves + rise * 0.5 : eaves
        planes.push(i ? [-slope, 0, start + slope * east] : [slope, 0, start - slope * west])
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
const thickness: Record<ItemKind, number> = {
  hedge: 0.46,
  fence: 0.1,
  picket: 0.08,
  wall: 0.23,
  rail: 0.08,
  screen: 0.08,
  bins: 0.72,
}
/** Bay against the wall, in U and distance from the wall. Clockwise from outside, as four corners. */
export function bayRing({ shape, wide, out }: Bay, centre: number): Vec2[] {
  const splay = shape === 'square' ? 0.02 : Math.min(shape === 'bow' ? out * 0.7 : out * 0.86, wide * 0.27)
  return [
    [centre - wide / 2, 0],
    [centre - wide / 2 + splay, out],
    [centre + wide / 2 - splay, out],
    [centre + wide / 2, 0],
  ]
}
/** Glazed porch in front of the door. */
export const porchBox = { wide: 1.9, out: 1.25, high: 2.55 }

function gardens(plans: Draft[], walls: Grid, ways: Grid) {
  const sites = new Set(plans.map((p) => p.own))
  const roads = new Map(region.roads.map((f) => [f.id, f]))
  const clear = (p: Draft, at: Vec2, own: number) => {
    const [x, z] = toWorld(p.frame, at)
    for (const s of ways(x, z)) if (distance(x, z, s) < s.half + 0.3 + own) return false
    return true
  }
  for (const p of plans) {
    const { options, frame, wide, door, depth, seed } = p
    const { garden = 'open', drive = 'none' } = options
    if (p.far || garden === 'none') continue
    const way = (options.road && roads.get(options.road)) || p.way
    const offset = options.footway ?? boundary(way)
    // Intersect the outward normal with the back of the footway.
    function reach(u: number) {
      const [px, pz] = toWorld(frame, [u, 0])
      let best = Infinity
      for (let i = 1; i < way.points.length; i++) {
        const [ax, az] = way.points[i - 1],
          [bx, bz] = way.points[i]
        const d = Math.hypot(bx - ax, bz - az)
        if (d < 0.01) continue
        const s = (bx - ax) / d,
          t = (bz - az) / d
        const dot = s * frame.dx + t * frame.dz
        if (Math.abs(dot) < 0.8) continue
        const out = ((az - pz) * s - (ax - px) * t - Math.sign(dot) * offset) / dot
        const at = (px - ax - out * frame.dz) * s + (pz - az + out * frame.dx) * t
        if (out > 0.4 && out < 26 && at > -3 && at < d + 3) best = Math.min(best, out)
      }
      return best
    }
    // Ground beside a free end, shared fairly with the next house.
    const beside = [0, 1].map((s) => {
      if (p.joined[s]) return { gap: 0, next: true }
      let gap = 8,
        owner = ''
      const start = s ? wide : 0,
        turn = s ? 1 : -1
      for (const v of [0.3, depth / 2, depth - 0.3])
        for (let r = 0.1; r < 8 && r < gap; r += 0.1) {
          const [x, z] = toWorld(frame, [start + turn * r, v])
          for (const wall of walls(x, z))
            if (wall.owner !== p.own && distance(x, z, wall) < 0.08 && r < gap) {
              gap = r
              owner = wall.owner
            }
        }
      gap = owner ? gap / 2 : 1.7
      gap = Math.min(gap, 3)
      const free = (g: number) => {
        for (let v = -Math.min(8, reach(start)); v < 1; v += 0.5)
          if (v > -30 && !clear(p, [start + turn * g, v], 0.2)) return false
        return true
      }
      while (gap > 0.1 && !free(gap)) gap -= 0.15
      return { gap: Math.max(0, gap), next: sites.has(owner) }
    })
    const left = -beside[0].gap,
      right = wide + beside[1].gap
    const depths = [reach(Math.max(left, -0.2)), reach(door), reach(Math.min(right, wide + 0.2))]
    const paving: Vec2[][] = [],
      items: Item[] = [],
      gates: Vec2[] = []
    if (depths.some((d) => !Number.isFinite(d)) || depths[1] < 0.45) {
      // A home off the street keeps a short path at the door.
      paving.push(rect(door - pathHalf, door + pathHalf, -1.6, -0.02))
      p.garden = { items, paving, gates, left, right }
      continue
    }
    const line = (u: number) => {
      const f = (u - Math.max(left, -0.2)) / (Math.min(right, wide + 0.2) - Math.max(left, -0.2))
      return depths[0] + (depths[2] - depths[0]) * f
    }
    const skirt = Math.max(0.05, 0.27)
    function pave(from: number, to: number) {
      paving.push([
        [from, -line(from) - skirt],
        [to, -line(to) - skirt],
        [to, -0.02],
        [from, -0.02],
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
    const path: Vec2 = [door - pathHalf, door + pathHalf]
    if (kind === 'side') {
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
    for (const g of gates) pave(...g)

    const edging: ItemKind | undefined = garden === 'open' ? undefined : garden
    const height = (k: ItemKind) =>
      k === 'hedge'
        ? 1.05 + (seed % 5) * 0.11
        : k === 'fence'
          ? 0.95 + (seed % 3) * 0.12
          : k === 'wall'
            ? 0.62 + (seed % 3) * 0.1
            : k === 'screen'
              ? 1.8
              : k === 'bins'
                ? 1.07
                : 0.92
    // Keep only the runs which leave every mapped way open.
    function add(k: ItemKind, a: Vec2, b: Vec2, least = 0.45) {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (long < least) return
      const steps = Math.max(1, Math.ceil(long / 0.4))
      const at = (i: number): Vec2 => [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps]
      let start = -1
      for (let i = 0; i <= steps + 1; i++) {
        const good = i <= steps && clear(p, at(i), thickness[k] / 2)
        if (good && start < 0) start = i
        if (good || start < 0) continue
        if (i - 1 > start && ((i - 1 - start) * long) / steps >= least)
          items.push({ kind: k, a: at(start), b: at(i - 1), thick: thickness[k], height: height(k) })
        start = -1
      }
    }
    if (edging && deep > 0.75) {
      const stops = gates.slice().sort((a, b) => a[0] - b[0])
      let from = left + 0.05
      for (const [g0, g1] of [...stops, [right - 0.05, right] as Vec2]) {
        const to = Math.min(g0, right - 0.05)
        if (to > from) add(edging, [from, -line(from)], [to, -line(to)])
        from = Math.max(from, g1)
      }
      // Each home keeps the boundary on its left. The last one closes the row.
      const divider: ItemKind = edging === 'wall' || edging === 'rail' ? 'fence' : edging
      const half = thickness[divider] / 2 + 0.03
      const stop = (u: number) => {
        const { bay } = p
        const near = bay && Math.abs(u - bay.centre) < bay.wide / 2 + 0.4
        return -(near ? bay.out + 0.45 : 0.9)
      }
      for (const t of [0, 1]) {
        if (t && beside[1].next) continue
        const u = t ? right - half : left + half
        if (gates.some(([g0, g1]) => u > g0 - half && u < g1 + half)) continue
        add(divider, [u, -line(u) + thickness[edging] / 2 + 0.02], [u, stop(u)], 0.8)
      }
    }
    // Side gates at the corner of the house.
    if (options.screen)
      for (const t of [0, 1]) {
        if (p.joined[t] || beside[t].gap < 0.55) continue
        if (t) add('screen', [wide + 0.02, 0.8], [right - 0.02, 0.8], 0.4)
        else add('screen', [left + 0.02, 0.8], [-0.02, 0.8], 0.4)
      }
    if (options.bins ?? (seed % 4 === 0 && deep > 3)) {
      const u = p.side > 0 ? left + 1.15 : right - 1.15
      const v = -line(u) + 0.95
      if (!gates.some(([g0, g1]) => u + 0.75 > g0 && u - 0.75 < g1)) add('bins', [u - 0.62, v], [u + 0.62, v])
    }
    p.garden = { items, paving, gates, left, right }
  }
}
const rect = (u0: number, u1: number, v0: number, v1: number): Vec2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]

/** Solid pieces outside the surveyed outlines, as four corners and a height. */
export const homeEdges: (Feature & { height: number })[] = []
function solids(p: HomePlan) {
  // Same turn as the gardens of the older terraces, seen from above.
  const guard = (label: string, local: Vec2[], height: number) => {
    const ring = area(local) > 0 ? local : local.slice().reverse()
    homeEdges.push({ id: p.id + '-' + label, tags: {}, height, points: ring.map((q) => toWorld(p.frame, q)) })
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
  const { bay, options } = p
  if (bay && bay.storeys !== 'upper')
    guard(
      'bay',
      bayRing(bay, bay.centre).map(([u, out]): Vec2 => [u, -out]),
      2.6
    )
  if (options.porch === 'glazed')
    guard(
      'porch',
      rect(p.door - porchBox.wide / 2, p.door + porchBox.wide / 2, -porchBox.out, 0),
      porchBox.high
    )
  if (options.fill) for (const { ring } of [p.main, ...p.wings]) if (ring.length) guard('main', ring, p.eaves)
  options.add?.forEach(({ at: [l, r, f, k], wing }, i) => {
    if (!explain(wing).open) guard('wing-' + i, rect(l, r, f, k), explain(wing).eaves)
  })
}

/** Plan homes from street data. The first pass finds party walls between all of them. */
export function planHomes(rows: { way: Feature; row: HomeRow }[]): HomePlan[] {
  const sites = new Map(region.buildings.map((b) => [b.id, b]))
  // A model of its own takes over the whole building and its garden.
  for (const { id } of models) sites.delete(id)
  const plans: Draft[] = []
  for (const { way, row } of rows)
    for (const [id, doors = 'L', change] of row.homes) {
      const site = sites.get(id)
      if (site) plans.push(...drafts(site, way, row, doors, change))
    }
  const near = around(plans)
  const walls = gridOf(wallSegments(), near)
  join(plans, walls)
  roofs(plans)
  gardens(plans, walls, gridOf(waySegments(), near))
  return plans
}

/** Homes by building ID, from the left of each outline. */
export const homePlans = new Map<string, HomePlan[]>()
const listed = region.roads.flatMap((way) => studies.get(way.id)?.homes?.map((row) => ({ way, row })) ?? [])
if (listed.length)
  for (const plan of planHomes(listed)) {
    if (!plan.far) solids(plan)
    homePlans.set(plan.site.id, [...(homePlans.get(plan.site.id) ?? []), plan])
  }
