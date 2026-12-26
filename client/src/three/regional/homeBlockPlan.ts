import { insetCityPoint, withinCity } from '@camwalk/shared'
import { city, type Feature, type Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import { letters, resolveBlock, type Bar, type BlockOptions, type BlockRow } from './homeBlocks'
import type { Picture, RoofOptions, Size } from './homeBlocks'
import {
  area,
  bounds,
  heightAt,
  mixed,
  roofHeight,
  thickness,
  toLocal,
  toWorld,
  type Frame,
  type Item,
  type OpenFloor,
  type Plane,
} from './homePlan'
import { studies } from './streetStudies'

// Lay out the blocks of flats named in the street files. A block is one or
// more volumes: the building itself, a top storey set back on its roof and
// small parts beside it. Each volume has an outline, a roof made of parts and
// walls with openings. homeBlockPaint.ts draws them and navigation takes its
// solids and paths from the same plan, so keep rendering code out of here.

/** One part of a roof. Its height is the lowest of its slopes and the highest part shows. */
export type Part = {
  /** Corners, or none where it covers the whole volume. */
  ring?: Vec2[]
  planes: Plane[]
  flat: boolean
  parapet: number
  cover?: string
  /** How far beyond its corners it still holds. The survey is a little out. */
  reach: number
}
export type Opening = {
  letter: string
  /** Middle along the wall as seen from outside. */
  x: number
  w: number
  low: number
  top: number
  /** Depth of a recess, or of the parking below the block. */
  deep: number
  lights: number
  floor: number
  /** Floor level of the opening. */
  level: number
  /** From side to side of its bay. */
  cell: Vec2
  /** Storeys of a canted bay or a stair. */
  storeys?: number
  /** Finish of the flower box below it. */
  box?: string
}
/** Stretch of a wall under one slope: from X0 to X1, with its top at both ends. */
export type Stretch = { x0: number; x1: number; y0: number; y1: number; part?: Part }
export type Patch = { x0: number; x1: number; y0: number; y1: number; finish: string }
export type Wall = {
  p: Vec2
  q: Vec2
  /** Edges of the original outline in it. */
  source: number[]
  /** `step` stands on a lower roof of the same volume. */
  kind: 'outer' | 'party' | 'step'
  stretches: Stretch[]
  /** Foot of the wall where that is not the ground. */
  foot?: number
  openings: Opening[]
  patches: Patch[]
  /** Lines between the bays. */
  bays: number[]
}
export type Volume = {
  ring: Vec2[]
  options: BlockOptions
  /** Roof it stands on. Without one it stands on the ground. */
  foot?: number
  /** Hangs on the wall, so its underside shows. */
  hung?: boolean
  /** Floor levels, with the top of the walls as the last. */
  floors: number[]
  parts: Part[]
  /** Roof level where no part reaches. */
  deck: number
  walls: Wall[]
}
export type BlockPath = { line: Vec2[]; wide: number; door: boolean }
export type BlockPlan = {
  id: string
  site: Feature
  frame: Frame
  datum: number
  seed: number
  far: boolean
  options: BlockOptions
  volumes: Volume[]
  items: Item[]
  paths: BlockPath[]
  /** Open parking and passages below the first floor, as four corners. */
  under: { ring: Vec2[]; through: boolean }[]
  /** Paving below the access decks. */
  strips: Vec2[][]
  /** Doors without a way to the street, and other things worth a look. */
  notes: string[]
}

type Run = { p: Vec2; q: Vec2; source: number[] }
const lengthOf = ({ p, q }: Pick<Run, 'p' | 'q'>) => Math.hypot(q[0] - p[0], q[1] - p[1])
export const along = ({ p, q }: Pick<Run, 'p' | 'q'>, x: number): Vec2 => {
  const d = lengthOf({ p, q })
  return [p[0] + ((q[0] - p[0]) * x) / d, p[1] + ((q[1] - p[1]) * x) / d]
}
/** A point beside a wall, on the outer side. */
export const beside = (wall: Pick<Run, 'p' | 'q'>, x: number, out: number): Vec2 => {
  const d = lengthOf(wall)
  const [u, v] = along(wall, x)
  return [u + ((wall.q[1] - wall.p[1]) * out) / d, v - ((wall.q[0] - wall.p[0]) * out) / d]
}
export function within([u, v]: Vec2, ring: Vec2[]) {
  let result = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]]
    if (a[1] > v !== b[1] > v && u < ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]) + a[0]) result = !result
  }
  return result
}
/** Inside a convex ring, or no farther out than `reach`. */
const holds = ({ ring, reach }: Part, p: Vec2, extra = 0) =>
  !ring ||
  ring.every((a, i) => {
    const b = ring[(i + 1) % ring.length]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / d > -reach - extra
  })
/** The part which shows at a point, if any. */
export function shown(parts: Part[], p: Vec2, but?: Part) {
  let best: Part | undefined,
    top = -Infinity
  for (const part of parts) {
    if (part === but || !holds(part, p)) continue
    const y = roofHeight(part.planes, p)
    if (y > top + 1e-6) [best, top] = [part, y]
  }
  return best
}

/** Survey points on a straight wall only split it. Put their pieces together. */
function straightened(runs: Run[]) {
  const walls = runs.filter((r) => lengthOf(r) > 0.03)
  for (let i = 0; i < walls.length && walls.length > 3; ) {
    const a = walls[i],
      b = walls[(i + 1) % walls.length]
    const d = lengthOf({ p: a.p, q: b.q })
    const off =
      Math.abs((b.q[0] - a.p[0]) * (a.q[1] - a.p[1]) - (b.q[1] - a.p[1]) * (a.q[0] - a.p[0])) / (d || 1)
    const turn =
      Math.abs((a.q[0] - a.p[0]) * (b.q[1] - b.p[1]) - (a.q[1] - a.p[1]) * (b.q[0] - b.p[0])) /
      (lengthOf(a) * lengthOf(b))
    const on = (a.q[0] - a.p[0]) * (b.q[0] - b.p[0]) + (a.q[1] - a.p[1]) * (b.q[1] - b.p[1]) > 0
    if (on && turn < 0.07 && off < 0.16) {
      walls.splice(i, 1, { p: a.p, q: b.q, source: [...a.source, ...b.source] })
      walls.splice((i + 1) % (walls.length || 1), 1)
      i = 0
    } else i++
  }
  // The ends still have to meet.
  walls.forEach((w, i) => (walls[(i + 1) % walls.length].p = w.q))
  return walls
}

type Box = { from: Vec2; t: Vec2; n: Vec2; long: number; deep: number }
const corners = ({ from: [u, v], t, n, long, deep }: Box, s0 = 0, s1 = long, d0 = 0, d1 = deep): Vec2[] =>
  (
    [
      [s0, d0],
      [s1, d0],
      [s1, d1],
      [s0, d1],
    ] as Vec2[]
  ).map(([s, d]) => [u + s * t[0] + d * n[0], v + s * t[1] + d * n[1]])
/** Roof of a rectangle. Its first side is the front. */
function shape(box: Box, o: RoofOptions & { overhang?: number }, slope?: number): Part[] {
  const { from, t, n, long, deep } = box
  const { roof = 'gable', eaves = 5.5, cover } = o
  const lengthwise = o.ridges ? o.ridges === 'along' : long >= deep || roof === 'mono' || roof === 'lean'
  const span = lengthwise ? deep : long,
    run = lengthwise ? long : deep
  const pitched = roof !== 'flat' && (o.ridge ?? eaves) > eaves
  const reach = pitched || !o.parapet ? Math.max(0.35, o.overhang ?? 0) : 0.05
  const parapet = pitched ? 0 : (o.parapet ?? 0)
  /** Height rises by k per metre from a side, given across or along the ridge. */
  const rising = (across: boolean, back: boolean, k: number, start: number): Plane => {
    const [axis, far] = across === lengthwise ? [n, deep] : [t, long]
    const at = axis[0] * from[0] + axis[1] * from[1]
    return back
      ? [-k * axis[0], -k * axis[1], start + k * (at + far)]
      : [k * axis[0], k * axis[1], start - k * at]
  }
  const part = (planes: Plane[], ring = corners(box)): Part => ({
    ring,
    planes,
    flat: !pitched,
    parapet,
    cover,
    reach,
  })
  if (!pitched) return [part([[0, 0, eaves]])]
  const ridge = o.ridge!
  if (roof === 'mono') return [part([rising(true, false, (ridge - eaves) / span, eaves)])]
  if (roof === 'lean') return [part([rising(true, true, (ridge - eaves) / span, eaves)])]
  if (roof === 'butterfly') {
    const k = (ridge - eaves) / (span / 2)
    const halves = lengthwise
      ? [corners(box, 0, long, 0, deep / 2), corners(box, 0, long, deep / 2, deep)]
      : [corners(box, 0, long / 2), corners(box, long / 2, long)]
    return halves.map((ring, i) => ({ ...part([rising(true, !!i, -k, ridge)], ring), reach: 0.02 }))
  }
  if (roof === 'zigzag') {
    const count = o.gables ?? Math.max(1, Math.round(long / 6))
    const wide = long / count
    const k = (ridge - eaves) / (wide / 2)
    return Array.from({ length: count }, (_, i) => {
      const own: Box = {
        ...box,
        from: [from[0] + i * wide * t[0], from[1] + i * wide * t[1]],
        long: wide,
      }
      const s = own.from[0] * t[0] + own.from[1] * t[1]
      return {
        ...part(
          [
            [k * t[0], k * t[1], eaves - k * s],
            [-k * t[0], -k * t[1], eaves + k * (s + wide)],
          ],
          corners(own)
        ),
        reach: i && i < count - 1 ? 0.02 : 0.35,
      }
    })
  }
  if (roof === 'mansard') {
    const [up, within] = o.knee ?? [2.2, 0.8]
    const k = (ridge - eaves - up) / (span / 2 - within)
    const steep = up / within
    return [
      part([
        rising(true, false, steep, eaves),
        rising(true, true, steep, eaves),
        rising(true, false, k, eaves + up - k * within),
        rising(true, true, k, eaves + up - k * within),
      ]),
    ]
  }
  const low = o.rearEaves ?? eaves,
    at = o.ridgeAt ?? span / 2
  const k = slope ?? (ridge - eaves) / (o.crown ?? at)
  const back = slope ?? (ridge - low) / (o.crown ?? span - at)
  const planes = [rising(true, false, k, eaves), rising(true, true, back, low)]
  if (o.crown) planes.push([0, 0, ridge])
  if (roof === 'hip') {
    const end = Math.max(k, o.crown ? 0 : (k * span) / 2 / (run * 0.48))
    const [first, last] = lengthwise ? ['left', 'right'] : ['front', 'rear']
    if (o.gableEnd !== first) planes.push(rising(false, false, end, eaves))
    if (o.gableEnd !== last) planes.push(rising(false, true, end, eaves))
  }
  return [part(planes)]
}

/** Many-sided roof which rises to a point. */
function turret([u, v, radius]: [number, number, number], sides: number, o: RoofOptions): Part {
  const { eaves = 5.5, ridge = eaves } = o
  const turn = (i: number) => (i * 2 * Math.PI) / sides
  const far = radius / Math.cos(Math.PI / sides)
  const k = (ridge - eaves) / radius
  return {
    ring: Array.from({ length: sides }, (_, i): Vec2 => {
      const a = turn(i - 0.5)
      return [u + far * Math.cos(a), v + far * Math.sin(a)]
    }),
    planes: Array.from({ length: sides }, (_, i): Plane => {
      const [a, b] = [-k * Math.cos(turn(i)), -k * Math.sin(turn(i))]
      return [a, b, eaves + k * radius - a * u - b * v]
    }),
    flat: k <= 0,
    parapet: k > 0 ? 0 : (o.parapet ?? 0),
    cover: o.cover,
    reach: 0.35,
  }
}

/** Large rectangles which together cover an outline whose walls stand square to each other. */
export function rectangles(ring: Vec2[]): [number, number, number, number][] {
  const lines = (axis: 0 | 1) => {
    const found: { low: number; high: number }[] = []
    for (const at of ring.map((p) => p[axis]).sort((a, b) => a - b)) {
      const last = found.at(-1)
      if (last && at - last.low < 1.05) last.high = at
      else found.push({ low: at, high: at })
    }
    return found
  }
  const [us, vs] = [lines(0), lines(1)]
  const mid = (l: { low: number; high: number }) => (l.low + l.high) / 2
  const cells = us.slice(1).map((u, i) =>
    vs.slice(1).map((v, j) => {
      const p: Vec2 = [(mid(u) + mid(us[i])) / 2, (mid(v) + mid(vs[j])) / 2]
      return { inside: within(p, ring), size: (mid(u) - mid(us[i])) * (mid(v) - mid(vs[j])), taken: false }
    })
  )
  type Found = [i0: number, i1: number, j0: number, j1: number]
  const all: Found[] = []
  for (let i0 = 0; i0 < cells.length; i0++)
    for (let j0 = 0; j0 < vs.length - 1; j0++)
      for (let i1 = i0; i1 < cells.length && cells[i1][j0].inside; i1++)
        for (let j1 = j0; j1 < vs.length - 1; j1++) {
          let full = true
          for (let i = i0; i <= i1; i++) full &&= cells[i][j1].inside
          if (!full) break
          all.push([i0, i1, j0, j1])
        }
  const result: [number, number, number, number][] = []
  const size = ([i0, i1, j0, j1]: Found, free: boolean) => {
    let sum = 0
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) if (!free || !cells[i][j].taken) sum += cells[i][j].size
    return sum
  }
  while (result.length < 8) {
    let best: Found | undefined,
      score = result.length ? 5 : 0
    for (const f of all) {
      const value = size(f, true) + 0.02 * size(f, false)
      if (size(f, true) > (result.length ? 4 : 0) && value > score + 1e-6) [best, score] = [f, value]
    }
    if (!best) break
    const [i0, i1, j0, j1] = best
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) cells[i][j].taken = true
    result.push([us[i0].low, us[i1 + 1].high, vs[j0].low, vs[j1 + 1].high])
  }
  return result
}

const upright = ([l, r, f, b]: [number, number, number, number]): Box => ({
  from: [l, f],
  t: [1, 0],
  n: [0, 1],
  long: r - l,
  deep: b - f,
})
function wallBox(wall: Run, deep: number, [left, right]: Vec2 = [0, 0]): Box {
  const long = lengthOf(wall)
  const t: Vec2 = [(wall.q[0] - wall.p[0]) / long, (wall.q[1] - wall.p[1]) / long]
  return {
    from: [wall.p[0] - left * t[0], wall.p[1] - left * t[1]],
    t,
    n: [-t[1], t[0]],
    long: long + left + right,
    deep,
  }
}

function roofOf(id: string, runs: Run[], ring: Vec2[], o: BlockOptions): Part[] {
  const named = (edge: number) => {
    const wall = runs.find((r) => r.source.includes(edge))
    if (!wall) throw new Error('Block ' + id + ' has no edge ' + edge)
    return wall
  }
  const pitched = (r: RoofOptions) => r.roof !== 'flat' && (r.ridge ?? 0) > (r.eaves ?? 0)
  const own: RoofOptions & { overhang?: number } = {
    roof: o.roof,
    eaves: o.eaves,
    ridge: o.ridge,
    ridges: o.ridges,
    knee: o.knee,
    gables: o.gables,
    gableEnd: o.gableEnd,
    ridgeAt: o.ridgeAt,
    rearEaves: o.rearEaves,
    crown: o.crown,
    parapet: o.parapet,
    cover: o.cover,
    overhang: o.overhang,
  }
  const parts: Part[] = []
  if (o.bars) {
    // The first part sets the slope of the others unless they name a ridge.
    let slope: number | undefined
    for (const bar of o.bars as Bar[]) {
      if ('turret' in bar) {
        parts.push(turret(bar.turret, bar.sides ?? 8, { ...own, ...bar }))
        continue
      }
      const box = 'at' in bar ? upright(bar.at) : wallBox(named(bar.edge), bar.deep, bar.more)
      const all = { ...own, ...bar }
      const free = bar.ridge === undefined && bar.eaves === undefined
      parts.push(...shape(box, all, free ? slope : undefined))
      if (pitched(all) && /gable|hip/.test(all.roof ?? 'gable'))
        slope ??= ((all.ridge ?? 0) - (all.eaves ?? 0)) / (Math.min(box.long, box.deep) / 2)
    }
  } else if (!pitched(own))
    parts.push({
      planes: [[0, 0, o.eaves!]],
      flat: true,
      parapet: o.parapet ?? 0,
      cover: undefined,
      reach: 0,
    })
  else {
    const { u0, u1, v0, v1 } = bounds(ring)
    const boxes =
      area(ring) > 0.87 * (u1 - u0) * (v1 - v0) || /butterfly|zigzag|mono|lean/.test(o.roof ?? '')
        ? [[u0, u1, v0, v1] as [number, number, number, number]]
        : rectangles(ring)
    const span = Math.min(boxes[0][1] - boxes[0][0], boxes[0][3] - boxes[0][2])
    const slope = (o.ridge! - o.eaves!) / (span / 2)
    boxes.forEach((b, i) => {
      const narrow = Math.min(b[1] - b[0], b[3] - b[2])
      // A wider part would rise above the ridge.
      const flatter = Math.min(slope, (o.ridge! - o.eaves!) / (narrow / 2))
      const plain = { ...own, ridges: undefined, ridgeAt: undefined, rearEaves: undefined, gableEnd: undefined }
      parts.push(...shape(upright(b), i ? plain : own, i ? flatter : undefined))
    })
  }
  for (const [edge, at = 0.5, wide, rise] of o.gablets ?? []) {
    const wall = named(edge)
    const long = lengthOf(wall)
    const w = Math.min(wide ?? long, long)
    const x = Math.max(w / 2, Math.min(long - w / 2, long * at))
    const start = shown(parts, beside(wall, x, -0.1))
    const eaves = start ? roofHeight(start.planes, along(wall, x)) : o.eaves!
    const box = wallBox(wall, 1, [-(x - w / 2), -(long - x - w / 2)])
    // Back into the main slope as far as the small ridge can show.
    const up = rise ?? w * 0.42
    let deep = 0.6
    while (deep < 9 && start && roofHeight(start.planes, beside(wall, x, -deep)) < eaves + up) deep += 0.2
    // The small roof comes out over the eaves of the main one.
    const out: Box = {
      ...box,
      from: [box.from[0] - 0.35 * box.n[0], box.from[1] - 0.35 * box.n[1]],
      deep: deep + 0.35,
    }
    parts.push({
      ...shape(out, { ...own, roof: 'gable', ridges: 'across', eaves, ridge: eaves + up })[0],
      reach: 0.02,
    })
  }
  return parts
}

/** Where the roof changes along a line, with its height on both sides of every change. */
function profile(
  run: Pick<Run, 'p' | 'q'>,
  parts: Part[],
  inward: number,
  deck: number,
  but?: Part
): Stretch[] {
  const long = lengthOf(run)
  const { p, q } = run
  const stops = [0, 1]
  const cross = (s: number, e: number) => {
    if (s * e < 0) stops.push(s / (s - e))
  }
  const planes: Plane[] = []
  for (const part of parts) {
    if (part === but) continue
    planes.push(...part.planes)
    part.ring?.forEach((a, i) => {
      const b = part.ring![(i + 1) % part.ring!.length]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const side = (c: Vec2) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / d + part.reach
      cross(side(beside(run, 0, -inward)), side(beside(run, long, -inward)))
    })
  }
  for (let i = 0; i < planes.length; i++)
    for (let j = 0; j < i; j++)
      cross(heightAt(planes[i], p) - heightAt(planes[j], p), heightAt(planes[i], q) - heightAt(planes[j], q))
  stops.sort((a, b) => a - b)
  const result: Stretch[] = []
  for (let i = 1; i < stops.length; i++) {
    const [x0, x1] = [stops[i - 1] * long, stops[i] * long]
    if (x1 - x0 < 0.01) continue
    const part = shown(parts, beside(run, (x0 + x1) / 2, -inward), but)
    const y = (x: number) => (part ? roofHeight(part.planes, along(run, x)) : deck)
    const [y0, y1] = [y(x0), y(x1)]
    const last = result.at(-1)
    if (last && last.part === part && Math.abs(last.y1 - y0) < 1e-3) {
      const slope = (last.y1 - last.y0) / (last.x1 - last.x0)
      if (Math.abs(slope - (y1 - y0) / (x1 - x0)) < 1e-3) {
        ;[last.x1, last.y1] = [x1, y1]
        continue
      }
    }
    result.push({ x0: last ? last.x1 : x0, x1, y0, y1, part })
  }
  if (result.length) result.at(-1)!.x1 = long
  return result
}

const usualSize: Record<string, Size> = {
  w: [1.2, 1.25, 2],
  W: [1.9, 1.25, 3],
  n: [0.62, 1.25, 1],
  s: [0.7, 0.62, 1],
  F: [1.1, 2.1, 1],
  J: [1.35, 2.1, 2],
  P: [0.95, 1.4, 1],
  B: [2, 2.1, 3],
  R: [2.6, 2.3, 3],
  A: [2.5, 2.05, 1],
  C: [2.2, 1.35, 3],
  g: [1.5, 2.2, 2],
  I: [1.75, 2.2, 2],
  X: [9, 2.25, 2],
  D: [1.55, 2.4, 2],
  d: [1, 2.1, 1],
  G: [2.3, 2.1, 0],
  L: [1.8, 2.1, 0],
  U: [9, 2.45, 0],
  T: [3, 2.6, 0],
}
/** A line of a picture for each storey from the ground, the loft last. */
function storeys(picture: Picture, floors: number, about: string): string[] {
  const n = picture.length
  if (picture.some((row) => row.length !== picture[0].length))
    throw new Error(about + ': the lines of a picture need the same number of bays')
  for (const letter of picture.join(''))
    if (!letters.includes(letter)) throw new Error(about + ': no opening is called ' + letter)
  if (n > floors + 1) throw new Error(about + ': the picture has more lines than there are storeys')
  if (n >= floors) return picture.slice().reverse()
  if (n > 3) throw new Error(about + ': give one line for each storey, or up to three')
  return Array.from({ length: floors }, (_, f) =>
    n === 1 ? picture[0] : f === 0 ? picture[n - 1] : n === 3 && f === floors - 1 ? picture[0] : picture[n - 2]
  )
}
/** The same picture for a wall of another length. */
function fitted(rows: string[], count: number) {
  const n = rows[0].length
  const door = /[Dd]/.exec(rows[0])?.index
  const line = Array.from({ length: count }, (_, i) => i % n)
  // A short wall keeps the door, and a long one has a stair for every ten metres or so.
  if (door !== undefined && !line.includes(door)) line[count >> 1] = door
  return rows.map((row) => line.map((i) => row[i]).join(''))
}

type Blocked = { from: number; to: number; top: number; low?: number }
function openingsOf(
  wall: Run & { stretches: Stretch[] },
  rows: string[],
  bays: number[],
  o: BlockOptions,
  floors: number[],
  blocked: Blocked[],
  foot: number
): Opening[] {
  const result: Opening[] = []
  const long = lengthOf(wall)
  const roofAt = (from: number, to: number) => {
    let low = Infinity
    for (const { x0, x1, y0, y1 } of wall.stretches) {
      const [a, b] = [Math.max(from, x0), Math.min(to, x1)]
      if (b <= a) continue
      for (const x of [a, b]) low = Math.min(low, y0 + ((x - x0) / (x1 - x0)) * (y1 - y0))
    }
    return low
  }
  const count = bays.length - 1
  const done = new Set<string>()
  rows.forEach((row, f) => {
    for (let i = 0; i < count; i++) {
      const letter = row[i]
      if (letter === '.' || done.has(f + ':' + i)) continue
      const level = floors[f] ?? floors.at(-1)! + 0.1
      const high = (floors[f + 1] ?? level + 2.9) - level
      const l = bays[i]
      let r = bays[i + 1]
      const [w0, h0, lights] = o.sizes?.[letter] ?? usualSize[letter]
      // Open parking runs on from bay to bay between posts.
      let wide = 1
      if (letter === 'U') while (row[i + 1] === 'U') [r, wide] = [bays[++i + 1], wide + 1]
      let x = (l + r) / 2
      let w = Math.min(letter === 'U' ? Infinity : w0, r - l - (/[XUgIT]/.test(letter) ? 0.34 : 0.3))
      let storey = 1
      let top = level + Math.min(o.head ?? 2.2, high - 0.3)
      let low = Math.max(level + 0.04, top - h0)
      if (/[FJBR]/.test(letter)) low = Math.max(level + 0.06, Math.min(top - 1.7, low))
      if (letter === 'X') [low, top] = [level + 0.12, level + high - 0.32]
      if (letter === 's') [low, top] = [top - h0, top]
      if (/[gCI]/.test(letter)) {
        while (rows[f + storey]?.[i] === letter && f + storey < floors.length - 1)
          done.add(f + storey++ + ':' + i)
        const last = floors[f + storey] ?? level + high
        ;[low, top] = letter === 'g' ? [level + (f ? 0.1 : 0.5), last - 0.45] : [level, last - 0.12]
        if (letter === 'I') [low, top] = [f ? level + 0.12 : foot, last - 0.25]
      }
      if (/[DdGLUT]/.test(letter)) {
        low = f ? level : foot
        top = level + Math.min(h0, high - 0.25)
      }
      if (letter === 'P') x -= 0.12
      const roof = roofAt(Math.max(0, x - w / 2), Math.min(long, x + w / 2)) - (letter === 'C' ? 0.05 : 0.16)
      if (top > roof) {
        if (roof - low < Math.min(0.75, h0)) continue
        top = roof
      }
      const shut = blocked.some(
        (b) =>
          b.from < x + w / 2 - 0.05 && b.to > x - w / 2 + 0.05 && b.top > low + 0.3 && (b.low ?? 0) < top - 0.1
      )
      if (shut) continue
      result.push({
        letter,
        x,
        w,
        low,
        top,
        deep: { R: 1.35, I: 0.6, U: o.parking ?? 5.2 }[letter] ?? 0.1,
        lights: letter === 'U' ? wide : lights,
        floor: f,
        level,
        cell: [l, r],
        storeys: storey,
      })
    }
  })
  return result
}
/** Panels of one finish as large rectangles. */
function patchesOf(rows: string[], bays: number[], o: BlockOptions, floors: number[], stretches: Stretch[]) {
  const result: Patch[] = []
  rows.forEach((row, f) => {
    for (let i = 0; i < row.length; ) {
      const letter = row[i]
      let j = i + 1
      while (row[j] === letter) j++
      const finish = o.finishes?.[letter]
      if (letter !== '.') {
        if (!finish) throw new Error('No finish is called ' + letter)
        const [x0, x1] = [bays[i], bays[j]]
        const y0 = floors[f] - (f ? 0.12 : -0.15)
        const highest = Math.min(
          ...stretches.filter((s) => s.x1 > x0 + 0.05 && s.x0 < x1 - 0.05).flatMap((s) => [s.y0, s.y1])
        )
        const y1 = f + 1 >= floors.length - 1 ? highest - 0.02 : floors[f + 1] - 0.12
        const below = result.find((p) => p.x0 === x0 && p.x1 === x1 && p.finish === finish && p.y1 === y0)
        if (below) below.y1 = y1
        else if (y1 - y0 > 0.2) result.push({ x0, x1, y0, y1, finish })
      }
      i = j
    }
  })
  return result
}

type Around = { world: Feature[]; ways: Way[] }
type Way = { a: Vec2; b: Vec2; half: number }
function planVolume(
  id: string,
  runs: Run[],
  given: BlockOptions,
  about: {
    foot?: number
    blocked: (run: Run) => Blocked[]
    street?: Run
    explicit?: boolean
  }
): Volume {
  const ring = runs.map((r) => r.p)
  const base = about.foot ?? 0
  const o = { ...given }
  o.eaves = base + (o.eaves ?? 5.5)
  o.ridge = base + (o.ridge ?? given.eaves ?? 5.5)
  const count = Math.max(1, o.floors ?? 1)
  const flat = o.roof === 'flat' || o.ridge <= o.eaves
  const walls = o.eaves - base - (flat ? 0.3 : 0.1)
  const ground = o.ground ?? o.storey ?? walls / count
  const storey = o.storey ?? (count > 1 ? (walls - ground) / (count - 1) : ground)
  const floors = [base]
  for (let f = 1; f <= count; f++) floors.push(base + ground + (f - 1) * storey)
  floors[count] = Math.max(floors[count - 1] + 2.2, Math.min(floors[count], o.eaves))
  const parts = roofOf(id, runs, ring, o)
  const deck = o.eaves - 0.02
  const result: Volume = { ring, options: o, foot: about.foot, floors, parts, deck, walls: [] }
  for (const [key, table] of [
    ['walls', o.walls],
    ['clad', o.clad],
    ['boxes', o.boxes],
    ['widths', o.widths],
  ] as const) {
    const taken = new Set<Run>()
    for (const edge of Object.keys(table ?? {})) {
      const run = runs.find((r) => r.source.includes(Number(edge)))
      if (!run) throw new Error(`Block ${id}: ${key} names edge ${edge}, which it does not have`)
      if (taken.has(run)) throw new Error(`Block ${id}: ${key} names one wall twice (edge ${edge})`)
      taken.add(run)
    }
  }
  const of = <A>(table: Record<number, A> | undefined, run: Run) => {
    const edge = run.source.find((i) => table?.[i])
    return edge === undefined ? undefined : table![edge]
  }
  for (const run of runs) {
    const long = lengthOf(run)
    const stretches = profile(run, parts, 0.12, deck)
    for (const s of stretches)
      if (s.part?.parapet) [s.y0, s.y1] = [s.y0 + s.part.parapet, s.y1 + s.part.parapet]
    const blocked = about.blocked(run)
    const shut = blocked.filter((b) => b.top > o.eaves! - 1.2).reduce((s, b) => s + b.to - b.from, 0)
    const kind = shut > long * 0.8 ? 'party' : 'outer'
    const own = of(o.walls, run)
    const where = `Block ${id}, edge ${run.source.join('+')}`
    const wall: Wall = { ...run, kind, stretches, foot: about.foot, openings: [], patches: [], bays: [] }
    result.walls.push(wall)
    const cladding = of(o.clad, run)
    if (kind === 'party' && !own) continue
    const front = run === about.street
    const template = own ?? (front ? o.street : o.usual)
    let rows = template && storeys(template, count, where)
    if (rows && !own) {
      if (long < 1.7) rows = undefined
      else rows = fitted(rows, Math.max(1, Math.round(long / (o.pitch ?? 3.3))))
    }
    const bays = rows?.[0].length ?? cladding?.[0].length ?? 1
    const shares = of(o.widths, run) ?? Array.from({ length: bays }, () => 1)
    if (shares.length !== bays) throw new Error(`${where}: widths need one number for each of its ${bays} bays`)
    const total = shares.reduce((s, n) => s + n, 0)
    wall.bays = [0]
    for (const n of shares) wall.bays.push(wall.bays.at(-1)! + (long * n) / total)
    if (rows) wall.openings = openingsOf(wall, rows, wall.bays, o, floors, own ? [] : blocked, about.foot ?? 0)
    const boxes = of(o.boxes, run)
    if (boxes) {
      const lines = storeysOfPanels(boxes, count, where)
      if (lines[0].length !== bays) throw new Error(`${where}: boxes need the same bays as the wall`)
      for (const opening of wall.openings) {
        const letter = lines[opening.floor]?.[wall.bays.indexOf(opening.cell[0])] ?? '.'
        if (letter !== '.' && !o.finishes?.[letter]) throw new Error(where + ': no finish is called ' + letter)
        if (opening.low > opening.level + 0.5) opening.box = o.finishes?.[letter]
      }
    }
    const panels = cladding ?? (long < 1.7 ? undefined : front ? o.streetClad : o.usualClad)
    if (panels) {
      let lines = storeysOfPanels(panels, count, where)
      // One letter stands for the whole wall.
      if ((!cladding || lines[0].length === 1) && lines[0].length !== bays) lines = fitted(lines, bays)
      if (lines[0].length !== bays) throw new Error(`${where}: clad needs the same bays as the wall`)
      wall.patches = patchesOf(lines, wall.bays, o, floors, stretches)
    }
  }
  // Walls between two parts of different height.
  for (const part of parts) {
    if (!part.ring) continue
    part.ring.forEach((p, i) => {
      const run = { p, q: part.ring![(i + 1) % part.ring!.length] }
      const long = lengthOf(run)
      const cut: Stretch[] = []
      const outer = parts.map((other) => (other === part ? { ...other, reach: 0 } : other))
      const me = outer[parts.indexOf(part)]
      const low = profile(run, outer, -0.45, deck, me)
      const high = profile(run, [me], 0.02, -Infinity)
      const xs = [0, long, ...low.flatMap((s) => [s.x0, s.x1]), ...high.flatMap((s) => [s.x0, s.x1])]
      // The outline may end anywhere along this side.
      ring.forEach((a, j) => {
        const b = ring[(j + 1) % ring.length]
        const [s, e] = [beside(run, 0, 0.45), beside(run, long, 0.45)]
        const d = (e[0] - s[0]) * (b[1] - a[1]) - (e[1] - s[1]) * (b[0] - a[0])
        if (Math.abs(d) < 1e-6) return
        const t = ((a[0] - s[0]) * (b[1] - a[1]) - (a[1] - s[1]) * (b[0] - a[0])) / d
        if (t > 0 && t < 1) xs.push(t * long)
      })
      xs.sort((a, b) => a - b)
      const at = (list: Stretch[], x: number, near: number) => {
        const s = list.find((s) => near >= s.x0 - 1e-6 && near <= s.x1 + 1e-6)
        return s ? s.y0 + ((x - s.x0) / (s.x1 - s.x0)) * (s.y1 - s.y0) : -Infinity
      }
      let foot = Infinity
      for (let j = 1; j < xs.length; j++) {
        const [x0, x1] = [xs[j - 1], xs[j]],
          mid = (x0 + x1) / 2
        if (x1 - x0 < 0.02 || !within(beside(run, mid, 0.45), ring)) continue
        const [y0, y1] = [at(high, x0, mid), at(high, x1, mid)]
        const [z0, z1] = [at(low, x0, mid), at(low, x1, mid)]
        if (Math.max(y0 - z0, y1 - z1) < 0.06 || shown(parts, beside(run, mid, -0.02)) !== part) continue
        foot = Math.min(foot, z0 - 0.05, z1 - 0.05)
        cut.push({ x0, x1, y0: y0 + part.parapet, y1: y1 + part.parapet, part })
      }
      if (!cut.length) return
      const wall: Wall = {
        ...run,
        source: [],
        kind: 'step',
        stretches: cut,
        foot,
        openings: [],
        patches: [],
        bays: [],
      }
      result.walls.push(wall)
      // Rooms over a low wing look out above its roof.
      const [x0, x1] = [cut[0].x0, cut.at(-1)!.x1]
      if (!o.usual || x1 - x0 < 2.4) return
      const bays = Math.max(1, Math.round((x1 - x0) / (o.pitch ?? 3.3)))
      const rows = fitted(storeys(o.usual, count, `Block ${id}`), bays)
      const lines = Array.from({ length: bays + 1 }, (_, b) => x0 + (b * (x1 - x0)) / bays)
      wall.openings = openingsOf(wall, rows, lines, o, floors, [], foot).filter(
        (e) => e.low > foot + 0.4 && !/[DdGLUTAC]/.test(e.letter)
      )
    })
  }
  return result
}
/** Panels use letters of their own. */
function storeysOfPanels(picture: Picture, floors: number, about: string) {
  const n = picture.length
  if (picture.some((row) => row.length !== picture[0].length))
    throw new Error(about + ': the lines of a picture need the same number of bays')
  if (n > floors && n !== 1) throw new Error(about + ': the panels have more lines than there are storeys')
  if (n === floors) return picture.slice().reverse()
  return Array.from({ length: floors }, (_, f) =>
    n === 1 ? picture[0] : f === 0 ? picture[n - 1] : n > 2 && f === floors - 1 ? picture[0] : picture[n - 2]
  )
}

const half = ({ tags }: Feature) =>
  ({
    residential: 2.9,
    living_street: 2.7,
    unclassified: 2.9,
    tertiary: 3,
    secondary: 3.5,
    primary: 4,
    service: 1.8,
  })[tags.highway] ?? 0.85
function apart([x, z]: Vec2, { a, b }: Way) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  const near: Vec2 = [a[0] + t * dx, a[1] + t * dz]
  return { near, d: Math.hypot(x - near[0], z - near[1]) }
}
const extents = new WeakMap<Feature, [number, number, number, number]>()
function extent(f: Feature) {
  let e = extents.get(f)
  if (!e) {
    e = [Infinity, -Infinity, Infinity, -Infinity]
    for (const [x, z] of f.points)
      e = [Math.min(e[0], x), Math.max(e[1], x), Math.min(e[2], z), Math.max(e[3], z)]
    extents.set(f, e)
  }
  return e
}
function near(site: Feature, list: Feature[], r: number) {
  const [x0, x1, z0, z1] = extent(site)
  return list.filter((f) => {
    const e = extent(f)
    return f !== site && e[0] < x1 + r && e[1] > x0 - r && e[2] < z1 + r && e[3] > z0 - r
  })
}

/** Beyond the edge of the walk, where a block is only seen from afar. */
function isFar(site: Feature) {
  const [x0, x1, z0, z1] = extent(site)
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2]
  const [bx, bz] = insetCityPoint(x, z)
  return !withinCity(x, z) && Math.hypot(x - bx, z - bz) > 60
}

/** Way out of a door: straight ahead to the street, or straight on and then to the nearest one. */
function wayOut(door: Vec2, out: Vec2, { world, ways }: Around, site: Feature): Vec2[] | undefined {
  const at = (r: number): Vec2 => [door[0] + out[0] * r, door[1] + out[1] * r]
  const shut = (p: Vec2) => within(p, site.points) || world.some((f) => within(p, f.points))
  const meets = (p: Vec2) => ways.find((w) => apart(p, w).d < w.half + 0.1)
  let free = 0
  for (let r = 0.4; r < 16; r += 0.25) {
    if (shut(at(r))) break
    free = r
    if (meets(at(r))) return [at(0.35), at(r)]
  }
  let best: Vec2[] | undefined,
    least = 40
  for (const r of [1.3, 2.4, 4, 6]) {
    if (r > free) break
    const p = at(r)
    for (const w of ways) {
      const { near, d } = apart(p, w)
      if (d + r > least || d < 0.01) continue
      const steps = Math.ceil(d / 0.4)
      let clear = true
      for (let i = 1; i < steps && clear; i++)
        clear = !shut([p[0] + ((near[0] - p[0]) * i) / steps, p[1] + ((near[1] - p[1]) * i) / steps])
      if (clear) [best, least] = [[at(0.35), p, near], d + r]
    }
  }
  return best
}

/**
 * An outline moved in by its own distance on each side. A wall which would vanish is left out, and so
 * are both sides of a bay which is narrower than that.
 */
function inset(runs: Run[], by: (run: Run) => number): Run[] | undefined {
  const left = runs.map((run) => ({ ...run, by: by(run) }))
  const way = (r: Run): Vec2 => {
    const d = lengthOf(r)
    return [(r.q[0] - r.p[0]) / d, (r.q[1] - r.p[1]) / d]
  }
  while (left.length > 2) {
    const n = left.length
    const joints = left.map((a, i): [Vec2, Vec2] => {
      const b = left[(i + 1) % n]
      const [t, s] = [way(a), way(b)]
      const [p, q] = [beside(a, lengthOf(a), -a.by), beside(b, 0, -b.by)]
      const turn = t[0] * s[1] - t[1] * s[0]
      if (Math.abs(turn) < 0.12) return [p, q]
      const f = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / turn
      const at: Vec2 = [p[0] + t[0] * f, p[1] + t[1] * f]
      return [at, at]
    })
    const back = left.findIndex((a, i) => {
      const [t, s] = [way(a), way(left[(i + 1) % n])]
      return t[0] * s[0] + t[1] * s[1] < -0.95
    })
    if (back >= 0) {
      const other = (back + 1) % n
      for (const i of [back, other].sort((a, b) => b - a)) left.splice(i, 1)
      continue
    }
    const long = left.map((a, i) => {
      const [p, q] = [joints[(i + n - 1) % n][1], joints[i][0]]
      const t = way(a)
      return (q[0] - p[0]) * t[0] + (q[1] - p[1]) * t[1]
    })
    const least = long.indexOf(Math.min(...long))
    if (long[least] < 0.3) {
      left.splice(least, 1)
      continue
    }
    const result: Run[] = []
    left.forEach((a, i) => {
      result.push({ p: joints[(i + n - 1) % n][1], q: joints[i][0], source: a.source })
      const [p, q] = joints[i]
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.03) result.push({ p, q, source: [] })
    })
    const ring = result.map((r) => r.p)
    const outline = runs.map((r) => r.p)
    return area(ring) > 4 && ring.every((p) => within(p, outline)) ? result : undefined
  }
}

/** Cut the far opening of a drive through the block. */
function passageExit(walls: Wall[], entry: Wall, o: Opening, out: Vec2) {
  const cut = (wall: Wall, x: number, w: number) => {
    wall.openings = wall.openings.filter((e) => e.low > o.top || Math.abs(e.x - x) > (e.w + w) / 2 + 0.1)
    wall.openings.push({ ...o, x, w, letter: 'O', cell: [x - w / 2, x + w / 2] })
  }
  const half = o.w / 2
  for (const wall of walls) {
    if (wall.kind !== 'outer' || wall === entry) continue
    const d = lengthOf(wall)
    const [du, dv] = [(wall.q[0] - wall.p[0]) / d, (wall.q[1] - wall.p[1]) / d]
    const x = (out[0] - wall.p[0]) * du + (out[1] - wall.p[1]) * dv
    const off = Math.abs((out[0] - wall.p[0]) * dv - (out[1] - wall.p[1]) * du)
    if (off > 0.3 || x < half || x > d - half) continue
    return cut(wall, x, o.w)
  }
  // A survey point can fall inside the opening, as at Scholars Walk. Project
  // both jambs onto the near-straight wall. Never cut just one side or turn
  // a corner into an opening.
  const d = lengthOf(entry)
  const [u, v] = [(entry.p[0] - entry.q[0]) / d, (entry.p[1] - entry.q[1]) / d]
  const across = ([x, y]: Vec2) => (x - out[0]) * u + (y - out[1]) * v
  for (const a of walls) {
    if (a.kind !== 'outer') continue
    const x = across(a.q)
    if (Math.abs(x) >= half || Math.abs((a.q[0] - out[0]) * v - (a.q[1] - out[1]) * u) > 0.3) continue
    const b = walls.find((w) => w.kind === 'outer' && w.p[0] === a.q[0] && w.p[1] === a.q[1])
    if (!b || across(a.p) > -half || across(b.q) < half) continue
    const left = (x - across(a.p)) / lengthOf(a)
    const right = (across(b.q) - x) / lengthOf(b)
    if (left < 0.997 || right < 0.997) continue
    const l = (half + x) / left
    const r = (half - x) / right
    cut(a, lengthOf(a) - l / 2, l)
    return cut(b, r / 2, r)
  }
}

const rect = ([l, r, f, b]: [number, number, number, number]): Vec2[] => [
  [l, f],
  [r, f],
  [r, b],
  [l, b],
]
export function planBlock([id, type, changes]: BlockRow, street: Feature[]): BlockPlan {
  const site = mapped.get(id)
  if (!site) throw new Error('Block ' + id + ': the map has no such building in the region')
  const options = resolveBlock(type, changes)
  const datum = foundationLevel(site)
  if (options.levels) [options.eaves, options.ridge] = options.levels.map((y) => y - datum)
  const n = site.points.length
  // Clockwise from above, so that each wall runs from the viewer's left.
  const turn = area(site.points) > 0
  const world: Run[] = site.points.map((p, i) => {
    const q = site.points[(i + 1) % n]
    return turn ? { p: q, q: p, source: [i] } : { p, q, source: [i] }
  })
  if (turn) world.reverse()
  const straight = straightened(world.map((r) => ({ ...r })))
  const frameOf = ({ p, q }: Run): Frame => {
    const d = lengthOf({ p, q })
    return { x: p[0], z: p[1], dx: (q[0] - p[0]) / d, dz: (q[1] - p[1]) / d }
  }
  const ways: Way[] = []
  const [x0, x1, z0, z1] = extent(site)
  for (const list of [region.roads, city.roads])
    for (const f of near(site, list, 45))
      if (f.tags.tunnel !== 'yes')
        for (let i = 1; i < f.points.length; i++) {
          const [a, b] = [f.points[i - 1], f.points[i]]
          if (Math.max(a[0], b[0]) < x0 - 45 || Math.min(a[0], b[0]) > x1 + 45) continue
          if (Math.max(a[1], b[1]) < z0 - 45 || Math.min(a[1], b[1]) > z1 + 45) continue
          ways.push({ a, b, half: half(f) })
        }
  let first: Run | undefined
  if (options.front !== undefined) {
    first = straight.find((r) => r.source.includes(options.front!))
    if (!first) throw new Error('Block ' + id + ' has no edge ' + options.front)
  } else {
    let best = -Infinity
    for (const run of straight) {
      const f = frameOf(run),
        long = lengthOf(run)
      const middle: Vec2 = [(run.p[0] + run.q[0]) / 2, (run.p[1] + run.q[1]) / 2]
      let score = Math.min(long, 25) - 60
      for (const way of street)
        for (let i = 1; i < way.points.length; i++) {
          const { near, d } = apart(middle, { a: way.points[i - 1], b: way.points[i], half: 0 })
          const looks = -toLocal(f, near)[1] / (d || 1)
          if (looks > 0.5) score = Math.max(score, Math.min(long, 25) * looks - d)
        }
      if (score > best) [best, first] = [score, run]
    }
  }
  const frame = frameOf(first!)
  const local = (p: Vec2) => toLocal(frame, p)
  const runs = straight.map((r) => ({ ...r, p: local(r.p), q: local(r.q) }))
  const front = runs[straight.indexOf(first!)]
  const plan: BlockPlan = {
    id,
    site,
    frame,
    datum,
    seed: mixed(id),
    far: isFar(site),
    options,
    volumes: [],
    items: [],
    paths: [],
    under: [],
    strips: [],
    notes: [],
  }
  const world2 = near(site, region.buildings, 45)
  const touching = near(site, world2, 0.6)
  const additions = options.add ?? []
  const main = planVolume(id, runs, options, {
    street: front,
    blocked: (run) => {
      const result: Blocked[] = []
      const long = lengthOf(run)
      const steps = Math.max(2, Math.round(long / 0.5))
      for (let i = 0; i < steps; i++) {
        const x = ((i + 0.5) * long) / steps
        const local = beside(run, x, 0.3)
        const p = toWorld(frame, local)
        const over = additions.filter((a) => within(local, rect(a.at)))
        const top = touching.some((f) => within(p, f.points))
          ? Infinity
          : Math.max(-Infinity, ...over.map((a) => (a.ridge ?? a.eaves ?? 2.6) + 0.1))
        const low = top === Infinity ? 0 : Math.min(...over.map((a) => a.above ?? 0))
        const last = result.at(-1)
        if (top === -Infinity) continue
        if (last && last.top === top && last.low === low && last.to > (i * long) / steps - 0.01)
          last.to = ((i + 1) * long) / steps
        else result.push({ from: (i * long) / steps, to: ((i + 1) * long) / steps, top, low })
      }
      return result
    },
  })
  plan.volumes.push(main)
  const outline = main.ring
  const tall = main.floors.slice(1).map((y, i) => y - main.floors[i])
  if (tall.some((h) => h < 2.25 || h > 4.4))
    plan.notes.push(`storeys of ${tall.map((h) => h.toFixed(1)).join(', ')} m: check floors and eaves`)
  const { top } = options
  if (top) {
    const deck = main.options.eaves!
    const keeps = (r: Run) => top.keep?.some((i) => r.source.includes(i))
    const high = top.high ?? 2.7
    const above: BlockOptions = {
      ...options,
      floors: 1,
      storey: undefined,
      ground: undefined,
      head: undefined,
      eaves: high,
      ridge: high + (top.rise ?? 0),
      roof: top.roof ?? 'flat',
      parapet: 0,
      overhang: top.overhang ?? 0.3,
      wall: top.wall ?? options.wall,
      base: undefined,
      upper: undefined,
      bands: undefined,
      piers: undefined,
      walls: top.walls,
      street: undefined,
      clad: undefined,
      usualClad: undefined,
      streetClad: undefined,
      widths: undefined,
      usual: top.usual ?? ['F'],
      bars: undefined,
      gablets: undefined,
      dormers: undefined,
      roofLights: undefined,
      gableEnd: undefined,
      ridgeAt: undefined,
      rearEaves: undefined,
      crown: undefined,
    }
    const ring = inset(runs, (r) => (keeps(r) ? 0.03 : top.back))
    if (ring) plan.volumes.push(planVolume(id, ring, above, { foot: deck, blocked: () => [] }))
    else plan.notes.push('the top storey does not fit on this outline')
  }
  for (const { at, type = 'store', above, ...rest } of additions) {
    const ring = rect(at)
    const own = resolveBlock(type, rest)
    if (above) [own.eaves, own.ridge] = [own.eaves! - above, own.ridge! - above]
    for (const key of ['wall', 'frame', 'trim', 'sill', 'rail', 'glazing', 'slab', 'cover'] as const)
      if (rest[key] === undefined && options[key] !== undefined) Object.assign(own, { [key]: options[key] })
    const sides = ring.map((p, i): Run => ({ p, q: ring[(i + 1) % 4], source: [i] }))
    plan.volumes.push({
      ...planVolume(id, sides, own, {
        foot: above,
        street: sides[0],
        blocked: (run) => {
          // A side against the block itself needs no wall.
          const long = lengthOf(run)
          const inside = [0.1, 0.3, 0.5, 0.7, 0.9].filter((t) =>
            within(beside(run, t * long, 0.15), outline)
          ).length
          return inside > 3 ? [{ from: 0, to: long, top: Infinity }] : []
        },
      }),
      hung: !!above,
    })
  }
  for (const [kind, a, b, height = 1.8, colour] of options.fences ?? [])
    plan.items.push({ kind, a, b, thick: thickness[kind], height, colour })
  if (plan.far) return plan

  // Doors, garages and what stands open below the first floor.
  const around: Around = { world: world2, ways }
  const direct = (wall: Wall): Vec2 => {
    const d = lengthOf(wall)
    const [du, dv] = [(wall.q[1] - wall.p[1]) / d, -(wall.q[0] - wall.p[0]) / d]
    const [a, b] = [toWorld(frame, [0, 0]), toWorld(frame, [du, dv])]
    return [b[0] - a[0], b[1] - a[1]]
  }
  for (const volume of plan.volumes) {
    if (volume.foot !== undefined) continue
    for (const wall of volume.walls) {
      if (wall.kind !== 'outer') continue
      const row = wall.openings.filter((o) => o.letter === 'A' && !o.floor)
      while (row.length) {
        // The homes of a row share the paving in front of them and one way out.
        const run = [row.shift()!]
        while (row.length && Math.abs(row[0].cell[0] - run.at(-1)!.cell[1]) < 0.01) run.push(row.shift()!)
        const [l, r] = [run[0].cell[0], run.at(-1)!.cell[1]]
        plan.strips.push([beside(wall, l, 0), beside(wall, r, 0), beside(wall, r, 1.4), beside(wall, l, 1.4)])
        if (options.paths !== undefined) continue
        const { x, w } = run[run.length >> 1]
        const line = wayOut(toWorld(frame, along(wall, x - w * 0.27)), direct(wall), around, site)
        if (line) plan.paths.push({ line, wide: 1.35, door: true })
        else plan.notes.push(`no way to the doors under the deck on edge ${wall.source.join('+')}`)
      }
      for (const o of wall.openings.slice()) {
        if (o.floor || !/[DdGUT]/.test(o.letter)) continue
        if (volume === main && /[UT]/.test(o.letter)) {
          let deep = o.deep
          if (o.letter === 'T') {
            deep = 2
            while (deep < 40 && within(beside(wall, o.x, -deep), outline)) deep += 0.05
            passageExit(main.walls, wall, o, beside(wall, o.x, -deep - 0.05))
            o.deep = deep
            plan.paths.push({
              line: [beside(wall, o.x, 1.2), beside(wall, o.x, -deep - 1.2)].map((p) => toWorld(frame, p)),
              wide: 0,
              door: false,
            })
          }
          const ring = [
            beside(wall, o.x - o.w / 2, 0.05),
            beside(wall, o.x + o.w / 2, 0.05),
            beside(wall, o.x + o.w / 2, -deep),
            beside(wall, o.x - o.w / 2, -deep),
          ]
          plan.under.push({ ring, through: o.letter === 'T' })
          continue
        }
        if (options.paths !== undefined || o.letter === 'T' || o.letter === 'U') continue
        const line = wayOut(toWorld(frame, along(wall, o.x)), direct(wall), around, site)
        const garage = o.letter === 'G'
        if (line && !(garage && line.length > 2))
          plan.paths.push({ line, wide: garage ? 2.5 : 1.35, door: !garage })
        else if (!garage)
          plan.notes.push(`no way to the door on edge ${wall.source.join('+')} at ${o.x.toFixed(1)} m`)
      }
    }
  }
  for (const line of options.paths || [])
    plan.paths.push({ line: line.map((p) => toWorld(frame, p)), wide: 1.35, door: true })
  return plan
}

/** Posts of balconies, decks and open parking, in U and V. */
export function postsOf({ volumes, options }: BlockPlan): Vec2[] {
  const posts: Vec2[] = []
  for (const { walls, foot } of volumes) {
    if (foot !== undefined) continue
    for (const wall of walls) {
      const decks = wall.openings.filter((o) => o.letter === 'A' && o.floor === 1)
      for (const o of decks) {
        posts.push(beside(wall, o.cell[0] + 0.06, 1.24))
        if (!decks.some((d) => Math.abs(d.cell[0] - o.cell[1]) < 0.01))
          posts.push(beside(wall, o.cell[1] - 0.06, 1.24))
      }
      for (const o of wall.openings.filter((o) => o.letter === 'U' && !o.floor))
        for (let i = 1; i < o.lights; i++) posts.push(beside(wall, o.x - o.w / 2 + (i * o.w) / o.lights, -0.18))
      const [out, stands] = options.balcony ?? [1.35]
      if (stands)
        for (const o of wall.openings.filter((o) => o.letter === 'B' && o.floor === 1))
          for (const s of [-1, 1]) posts.push(beside(wall, o.x + s * (balconyWide(o) / 2 - 0.06), out - 0.06))
    }
  }
  return posts
}
export const balconyWide = ({ cell, w }: Opening) => Math.min(cell[1] - cell[0] - 0.2, w + 1)

/** Cut an outline into triangles, for navigation only. */
function triangles(ring: Vec2[]) {
  const left = ring.slice(),
    result: Vec2[][] = []
  for (let guard = 0; left.length > 3 && guard < 400; guard++) {
    const i = left.findIndex((b, i) => {
      const a = left[(i + left.length - 1) % left.length],
        c = left[(i + 1) % left.length]
      const ear = [a, b, c]
      return area(ear) > 1e-6 && !left.some((p) => !ear.includes(p) && within(p, ear))
    })
    if (i < 0) break
    const n = left.length
    result.push([left[(i + n - 1) % n], left[i], left[(i + 1) % n]])
    left.splice(i, 1)
  }
  return [...result, left]
}
/** Keep what lies outside a rectangle. */
function without(ring: Vec2[], hole: Vec2[]) {
  const result: Vec2[][] = []
  let rest = ring
  hole.forEach((a, i) => {
    if (!rest.length) return
    const b = hole[(i + 1) % hole.length]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const inner: Plane = [
      -(b[1] - a[1]) / d,
      (b[0] - a[0]) / d,
      ((b[1] - a[1]) * a[0] - (b[0] - a[0]) * a[1]) / d,
    ]
    const out = clipped(rest, [-inner[0], -inner[1], -inner[2]])
    if (out.length) result.push(out)
    rest = clipped(rest, inner)
  })
  return result
}
function clipped(ring: Vec2[], plane: Plane) {
  const result: Vec2[] = []
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const [s, t] = [heightAt(plane, p), heightAt(plane, q)]
    if (s >= 0) result.push(p)
    if ((s < 0 && t > 0) || (s > 0 && t < 0)) {
      const f = s / (s - t)
      result.push([p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])])
    }
  })
  return result.length > 2 && area(result) > 0.01 ? result : []
}

type Solid = Feature & { height: number }
/** What stops a walker outside the outline: small parts, posts, bays and fences. */
export function blockSolids(plan: BlockPlan) {
  const solids: Solid[] = []
  const guard = (label: string, local: Vec2[], height: number) => {
    const ring = area(local) > 0 ? local : local.slice().reverse()
    solids.push({
      id: plan.id + '-' + label,
      tags: {},
      height,
      points: ring.map((q) => toWorld(plan.frame, q)),
    })
  }
  plan.items.forEach(({ kind, a, b, thick, height }, i) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const [u, v] = [((b[1] - a[1]) / d) * (thick / 2), ((a[0] - b[0]) / d) * (thick / 2)]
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
  plan.options.add?.forEach(({ at, eaves = 2.6, above = 0 }, i) => {
    // A walker passes below a box which hangs on the wall.
    if (above < 2.1) guard('part-' + i, rect(at), eaves)
  })
  postsOf(plan).forEach(([u, v], i) => guard('post-' + i, rect([u - 0.06, u + 0.06, v - 0.06, v + 0.06]), 2.4))
  let bays = 0
  for (const { walls, foot, options } of plan.volumes)
    if (foot === undefined)
      for (const wall of walls)
        for (const o of wall.openings)
          if (o.letter === 'C' && !o.floor) guard('bay-' + bays++, bayRing(wall, o, options), 2.6)
  return solids
}
/** Corners of a canted bay from its left end, in U and V. */
export function bayRing(wall: Pick<Wall, 'p' | 'q'>, o: Opening, { bay }: BlockOptions): Vec2[] {
  const wide = Math.min(bay?.[0] ?? 2.3, o.cell[1] - o.cell[0] - 0.2),
    out = bay?.[1] ?? 0.65
  const splay = Math.min(0.6, wide * 0.27)
  return [
    beside(wall, o.x - wide / 2, 0),
    beside(wall, o.x - wide / 2 + splay, out),
    beside(wall, o.x + wide / 2 - splay, out),
    beside(wall, o.x + wide / 2, 0),
  ]
}
/** What parking and passages leave of the ground floor. */
export function openFloorOf(plan: BlockPlan): OpenFloor | undefined {
  if (!plan.under.length || plan.far) return
  let solid = triangles(plan.volumes[0].ring)
  for (const { ring } of plan.under) solid = solid.flatMap((part) => without(part, ring))
  const world = (ring: Vec2[]) => ring.map((p) => toWorld(plan.frame, p))
  return {
    solid: solid.map(world),
    ceilings: plan.under.map(({ ring }) => world(ring)),
    walks: plan.paths.filter((p) => !p.wide).map((p) => p.line),
  }
}

type Area = { west: number; east: number; north: number; south: number }
type Entry = { site: Feature; row: BlockRow; street: () => Feature[]; box: Area; plan?: BlockPlan }
const mapped = new Map(region.buildings.map((b) => [b.id, b]))
/** How far the pieces and paths of a block can stand from its outline. */
function reachOf([, , changes]: BlockRow) {
  const { add = [], fences = [], paths } = changes ?? {}
  const points = [
    ...add.flatMap(({ at }) => rect(at)),
    ...fences.flatMap(([, a, b]) => [a, b]),
    ...(paths || []).flat(),
  ]
  return Math.max(48, ...points.map(([u, v]) => Math.hypot(u, v) + 5))
}
/** Blocks of the street files by building ID. Each is planned on the first question about it, like the homes. */
class Blocks {
  private byId = new Map<string, Entry>()
  constructor() {
    for (const way of region.roads)
      for (const row of studies.get(way.id)?.blocks ?? []) {
        const site = mapped.get(row[0])
        if (!site) throw new Error('Block ' + row[0] + ': the map has no such building in the region')
        if (this.byId.has(row[0])) throw new Error('Block ' + row[0] + ' is listed twice')
        const [x0, x1, z0, z1] = extent(site)
        const r = reachOf(row)
        this.byId.set(row[0], {
          site,
          row,
          street: () => (way.tags.name ? region.roads.filter((f) => f.tags.name === way.tags.name) : [way]),
          box: { west: x0 - r, east: x1 + r, north: z0 - r, south: z1 + r },
        })
      }
  }
  private plan(entry: Entry) {
    return (entry.plan ??= planBlock(entry.row, entry.street()))
  }
  get(id: string) {
    const entry = this.byId.get(id)
    return entry && this.plan(entry)
  }
  has(id: string) {
    return this.byId.has(id)
  }
  keys() {
    return this.byId.keys()
  }
  /** Blocks a walker can reach which may have a piece in this part of the map. */
  near({ west, east, north, south }: Area) {
    const result: BlockPlan[] = []
    for (const entry of this.byId.values()) {
      const { box, site } = entry
      if (box.west > east || box.east < west || box.north > south || box.south < north || isFar(site)) continue
      result.push(this.plan(entry))
    }
    return result
  }
  /** Blocks which may have parking below them or a passage. */
  gaps() {
    const open = ({ walls = {}, street = [], usual = [] }: BlockOptions) =>
      /[UT]/.test([...Object.values(walls).flat(), ...street, ...usual].join(''))
    return [...this.byId.values()].filter(({ row: [, type, changes] }) => open(resolveBlock(type, changes)))
  }
  *[Symbol.iterator](): Generator<[string, BlockPlan]> {
    for (const [id, entry] of this.byId) yield [id, this.plan(entry)]
  }
}
export const blockPlans = new Blocks()
const pieces = new Map<BlockPlan, Solid[]>()
/** Posts, bays, stores and fences of the blocks near a place, within reach of a walker. */
export const blockPieces = (box: Area) =>
  blockPlans.near(box).flatMap((plan) => {
    let own = pieces.get(plan)
    if (!own) pieces.set(plan, (own = blockSolids(plan)))
    return own
  })
/** Those of every block. This plans them all. */
export const blockEdges = () =>
  blockPieces({ west: -Infinity, east: Infinity, north: -Infinity, south: Infinity })
/** From the shared doors near a place to the street, in map metres. */
export const blockPaths = (box: Area) =>
  blockPlans.near(box).flatMap(({ paths }) => paths.filter((p) => p.wide).map((p) => p.line))

const gaps = new Map(blockPlans.gaps().map(({ site }) => [site, null as OpenFloor | null | undefined]))
/** Blocks whose outline is not solid all over. */
export const openBlocks = {
  get(site: Feature) {
    let floor = gaps.get(site)
    if (floor === null) gaps.set(site, (floor = openFloorOf(blockPlans.get(site.id)!)))
    return floor
  },
  *[Symbol.iterator](): Generator<[Feature, OpenFloor]> {
    for (const site of gaps.keys()) {
      const floor = openBlocks.get(site)
      if (floor) yield [site, floor]
    }
  },
}
