import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { P3 } from './stEdmundsShell'

// Pierced brickwork and joinery for the two low 1970s ranges north of the
// chapel. Wall space in metres, +Z outdoors, +X to the viewer's right.
export type Opening = { x: number; y: number; w: number; h: number }

export const mottledBrick = 'brick:#f4ebe6'
export const coping = 'matte:#5b5a5b',
  lead = 'metal:#8d9095',
  downpipe = 'enamel:#222325'

export function quad(k: Kit, a: P3, b: P3, c: P3, d: P3, finish: string, uv?: [Vec2, Vec2, Vec2, Vec2]) {
  k.tri(a, b, c, finish, uv && [uv[0], uv[1], uv[2]])
  k.tri(a, c, d, finish, uv && [uv[0], uv[2], uv[3]])
}

/** Brick face with real openings and reveals. The bond runs on unbroken around each one. */
export function pierced(
  k: Kit,
  w: number,
  low: number,
  top: (x: number) => number,
  openings: Opening[] = [],
  finish = mottledBrick,
  reveal = 0.1
) {
  const cuts = [-w / 2, w / 2, ...openings.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2])].sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const p = cuts[i - 1],
      q = cuts[i],
      mid = (p + q) / 2
    if (q - p < 0.001) continue
    let y = low
    for (const o of openings.filter((o) => Math.abs(o.x - mid) < o.w / 2).sort((a, b) => a.y - b.y)) {
      const foot = o.y - o.h / 2
      if (foot > y) quad(k, [p, y, 0], [q, y, 0], [q, foot, 0], [p, foot, 0], finish)
      y = o.y + o.h / 2
    }
    quad(k, [p, y, 0], [q, y, 0], [q, top(q), 0], [p, top(p), 0], finish)
  }
  const d = -reveal
  for (const { x, y, w, h } of openings) {
    const l = x - w / 2,
      r = x + w / 2,
      b = y - h / 2,
      t = y + h / 2
    const side: [Vec2, Vec2, Vec2, Vec2] = [
      [0, b],
      [reveal, b],
      [reveal, t],
      [0, t],
    ]
    quad(k, [l, b, 0], [l, b, d], [l, t, d], [l, t, 0], finish, side)
    quad(k, [r, b, d], [r, b, 0], [r, t, 0], [r, t, d], finish, side)
    quad(k, [l, t, d], [r, t, d], [r, t, 0], [l, t, 0], finish, [
      [l, 0],
      [r, 0],
      [r, reveal],
      [l, reveal],
    ])
  }
}

/** Slim framed light set back in its reveal, with a projecting sill. */
export function light(
  k: Kit,
  { x, y, w, h }: Opening,
  frame: string,
  { transom = 0, mullions = [] as number[], pane = 'glass:#46525c', sill = true, rail = 0.065 } = {}
) {
  const s = rail
  k.box(x, y, -0.085, w - s, h - s, 0.02, pane)
  for (const e of [-1, 1]) {
    k.box(x + (e * (w - s)) / 2, y, -0.065, s, h, 0.07, frame)
    k.box(x, y + (e * (h - s)) / 2, -0.065, w - 2 * s, s, 0.07, frame)
  }
  if (transom) k.box(x, y + h / 2 - transom, -0.065, w - 2 * s, 0.05, 0.06, frame)
  for (const m of mullions) k.box(x + m, y, -0.065, 0.06, h - 2 * s, 0.065, frame)
  if (sill) k.box(x, y - h / 2 - 0.02, -0.015, w + 0.1, 0.045, 0.17, frame)
}

/** Flush leaves in a frame. The step below reaches the falling ground. */
export function leaf(
  k: Kit,
  { x, y, w, h }: Opening,
  paint: string,
  frame: string,
  { leaves = 1, boards = 0, foot = 0.2 } = {}
) {
  k.box(x, y, -0.075, w, h, 0.05, frame)
  const v = (w - 0.1) / leaves
  for (let i = 0; i < leaves; i++) {
    const u = x + (i + 0.5 - leaves / 2) * v
    k.box(u, y - 0.02, -0.045, v - 0.016, h - 0.075, 0.04, paint)
    for (let j = 1; j < boards; j++)
      k.box(u + (j / boards - 0.5) * v, y - 0.02, -0.0235, 0.012, h - 0.09, 0.006, frame)
    const s = leaves === 1 || i ? -1 : 1
    k.box(u + s * (v / 2 - 0.09), y - 0.03, -0.005, 0.03, 0.15, 0.045, 'metal:#a5a49c')
  }
  if (foot) k.box(x, y - h / 2 - foot / 2, 0.02, w + 0.06, foot, 0.32, 'stone:#a9a49a')
}

/** Freestanding brick garden wall along +X from the origin. Its top may rake. */
export function yardWall(k: Kit, d: number, low: number, near: number, far: number, thick = 0.225) {
  const t = thick / 2
  quad(k, [0, low, t], [d, low, t], [d, far, t], [0, near, t], mottledBrick)
  k.at(0, 0, 0, Math.PI, () => quad(k, [-d, low, t], [0, low, t], [0, near, t], [-d, far, t], mottledBrick))
  k.at(d, 0, 0, Math.PI / 2, () => quad(k, [-t, low, 0], [t, low, 0], [t, far, 0], [-t, far, 0], mottledBrick))
  k.box(
    d / 2 + 0.01,
    (near + far) / 2 + 0.03,
    0,
    Math.hypot(d, far - near) + 0.05,
    0.075,
    thick + 0.03,
    'brick:#cbb5ae',
    0,
    0,
    Math.atan2(far - near, d)
  )
}

/** Attached brick pier with the same coursing as the wall behind it. */
export function pier(k: Kit, x: number, low: number, top: number, w: number, d: number) {
  const l = x - w / 2,
    r = x + w / 2
  quad(k, [l, low, d], [r, low, d], [r, top, d], [l, top, d], mottledBrick)
  for (const s of [-1, 1])
    k.at(x + (s * w) / 2, 0, d / 2, (s * Math.PI) / 2, () =>
      quad(k, [-d / 2, low, 0], [d / 2, low, 0], [d / 2, top, 0], [-d / 2, top, 0], mottledBrick)
    )
  quad(k, [l, top, d], [r, top, d], [r, top, 0], [l, top, 0], coping)
}

/**
 * Tiled slope from its eave (left to right, seen from outside) up to its head.
 * The slate scan has a lead-dressed row in its top 13 cm. Lay 26 clean
 * courses at a time so that long slopes do not gain false ridges.
 */
export function tiledSlope(k: Kit, a: P3, b: P3, head: P3, left: P3, finish: string) {
  const first = 0.107,
    lift = 2.694
  const span = (p: P3, q: P3) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
  const mix = (p: P3, q: P3, t: number): P3 => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
    p[2] + (q[2] - p[2]) * t,
  ]
  const run = span(a, b),
    rise = span(a, left)
  for (let s = 0; s < rise - 0.001; s += lift) {
    const e = Math.min(rise, s + lift),
      v = first + e - s
    quad(
      k,
      mix(a, left, s / rise),
      mix(b, head, s / rise),
      mix(b, head, e / rise),
      mix(a, left, e / rise),
      finish,
      [
        [0, first],
        [run, first],
        [run, v],
        [0, v],
      ]
    )
  }
}
