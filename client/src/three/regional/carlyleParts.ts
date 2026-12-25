import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { coat, face, flat, panel, sheet, shaded, type Coat, type Point } from './homeFinish'

// Walls and roofs for the painted buildings between Carlyle Road and Holland
// Street. The finishes are those of the street files next door, so that they
// share their draws. Sizes are metres.
export type Span = [from: number, to: number]
export const gault = coat('gault:#a3916d'),
  pale = coat('gault:#b9a676'),
  red = coat('brick:#a05b41'),
  slate = coat('slate:#66686c'),
  brown = coat('brick:#8a6a58'),
  tile = coat('plain:#5f564e'),
  buff = coat('brick:#977d66')
export const stone = '#e6e1d5',
  white = '#e9e8e1',
  black = '#2f3132',
  felt = '#6b6c6a'
const glasses = ['glass:#354153', 'glass:#4a545b', 'glass:#2f3a49', 'glass:#3d4a57']
/** Glass that differs a little from pane to pane. */
export const glassOf = (n: number) => glasses[(n * 7 + (n >> 2)) & 3]

/** A wall between two points of the ground. X runs from 0 at the first and +Z faces outdoors. */
export function facing(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

/** Flat face with metric UVs. Its first edge is level. */
export function plane(k: Kit, corners: Point[], paint: Coat) {
  const [o, p] = corners,
    d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2])
  const uv = corners.map((q): Vec2 => {
    const from = q.map((n, i) => n - o[i]),
      u = from.reduce((s, n, i) => s + n * (p[i] - o[i]), 0) / d
    return [u, Math.sqrt(Math.max(0, from.reduce((s, n) => s + n * n, 0) - u * u))]
  })
  face(k, corners, paint, uv)
}

/** An opening by its middle and its foot. */
export type Hole = { x: number; y: number; w: number; h: number; fill?: (z: number) => void }
/** Wall with real openings. `fill` draws the joinery at the back of each. With no depth all of it lies on the wall. */
export function masonry(k: Kit, [x, X]: Span, [y, Y]: Span, paint: Coat, holes: Hole[], deep = 0.1) {
  if (!deep) {
    panel(k, x, X, y, Y, 0, paint)
    for (const { fill } of holes) fill?.(0.015)
    return
  }
  const levels = [...new Set([y, Y, ...holes.flatMap((o) => [o.y, o.y + o.h])])]
    .filter((v) => v >= y && v <= Y)
    .sort((a, b) => a - b)
  const across = [...holes].sort((a, b) => a.x - b.x)
  levels.slice(1).forEach((top, i) => {
    const foot = levels[i]
    if (top - foot < 0.002) return
    let from = x
    for (const o of across) {
      if ((foot + top) / 2 < o.y || (foot + top) / 2 > o.y + o.h) continue
      if (o.x - o.w / 2 > from) panel(k, from, o.x - o.w / 2, foot, top, 0, paint)
      from = o.x + o.w / 2
    }
    if (X > from) panel(k, from, X, foot, top, 0, paint)
  })
  const dark = shaded(paint, 0.7)
  for (const { x: u, y: v, w, h, fill } of holes) {
    const [l, r, t] = [u - w / 2, u + w / 2, v + h]
    plane(k, [[l, v, 0], [l, v, -deep], [l, t, -deep], [l, t, 0]], dark) // prettier-ignore
    plane(k, [[r, v, -deep], [r, v, 0], [r, t, 0], [r, t, -deep]], dark) // prettier-ignore
    plane(k, [[r, t, 0], [l, t, 0], [l, t, -deep], [r, t, -deep]], dark) // prettier-ignore
    fill?.(-deep)
  }
}

type Joinery = { frame?: string; sill?: string; lights?: number; rail?: number; n?: number }
/** Window for `masonry`: a frame with glass between its bars and a sill. */
export function light(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  { frame = white, sill, lights = 1, rail = 0.5, n = 0 }: Joinery = {}
): Hole {
  return {
    x,
    y,
    w,
    h,
    fill(z) {
      sheet(k, x - w / 2, x + w / 2, y, y + h, z, frame)
      const each = (w - 0.06) / lights,
        rows: Span[] = rail
          ? [
              [0.07, h * rail - 0.02],
              [h * rail + 0.02, h - 0.06],
            ]
          : [[0.07, h - 0.06]]
      for (let i = 0; i < lights; i++)
        for (const [b, t] of rows) {
          const l = x - w / 2 + 0.03 + i * each
          sheet(k, l + 0.03, l + each - 0.03, y + b, y + t, z + 0.012, glassOf(n + i))
        }
      if (sill) k.box(x, y - 0.045, 0.02, w + 0.14, 0.09, 0.14, sill)
    },
  }
}

/** Panelled door for `masonry`, with a light over it from 2.1 m up. */
export function doorway(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  paint: string,
  frame = white
): Hole {
  return {
    x,
    y,
    w,
    h,
    fill(z) {
      sheet(k, x - w / 2, x + w / 2, y, y + h, z, frame)
      const top = Math.min(2.02, h - 0.06)
      sheet(k, x - w / 2 + 0.06, x + w / 2 - 0.06, y + 0.02, y + top, z + 0.015, paint)
      for (const [b, t] of [
        [0.2, 0.82],
        [1.02, 1.82],
      ])
        for (const s of w > 1.3 ? [-0.75, -0.25, 0.25, 0.75] : [-0.5, 0.5])
          k.box(x + s * w * 0.42, y + (b + t) / 2, z + 0.022, w * (w > 1.3 ? 0.15 : 0.28), t - b, 0.02, paint)
      if (h > 2.3)
        sheet(k, x - w / 2 + 0.08, x + w / 2 - 0.08, y + top + 0.08, y + h - 0.06, z + 0.015, glasses[1])
      k.box(x, y - 0.06, 0.17, w + 0.2, 0.14, 0.4, '#bdb5a6')
    },
  }
}

type Ends = [left: 'gable' | 'hip' | 'none', right: 'gable' | 'hip' | 'none']
/**
 * Pitched roof over four corners, with its ridge parallel to the first two. The left end is
 * between the last corner and the first. Gable walls are drawn, hips slope as the sides do.
 */
export function pitched(
  k: Kit,
  [a, b, c, d]: [Vec2, Vec2, Vec2, Vec2],
  [eaves, ridge]: Span,
  cover: Coat,
  { wall, ends = ['gable', 'gable'], over = 0.25 }: { wall?: Coat; ends?: Ends; over?: number } = {}
) {
  facing(k, a, b, (w) => {
    const deep = length(b, c),
      mid = deep / 2,
      slope = (ridge - eaves) / mid,
      low = eaves - slope * over
    const verge = ends.map((e) => (e === 'hip' ? over : e === 'gable' ? 0.08 : 0)),
      l = -verge[0],
      r = w + verge[1],
      from = ends[0] === 'hip' ? mid : l,
      to = ends[1] === 'hip' ? w - mid : r
    plane(k, [[l, low, over], [r, low, over], [to, ridge, -mid], [from, ridge, -mid]], cover) // prettier-ignore
    plane(k, [[r, low, -deep - over], [l, low, -deep - over], [from, ridge, -mid], [to, ridge, -mid]], cover) // prettier-ignore
    for (const z of [over + 0.04, -deep - over - 0.04])
      k.box((l + r) / 2, low - 0.02, z, r - l, 0.11, 0.11, black)
    // Closes the eaves from below.
    for (const [z, Z] of [
      [over, -0.02],
      [-deep + 0.02, -deep - over],
    ])
      k.box((l + r) / 2, low + 0.02, (z + Z) / 2, r - l, 0.03, z - Z, white)
    ends.forEach((end, i) => {
      const x = i ? w : 0,
        s = i ? 1 : -1
      if (end === 'hip')
        plane(
          k,
          [
            [x + s * over, low, i ? over : -deep - over],
            [x + s * over, low, i ? -deep - over : over],
            [i ? to : from, ridge, -mid],
          ],
          cover
        )
      else if (end === 'gable' && wall)
        plane(k, [[x, eaves, i ? 0 : -deep], [x, eaves, i ? -deep : 0], [x, ridge, -mid]], wall) // prettier-ignore
    })
    k.box((from + to) / 2, ridge + 0.02, -mid, to - from, 0.1, 0.2, felt)
  })
}

/** Brick stack centred at the local origin, with pots along X. */
export function stack(k: Kit, x: number, z: number, [low, top]: Span, wide: number, pots: number, brick: Coat) {
  for (const [turn, w, out] of [
    [0, wide, 0.24],
    [Math.PI, wide, 0.24],
    [Math.PI / 2, 0.48, wide / 2],
    [-Math.PI / 2, 0.48, wide / 2],
  ])
    k.at(x, 0, z, turn, () => {
      panel(k, -w / 2, w / 2, low, top, out, brick)
      panel(k, -w / 2 - 0.05, w / 2 + 0.05, top - 0.3, top - 0.12, out + 0.05, brick)
    })
  k.box(x, top - 0.02, z, wide + 0.08, 0.06, 0.56, '#b6a98d')
  for (let i = 0; i < pots; i++)
    k.cyl(x + ((i + 0.5) / pots - 0.5) * (wide - 0.1), top + 0.17, z, 0.09, 0.11, 0.36, '#a5644a', 6)
}

/** Plain brick box on a roof, with a flat cap. `z` is its middle. */
export function tower(
  k: Kit,
  x: number,
  z: number,
  wide: number,
  deep: number,
  [low, top]: Span,
  brick: Coat,
  cap: string
) {
  for (const [turn, w, out] of [
    [0, wide, deep / 2],
    [Math.PI, wide, deep / 2],
    [Math.PI / 2, deep, wide / 2],
    [-Math.PI / 2, deep, wide / 2],
  ])
    k.at(x, 0, z, turn, () => panel(k, -w / 2, w / 2, low, top, out, brick))
  k.box(x, top + 0.04, z, wide + 0.2, 0.12, deep + 0.2, cap)
}

/** Level roof on a convex outline of map points. */
export const deck = (k: Kit, ring: Vec2[], y: number, tint: string) =>
  plane(
    k,
    ring.map(([x, z]): Point => [x, y, z]),
    flat(tint)
  )

/** Row of white-framed windows from end to end, flush with a wall, above a panel where one is named. */
export function ribbon(
  k: Kit,
  [x, X]: Span,
  [y, Y]: Span,
  { panes, frame = 'matte:#e4e4de', spandrel, n = 0, transom = 0.3 }: { panes: number; frame?: string; spandrel?: [low: number, tint: string]; n?: number; transom?: number } // prettier-ignore
) {
  const each = (X - x) / panes,
    bar = Y - (Y - y) * transom
  sheet(k, x, X, y, Y, 0.02, frame)
  if (spandrel) sheet(k, x, X, spandrel[0], y, 0.02, spandrel[1])
  for (let i = 0; i < panes; i++) {
    const [l, r] = [x + i * each + 0.05, x + (i + 1) * each - 0.05]
    sheet(k, l, r, y + 0.08, bar - 0.04, 0.032, glassOf(n + i * 3))
    sheet(k, l, r, bar + 0.04, Y - 0.07, 0.032, glassOf(n + i * 5 + 1))
  }
  k.box((x + X) / 2, y - 0.02, 0.06, X - x + 0.06, 0.08, 0.12, frame)
  k.box((x + X) / 2, Y + 0.02, 0.06, X - x + 0.06, 0.08, 0.12, frame)
}
