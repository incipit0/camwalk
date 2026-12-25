import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Walls with real openings, sashes and stacks for The Grove, its neighbours and
// 10 to 24 Huntingdon Road. On a wall X runs from its left end as seen from
// outdoors, Z points outdoors and Y is the height above the floor.

/** Draw on the wall between two plan points of the current frame. */
export function on(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

/** Upright rectangle that faces +Z. */
export function pane(k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) {
  slab(k, x, X, [y, y], [Y, Y], z, finish)
}
/** The same with a foot and a head that can slope. */
function slab(k: Kit, x: number, X: number, [y, v]: Vec2, [Y, V]: Vec2, z: number, finish: string) {
  if (X - x < 1e-3) return
  if (V - v > 1e-3) k.tri([x, y, z], [X, v, z], [X, V, z], finish)
  if (Y - y > 1e-3) k.tri([x, y, z], [X, V, z], [x, Y, z], finish)
}
/** Level rectangle between two depths. It faces up, or down for a side of -1. */
export function shelf(k: Kit, x: number, X: number, y: number, z: number, Z: number, finish: string, side = 1) {
  const [f, b] = side > 0 ? [Math.max(z, Z), Math.min(z, Z)] : [Math.min(z, Z), Math.max(z, Z)]
  k.tri([x, y, f], [X, y, f], [X, y, b], finish)
  k.tri([x, y, f], [X, y, b], [x, y, b], finish)
}
/** Upright rectangle across a wall. It faces +X, or -X for a side of -1. */
export function cheek(k: Kit, x: number, y: number, Y: number, z: number, Z: number, finish: string, side = 1) {
  const [f, b] = side > 0 ? [Math.max(z, Z), Math.min(z, Z)] : [Math.min(z, Z), Math.max(z, Z)]
  k.tri([x, y, f], [x, y, b], [x, Y, b], finish, [
    [f, y],
    [b, y],
    [b, Y],
  ])
  k.tri([x, y, f], [x, Y, b], [x, Y, f], finish, [
    [f, y],
    [b, Y],
    [f, Y],
  ])
}

export type Hole = {
  /** Middle, width, foot and height up to the springing. */
  x: number
  w: number
  y: number
  h: number
  /** Rise of an arched head above the springing. */
  rise?: number
  deep?: number
  /** Finish of the wall at the back. Leave it out where a door or window fills the opening. */
  back?: string
  lining?: string
}
const head = ({ x, w, y, h, rise = 0 }: Hole) => {
  const r = rise && (w * w * 0.25 + rise * rise) / (2 * rise)
  return (at: number) => y + h + rise - r + Math.sqrt(Math.max(0, r * r - (at - x) ** 2)) * (rise ? 1 : 0)
}

/** A stretch of wall with its openings cut out and lined. */
export function pierced(k: Kit, [l, r]: Vec2, [low, high]: Vec2, finish: string, holes: Hole[], z = 0) {
  const cuts = [
    l,
    r,
    ...holes.flatMap(({ x, w, rise }) =>
      Array.from({ length: rise ? 9 : 2 }, (_, i) => x - (w / 2) * Math.cos((Math.PI * i) / (rise ? 8 : 1)))
    ),
  ]
    .sort((a, b) => a - b)
    .filter((x, i, all) => x > l - 1e-6 && x < r + 1e-6 && (!i || x - all[i - 1] > 1e-3))
  cuts.slice(1).forEach((q, i) => {
    const p = cuts[i],
      mid = (p + q) / 2
    let foot: Vec2 = [low, low]
    for (const hole of holes.filter(({ x, w }) => Math.abs(mid - x) < w / 2).sort((a, b) => a.y - b.y)) {
      const top = head(hole),
        { y, deep = 0.1, back, lining = finish } = hole
      slab(k, p, q, foot, [y, y], z, finish)
      foot = [top(p), top(q)]
      if (back) slab(k, p, q, [y, y], foot, z - deep, back)
      const [a, b] = foot
      k.tri([p, a, z - deep], [q, b, z - deep], [q, b, z], lining)
      k.tri([p, a, z - deep], [q, b, z], [p, a, z], lining)
    }
    slab(k, p, q, foot, [high, high], z, finish)
  })
  for (const { x, w, y, h, deep = 0.1, lining = finish } of holes) {
    cheek(k, x - w / 2, y, y + h, z, z - deep, lining)
    cheek(k, x + w / 2, y, y + h, z, z - deep, lining, -1)
    if (y > low + 0.01) shelf(k, x - w / 2, x + w / 2, y, z, z - deep, lining)
  }
}

/** Flat band of brick or stone around the head of an arched opening. */
export function archBand(k: Kit, hole: Hole, width: number, finish: string, z = 0.012) {
  const { x, w, y, h, rise = 0 } = hole,
    r = (w * w * 0.25 + rise * rise) / (2 * rise),
    centre = y + h + rise - r,
    half = Math.asin(w / (2 * r))
  const at = (i: number, far: number): P3 => {
    const a = half * (i / 5 - 1)
    return [x + Math.sin(a) * far, centre + Math.cos(a) * far, z]
  }
  for (let i = 0; i < 10; i++)
    sheet(k, [at(i, r), at(i + 1, r), at(i + 1, r + width), at(i, r + width)], finish)
}

export const white = '#f1efe8'
type Glazing = {
  cols?: number
  rows?: number
  paint?: string
  /** A sash has a meeting rail. A French window or casement has none. */
  rail?: boolean
  /** Solid bars for windows beside a path. Flat ones cost a quarter as much. */
  fine?: boolean
  glass?: string
  frame?: number
}
/** A glazed frame whose glass stands at the given depth. Its foot is at y. */
export function sash(k: Kit, x: number, y: number, w: number, h: number, z: number, look: Glazing = {}) {
  const { cols = 3, rows = 4, paint = white, rail = true, fine, glass = 'glass:#39444d', frame = 0.07 } = look
  const bar = (u: number, U: number, v: number, V: number, d: number) => {
    if (fine) k.box((u + U) / 2, (v + V) / 2, z + d / 2, U - u, V - v, d, paint)
    else pane(k, u, U, v, V, z + d, paint)
  }
  const [l, r, t] = [x - w / 2, x + w / 2, y + h]
  pane(k, l, r, y, t, z + 0.004, glass)
  for (const [u, U] of [
    [l, l + frame],
    [r - frame, r],
  ])
    bar(u, U, y, t, 0.06)
  bar(l + frame, r - frame, y, y + frame * 1.2, 0.055)
  bar(l + frame, r - frame, t - frame, t, 0.055)
  if (rail) bar(l + frame, r - frame, y + h / 2 - 0.028, y + h / 2 + 0.028, 0.045)
  const at = (i: number, n: number, a: number, b: number) => a + ((b - a) * i) / n
  for (let i = 1; i < cols; i++) {
    const u = at(i, cols, l + frame, r - frame)
    bar(u - 0.013, u + 0.013, y + frame, t - frame, 0.03)
  }
  for (let i = 1; i < rows; i++) {
    if (rail && i * 2 === rows) continue
    const v = at(i, rows, y + frame, t - frame)
    bar(l + frame, r - frame, v - 0.013, v + 0.013, 0.025)
  }
}

/** Level roof or paving over any simple outline of the current frame. */
export function level(k: Kit, outline: Vec2[], y: number, finish: string) {
  const ring = outline.map(([x, z]) => new Vector2(x, z))
  for (const face of ShapeUtils.triangulateShape(ring, [])) {
    const [a, b, c] = face.map((i) => outline[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const [p, q, r] = down ? [a, c, b] : [a, b, c]
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], finish)
  }
}

/** Six-sided clay pot. */
function pot(k: Kit, x: number, y: number, z: number, h: number, finish: string) {
  const at = (i: number, r: number, v: number): P3 => [
    x + r * Math.cos((i * Math.PI) / 3),
    y + v,
    z - r * Math.sin((i * Math.PI) / 3),
  ]
  for (let i = 0; i < 6; i++) {
    k.tri(at(i, 0.14, 0), at(i + 1, 0.14, 0), at(i + 1, 0.11, h), finish)
    k.tri(at(i, 0.14, 0), at(i + 1, 0.11, h), at(i, 0.11, h), finish)
  }
  for (let i = 1; i < 5; i++) k.tri(at(0, 0.11, h), at(i, 0.11, h), at(i + 1, 0.11, h), '#3a332d')
}
/** Brick stack with an oversailing head and its pots along X. */
export function chimney(
  k: Kit,
  x: number,
  z: number,
  [from, top]: Vec2,
  [w, d]: Vec2,
  brick: string,
  pots: number,
  clay = '#d8b98a'
) {
  k.box(x, (from + top) / 2, z, w, top - from, d, brick)
  k.box(x, top - 0.16, z, w + 0.12, 0.2, d + 0.12, brick)
  for (let i = 0; i < pots; i++)
    pot(k, x + (i - (pots - 1) / 2) * ((w - 0.1) / pots), top - 0.01, z, 0.55, clay)
}

export type Rect = [left: number, back: number, right: number, front: number]
type Hips = {
  /** Plan length of the hip at the low and the high end of the ridge. Zero stops flush against a wall. */
  ends?: Vec2
  over?: number
  trim?: string
  gutter?: string
  /** Keep the ridge along X on a plan that is deeper than it is wide. */
  along?: boolean
}
/** Hipped roof over a rectangle, with its ridge along the longer side. */
export function hipped(k: Kit, [l, b, r, f]: Rect, [y, Y]: Vec2, finish: string, look: Hips = {}) {
  const { over = 0, trim, gutter } = look
  if (r - l < f - b && !look.along) {
    // Turn the plan by a quarter, so that the ridge again runs along X.
    const ends = look.ends && ([look.ends[1], look.ends[0]] as Vec2)
    return k.at(0, 0, 0, Math.PI / 2, () => hipped(k, [-f, l, -b, r], [y, Y], finish, { ...look, ends }))
  }
  const deep = (f - b) / 2,
    mid = (f + b) / 2,
    ends = look.ends ?? [deep, deep],
    drop = y - (over * (Y - y)) / deep
  const [L, R] = [l - (ends[0] ? over : 0), r + (ends[1] ? over : 0)]
  const p: P3 = [l + ends[0], Y, mid],
    q: P3 = [r - ends[1], Y, mid]
  const [A, B, C, D]: P3[] = [
    [L, drop, f + over],
    [R, drop, f + over],
    [R, drop, b - over],
    [L, drop, b - over],
  ]
  sheet(k, [A, B, q, p], finish)
  sheet(k, [C, D, p, q], finish)
  if (ends[1]) sheet(k, [B, C, q], finish)
  if (ends[0]) sheet(k, [D, A, p], finish)
  if (Y - y > 0.8 && q[0] - p[0] > 0.1) k.rod(...p, ...q, 0.07, finish, 5)
  const edges: [P3, P3][] = [
    [A, B],
    [C, D],
  ]
  if (ends[1]) edges.push([B, C])
  if (ends[0]) edges.push([D, A])
  for (const [a, e] of edges)
    on(k, [a[0], a[2]], [e[0], e[2]], (w) => {
      if (trim) {
        k.box(w / 2, drop - 0.07, -0.02, w, 0.16, 0.04, trim)
        shelf(k, 0, w, drop - 0.14, -0.02, -over - 0.02, trim, -1)
      }
      if (gutter) k.box(w / 2, drop - 0.01, 0.05, w + 0.1, 0.1, 0.1, gutter)
    })
}

/** Fallen leaves on the ground to the right of a line, thickest along it. Use inside terrain(). */
export function leafDrift(k: Kit, line: Vec2[], width: number, y = -0.006, tint = '#cdb98c') {
  let run = line[0][0] / 8
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = length(a, b),
      n: Vec2 = [((a[1] - b[1]) * width) / d, ((b[0] - a[0]) * width) / d],
      to = run + d / 8
    const [p, q, r, s]: P3[] = [
      [a[0], y, a[1]],
      [a[0] + n[0], y, a[1] + n[1]],
      [b[0] + n[0], y, b[1] + n[1]],
      [b[0], y, b[1]],
    ]
    k.tri(p, q, r, 'litter:' + tint, [
      [run, 1],
      [run, 0],
      [to, 0],
    ])
    k.tri(p, r, s, 'litter:' + tint, [
      [run, 1],
      [to, 0],
      [to, 1],
    ])
    run = to
  })
}
