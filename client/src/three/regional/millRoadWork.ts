import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { face, flat, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import { paintWall, room, type Hole } from './homeFronts'
import { clip, heightAt, toWorld, type Frame, type HomePlan, type Plane } from './homePlan'
import { alongEdge, tiles } from './homeRoof'

// Walls with real openings, slate roofs, dormers and stacks for the Mill Road
// frontages beside the mosque. As in the suburban kit, U runs along the front
// from the viewer's left and V runs into the building, both in metres.
export type Plot = {
  k: Kit
  frame: Frame
  level: number
  /** Lowest ground along a wall, for the foot of its brickwork. */
  foot: (p: Vec2, q: Vec2) => number
  /** Paving at a doorstep, measured from the level of the building. */
  floor: (u: number, v?: number) => number
}

/** Lay a frame along the front from A to B and paint in it. */
export function onPlot(k: Kit, site: Feature, a: Vec2, b: Vec2, paint: (plot: Plot) => void) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const frame: Frame = { x: a[0], z: a[1], dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d }
  const level = foundationLevel(site)
  const alone = k.scope === 'building'
  const plot: Plot = {
    k,
    frame,
    level,
    foot: (p, q) => (alone ? -0.12 : wallProfile(toWorld(frame, p), toWorld(frame, q), level, -0.12).base),
    floor: (u, v = -0.3) => (alone ? 0 : walkHeight(...toWorld(frame, [u, v])) - level),
  }
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(plot))
}

export const opening = (x: number, w: number, low: number, top: number, deep = 0.1, lights = 1): Hole => ({
  kind: 'window',
  x,
  w,
  low,
  top,
  deep,
  lights,
})

export type Wall = {
  p: Vec2
  q: Vec2
  /** Height of a level wall or the outline of its gable. */
  tops: number | Vec2[]
  holes?: Hole[]
  paint: Coat
  /** Bottom of a wall standing on a roof. */
  from?: number
  /** Joinery in the space of the wall: X from P to Q, +Z outdoors. */
  dress?: (length: number) => void
}
/** Outside walls run anticlockwise in plan: front, right, rear, left. */
export function wall({ k, foot }: Plot, { p, q, tops, holes, paint, from, dress }: Wall) {
  alongEdge(k, p, q, (w) => {
    const outline: Vec2[] =
      typeof tops === 'number'
        ? [
            [0, tops],
            [w, tops],
          ]
        : tops
    paintWall(k, { w, base: from ?? foot(p, q), tops: outline, holes, paint: () => paint })
    dress?.(w)
  })
}

/** Slates on one sloping piece. Courses keep their place on the map. */
export function slope(plot: Plot, ring: Vec2[], plane: Plane, cover: string, eaves = 6) {
  if (ring.length > 2) tiles(plot.k, { frame: plot.frame, eaves } as HomePlan, { ring, plane }, cover)
}
export const rect = (u0: number, u1: number, v0: number, v1: number): Vec2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** Slope rising from the front, or falling to the back when the rise is negative. */
export const pitch = (v: number, y: number, rise: number): Plane => [0, rise, y - rise * v]

/** Level roof or lid. */
export function deck(k: Kit, u0: number, u1: number, v0: number, v1: number, y: number, tint: string) {
  k.tri([u0, y, -v0], [u1, y, -v0], [u1, y, -v1], tint)
  k.tri([u0, y, -v0], [u1, y, -v1], [u0, y, -v1], tint)
}

/** Capping, verge or gutter between two points of the plan. */
export function bar(
  k: Kit,
  [p, y0]: [Vec2, number],
  [q, y1]: [Vec2, number],
  wide: number,
  high: number,
  tint: string,
  lift = 0,
  out = 0
) {
  alongEdge(k, p, q, (d) =>
    k.box(
      d / 2,
      (y0 + y1) / 2 + lift,
      out,
      Math.hypot(d, y1 - y0),
      high,
      wide,
      tint,
      0,
      0,
      Math.atan2(y1 - y0, d)
    )
  )
}

/** Upright box with four painted sides and a lid. */
export function block(
  k: Kit,
  [u0, u1, v0, v1]: [number, number, number, number],
  low: number,
  top: number,
  paint: Coat,
  lid?: string
) {
  const ring = rect(u0, u1, v0, v1)
  ring.forEach((p, i) =>
    alongEdge(k, p, ring[(i + 1) % 4], (w) => panel(k, 0, w, low, top, 0, i % 2 ? shaded(paint, 0.94) : paint))
  )
  if (lid) deck(k, u0, u1, v0, v1, top, lid)
}

export type Pots = { count: number; tint: string; high: number }
/** Brick stack with an oversailing head and round pots along its longer side. */
export function stack(
  k: Kit,
  u: number,
  v: number,
  wide: number,
  long: number,
  low: number,
  top: number,
  paint: Coat,
  { count, tint, high }: Pots
) {
  const around = (out: number): [number, number, number, number] => [
    u - wide / 2 - out,
    u + wide / 2 + out,
    v - long / 2 - out,
    v + long / 2 + out,
  ]
  const under = '#5c554c'
  block(k, around(0), low, top - 0.34, paint)
  block(k, around(0.035), top - 0.34, top - 0.23, paint, under)
  block(k, around(0.07), top - 0.23, top - 0.08, paint, under)
  block(k, around(0.02), top - 0.08, top, paint, '#8d867a')
  // Undersides of the oversailing courses.
  for (const [out, y] of [
    [0.035, top - 0.34],
    [0.07, top - 0.23],
  ]) {
    const [a, b, c, d] = around(out)
    k.box((a + b) / 2, y + 0.005, -(c + d) / 2, b - a, 0.01, d - c, under)
  }
  const across = wide > long
  const span = (across ? wide : long) - 0.34
  for (let i = 0; i < count; i++) {
    const shift = count > 1 ? (i / (count - 1) - 0.5) * span : 0
    const [x, z] = across ? [u + shift, -v] : [u, -v - shift]
    k.cyl(x, top + high / 2 - 0.02, z, 0.098, 0.118, high, tint, 10)
    k.cyl(x, top + high - 0.03, z, 0.122, 0.122, 0.05, tint, 10)
    k.cyl(x, top + high - 0.003, z, 0.075, 0.075, 0.008, '#1d1a18', 10)
  }
}

export type Frames = {
  paint: string
  /** Shares of the width, from the left. */
  lights?: number[]
  /** Transoms as heights above the sill, for every light or for each in turn. */
  bars?: number[] | number[][]
  /** Solid parts as [from, to] above the sill. */
  solid?: { from: number; to: number; tint: string; inset?: string }[]
  /** Width of the outer frame and the bars. */
  bar?: number
  sill?: string
  /** Thin stone lining round the opening. */
  lining?: string
  seed?: number
  glass?: string
}
/** Flat metal or plastic window in its opening. The panes lie behind the frame. */
export function framed(k: Kit, o: Hole, style: Frames) {
  const { paint, lights = [1], bars = [], solid = [], bar: f = 0.06, sill, lining, seed = 0 } = style
  const inset = lining ? 0.045 : 0
  const w = o.w - 2 * inset,
    h = o.top - o.low - inset
  const z = -o.deep,
    y = o.low + h / 2
  if (lining) {
    for (const s of [-1, 1])
      k.box(
        o.x + s * (o.w / 2 - 0.022),
        o.low + (o.top - o.low) / 2,
        z / 2 + 0.006,
        0.045,
        o.top - o.low,
        o.deep + 0.012,
        lining
      )
    k.box(o.x, o.top - 0.022, z / 2 + 0.006, o.w - 0.09, 0.045, o.deep + 0.012, lining)
  }
  const total = lights.reduce((s, n) => s + n, 0)
  const nested = (n: number): number[] =>
    Array.isArray(bars[0]) ? ((bars as number[][])[n] ?? []) : (bars as number[])
  let at = o.x - w / 2
  lights.forEach((n, i) => {
    const wide = (w * n) / total,
      x = at + wide / 2
    k.box(x, y, z + 0.008, wide, h, 0.016, style.glass ?? room(seed + i * 3 + Math.floor(o.low)))
    for (const b of nested(i)) k.box(x, o.low + b, z + 0.035, wide, f * 0.85, 0.055, paint)
    if (i) k.box(at, y, z + 0.037, f, h - f, 0.06, paint)
    at += wide
  })
  for (const s of [-1, 1]) k.box(o.x + s * (w / 2 - f / 2), y, z + 0.04, f, h, 0.066, paint)
  k.box(o.x, o.low + f / 2, z + 0.04, w - 2 * f, f, 0.066, paint)
  k.box(o.x, o.low + h - f / 2, z + 0.04, w - 2 * f, f, 0.066, paint)
  for (const { from, to, tint, inset: slats } of solid) {
    k.box(o.x, o.low + (from + to) / 2, z + 0.04, w, to - from, 0.06, tint)
    if (slats) {
      const high = to - from - 0.16,
        n = Math.max(2, Math.round(high / 0.07))
      k.box(o.x, o.low + (from + to) / 2, z + 0.062, w - 0.2, high, 0.03, slats)
      for (let i = 1; i < n; i++)
        sheet(
          k,
          o.x - w / 2 + 0.1,
          o.x + w / 2 - 0.1,
          o.low + from + 0.08 + (high * i) / n - 0.006,
          o.low + from + 0.08 + (high * i) / n + 0.006,
          z + 0.0775,
          '#6b4b3a'
        )
    }
  }
  if (sill) k.box(o.x, o.low - 0.035, 0.03 - o.deep / 2, o.w + 0.06, 0.07, o.deep + 0.06, sill)
}

const steps = 12
/** Fill a square-headed hole down to a segmental brick arch. */
export function arch(k: Kit, o: Hole, rise: number, paint: Coat, ring = 0.22) {
  const r = (o.w * o.w) / (8 * rise) + rise / 2,
    half = Math.asin(o.w / 2 / r)
  const at = (t: number, more = 0): Vec2 => [
    o.x + (r + more) * Math.sin(t),
    o.top - r + (r + more) * Math.cos(t),
  ]
  const soffit = shaded(paint, 0.5)
  for (let i = 0; i < steps; i++) {
    const a = (i / steps - 0.5) * 2 * half,
      b = ((i + 1) / steps - 0.5) * 2 * half
    const [p, q] = [at(a), at(b)]
    // The crown touches the head of the hole, so leave out the doubled corner.
    const corners: Vec2[] = [p, q]
    if (o.top - q[1] > 1e-4) corners.push([q[0], o.top])
    if (o.top - p[1] > 1e-4) corners.push([p[0], o.top])
    face(
      k,
      corners.map(([x, y]): Point => [x, y, 0]),
      paint,
      corners
    )
    face(
      k,
      [
        [q[0], q[1], 0],
        [p[0], p[1], 0],
        [p[0], p[1], -o.deep],
        [q[0], q[1], -o.deep],
      ],
      soffit,
      [
        [b * r, 0],
        [a * r, 0],
        [a * r, o.deep],
        [b * r, o.deep],
      ]
    )
    // Bricks on edge follow the curve, a hair proud of the wall.
    const [s, t] = [at(a, ring), at(b, ring)]
    face(
      k,
      [
        [p[0], p[1], 0.006],
        [q[0], q[1], 0.006],
        [t[0], t[1], 0.006],
        [s[0], s[1], 0.006],
      ],
      paint,
      [
        [0, a * r],
        [0, b * r],
        [ring, b * r],
        [ring, a * r],
      ]
    )
  }
}

export type Dormer = {
  /** Centre along the roof, half its width, and the front of its wall. */
  u: number
  half: number
  v: number
  /** Eaves and point of its own gable. */
  eaves: number
  apex: number
  /** Reach of the barge boards. */
  out?: number
  cover: string
  cheek: Coat
  front: string
  trim: string
  crest?: string
}
/** Gabled dormer on a slope which rises from the front. */
export function dormer(plot: Plot, main: Plane, d: Dormer, joinery: () => void) {
  const { k } = plot
  const { u, half, v, eaves, apex, out = 0.14, cover, cheek, front, trim } = d
  const rise = (apex - eaves) / half
  const back = (y: number) => (y - main[2]) / main[1]
  const low = heightAt(main, [u, v])
  const far = back(apex) + 0.02
  for (const s of [-1, 1]) {
    const plane: Plane = [-s * rise, 0, apex + s * rise * u]
    const half1 = s < 0 ? rect(u - half - out, u, v - out, far) : rect(u, u + half + out, v - out, far)
    slope(plot, clip(half1, [plane[0] - main[0], plane[1] - main[1], plane[2] - main[2]]), plane, cover, eaves)
    // Triangular cheek between the wall, the small eaves and the slates.
    const x = u + s * half,
      e = back(eaves)
    const corners: Point[] =
      s < 0
        ? [
            [x, eaves, -e],
            [x, low, -v],
            [x, eaves, -v],
          ]
        : [
            [x, low, -v],
            [x, eaves, -e],
            [x, eaves, -v],
          ]
    face(
      k,
      corners,
      cheek,
      corners.map(([, y, z]): Vec2 => [-z, y])
    )
    // Barge board and the soffit behind it.
    const reach = half + out
    bar(
      k,
      [[u, v - out], apex],
      [[u + s * reach, v - out], apex - rise * reach],
      0.05,
      0.17,
      trim,
      -0.075,
      s * 0.02
    )
    bar(k, [[x, v - out], eaves], [[x, e], eaves], 0.06, 0.07, trim, -0.03)
  }
  k.rod(u, apex + 0.02, -(v - out), u, apex + 0.02, -far, 0.07, d.crest ?? '#3c3f44', 6)
  k.at(u, 0, -v, 0, () => {
    k.tri([-half, low - 0.05, 0], [half, low - 0.05, 0], [half, eaves, 0], front)
    k.tri([-half, low - 0.05, 0], [half, eaves, 0], [-half, eaves, 0], front)
    k.tri([-half, eaves, 0], [half, eaves, 0], [0, apex, 0], front)
    joinery()
  })
}

/** Rainwater pipe on a wall, with its brackets. */
export function pipe(k: Kit, x: number, low: number, top: number, tint: string, r = 0.038) {
  k.cyl(x, (low + top) / 2, 0.075, r, r, top - low, tint, 8)
  for (let y = low + 0.5; y < top; y += 1.75) k.box(x, y, 0.045, 0.12, 0.045, 0.09, tint)
}

export const plain = (tint: string, gain = 1) => flat(tint, gain)
/** Brick under masonry paint keeps its coursing. */
export const painted = (tint: string): Coat => ({ tint: 'paintedStock:' + tint, gain: 1, scale: 1 })
/** Smooth coloured render. */
export const rendered = (tint: string): Coat => ({
  tint: 'paintedStock:' + tint,
  gain: 1,
  scale: 11,
  turn: 0.35,
})
