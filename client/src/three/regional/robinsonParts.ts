import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { P3 } from './placeParts'
import { level, quad } from './wychfieldParts'

// Parts of Robinson College. The ranges follow polylines, so each wall is a
// distance in from the line and stays continuous round the bends.
// The scan of red brick is brighter than these handmade bricks, so its tint is cool.
export const brick = 'brick:#e8cad0',
  shade = 'brick:#b49ca1',
  paver = 'brick:#d6c8d8',
  tile = 'pantile:#ffab8b',
  hung = 'slate:#ff9a7e',
  timber = 'matte:#7d5c42',
  dark = 'matte:#211a18',
  pane = 'glass:#46535c',
  frame = 'matte:#4b382d',
  pale = 'metal:#c9cbc6',
  lead = 'metal:#90959a',
  felt = 'matte:#a39a91'
/** The brick deck of the courts, and High Court with the first-floor walkways, above the ground outside. */
export const deck = 2.62,
  upper = 6
/** Below the lowest ground, by the Bin Brook. */
export const foot = -1.6

/** One straight. `u` runs along it with the open side on the right, and `v` runs in from it. */
export type Run = { o: Vec2; d: Vec2; n: Vec2; length: number; from: number; to: number }
export function runs(line: Vec2[]): Run[] {
  const list = line.slice(1).map(([x, z], i): Run => {
    const [X, Z] = line[i],
      length = Math.hypot(x - X, z - Z),
      d: Vec2 = [(x - X) / length, (z - Z) / length]
    return { o: [X, Z], d, n: [d[1], -d[0]], length, from: 0, to: 0 }
  })
  // Lines inside a left turn start later by the tangent of half the bend.
  list.slice(1).forEach((b, i) => {
    const a = list[i]
    a.to = b.from = (b.d[0] * a.n[0] + b.d[1] * a.n[1]) / (1 + a.d[0] * b.d[0] + a.d[1] * b.d[1])
  })
  return list
}
export const at = ({ o, d, n }: Run, u: number, v: number): Vec2 => [
  o[0] + d[0] * u + n[0] * v,
  o[1] + d[1] * u + n[1] * v,
]
/** The whole of a line at `v`, from bend to bend. */
export const whole = (r: Run, v: number): Vec2 => [r.from * v, r.length - r.to * v]

/** A wall in its own frame from its left end, as seen from outdoors. */
export function face(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (w > 0.01) k.at(a[0], 0, a[1], yawOf(a, b), () => paint(w))
}
/** Walls towards the open side, and towards the inside. */
export const front = (k: Kit, r: Run, v: number, [a, b]: Vec2, paint: (w: number) => void) =>
  face(k, at(r, a, v), at(r, b, v), paint)
export const back = (k: Kit, r: Run, v: number, [a, b]: Vec2, paint: (w: number) => void) =>
  face(k, at(r, b, v), at(r, a, v), paint)

/** Upright polygon in a wall frame. */
export function upright(k: Kit, points: Vec2[], finish: string) {
  const ring = points.map(([x, y]) => new Vector2(x, y))
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring, [])) {
    const [p, q, r] = [points[a], points[b], points[c]]
    const left = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0
    const [s, t] = left ? [q, r] : [r, q]
    k.tri([...p, 0], [...s, 0], [...t, 0], finish)
  }
}
/** Section across a run at `u`, facing on along it or back. */
export function end(k: Kit, r: Run, u: number, section: Vec2[], onward: boolean, finish = brick) {
  const a = at(r, u, 0),
    b = at(r, u, onward ? 1 : -1)
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    upright(
      k,
      section.map(([v, y]): Vec2 => [onward ? v : -v, y]),
      finish
    )
  )
}

/** Roof slope over part of a run between two lines, each `[v, height]`. */
export function slope(k: Kit, r: Run, [a, b]: Vec2, low: Vec2, high: Vec2, finish = tile) {
  const p = ([v, y]: Vec2, u: number): P3 => {
    const [x, z] = at(r, u, v)
    return [x, y, z]
  }
  const ring =
    low[0] < high[0]
      ? [p(low, a), p(low, b), p(high, b), p(high, a)]
      : [p(low, b), p(low, a), p(high, a), p(high, b)]
  tiles(k, ring, finish)
}
/** Planar roof whose first edge is level. The scan runs up from that edge. */
export function tiles(k: Kit, ring: P3[], finish = tile) {
  const [o, e] = ring,
    w = Math.hypot(e[0] - o[0], e[2] - o[2]) || 1
  const uv = ring.map(([x, y, z]): Vec2 => {
    const s = ((x - o[0]) * (e[0] - o[0]) + (z - o[2]) * (e[2] - o[2])) / w,
      t = Math.sqrt(Math.max(0, (x - o[0]) ** 2 + (z - o[2]) ** 2 - s * s))
    return [s, 0.36 + Math.hypot(t, y - o[1]) * 1.6]
  })
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], finish, [uv[0], uv[i - 1], uv[i]])
}

/** A block with a flat roof just below its parapet. `open` leaves out the walls behind others. */
export function block(
  k: Kit,
  ring: Vec2[],
  low: number,
  high: number,
  { roof = felt, wall = brick, open = [] as number[], rim = 0.3 } = {}
) {
  ring.forEach((a, i) => {
    if (!open.includes(i)) face(k, a, ring[(i + 1) % ring.length], (w) => quad(k, 0, w, low, high, 0, wall))
  })
  level(k, ring, high - rim, roof)
}
/** A block over part of a run. */
export const box = (r: Run, [a, b]: Vec2, [v, V]: Vec2): Vec2[] => [
  at(r, a, v),
  at(r, b, v),
  at(r, b, V),
  at(r, a, V),
]

/** The turned bricks of the college form ribs with a sharp front edge. */
export function rib(k: Kit, x: number, y: number, Y: number, r = 0.24) {
  const s = r * Math.SQRT2
  for (const t of [-1, 1]) {
    const [l, m] = t < 0 ? [x - r, x] : [x, x + r],
      [p, q] = t < 0 ? [0, r] : [r, 0]
    k.tri([l, y, p], [m, y, q], [m, Y, q], brick, [
      [0, y],
      [s, y],
      [s, Y],
    ])
    k.tri([l, y, p], [m, Y, q], [l, Y, p], brick, [
      [0, y],
      [s, Y],
      [0, Y],
    ])
  }
}

/** Square panes from the lower left corner. Every window in the college repeats this grid. */
export function grid(
  k: Kit,
  x: number,
  y: number,
  [cols, rows]: Vec2,
  size: number,
  { z = 0.02, tint = pane, bars = frame, bar = 0.075, tall = size } = {}
) {
  const w = cols * size,
    h = rows * tall
  quad(k, x, x + w, y, y + h, z, tint)
  for (let i = 0; i <= cols; i++)
    quad(k, x + i * size - bar / 2, x + i * size + bar / 2, y, y + h, z + 0.05, bars)
  for (let i = 0; i <= rows; i++)
    quad(k, x - bar / 2, x + w + bar / 2, y + i * tall - bar / 2, y + i * tall + bar / 2, z + 0.052, bars)
}
/** Timber lattice without glass, standing off the wall. */
export function lattice(
  k: Kit,
  x: number,
  y: number,
  [cols, rows]: Vec2,
  size: number,
  z = 0.12,
  tint = timber
) {
  const w = cols * size,
    h = rows * size,
    b = 0.05
  for (let i = 0; i <= cols; i++) quad(k, x + i * size - b, x + i * size + b, y - b, y + h + b, z, tint)
  for (let i = 0; i <= rows; i++) quad(k, x, x + w, y + i * size - b, y + i * size + b, z + 0.03, tint)
}
