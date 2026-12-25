import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { beam, side, type Plan, type Side } from './conduitShell'
import { glazed, sheet, type P3 } from './placeParts'

// Wings, roofs and openings of the homes beside Huntingdon Road at Girton.
// Each house uses a measured frame: +X and +Z follow two of its walls.
const both = (n: number | Vec2): Vec2 => (typeof n === 'number' ? [n, n] : n)
const trimmed = '#e9e6dc',
  shade = 'matte:#40352f'

/** Paint in the frame of a house, from one mapped corner and the direction of local +X. */
export const framed = (k: Kit, [[x, z], [ux, uz]]: [Vec2, Vec2], paint: () => void) =>
  k.at(x, 0, z, Math.atan2(-uz, ux), paint)

/** Walls of one rectangular part. Name only the sides that show. */
export function shell(
  k: Kit,
  plan: Plan,
  h: number,
  finish: string,
  sides: Side[] = ['front', 'right', 'back', 'left'],
  foot = -0.9
) {
  for (const which of sides)
    side(k, plan, which, (w) => k.box(0, (h + foot) / 2, -0.1, w + 0.02, h - foot, 0.2, finish))
}

/** One point of a wall, as X or Z in the frame of the house. Local +Z faces outdoors. */
export function on(k: Kit, [x0, x1, z0, z1]: Plan, which: Side, at: number, paint: () => void) {
  if (which === 'front') k.at(at, 0, z1, 0, paint)
  if (which === 'back') k.at(at, 0, z0, Math.PI, paint)
  if (which === 'right') k.at(x1, 0, at, Math.PI / 2, paint)
  if (which === 'left') k.at(x0, 0, at, -Math.PI / 2, paint)
}

type Style = NonNullable<Parameters<typeof glazed>[5]> & {
  /** Rows of small panes. */
  rows?: number
  /** Height of a top light in every second pane. */
  vent?: number
}
/** Windows on one wall: place along it, sill, width, height and number of lights. */
export function windows(
  k: Kit,
  plan: Plan,
  which: Side,
  { rows = 1, vent = 0, ...style }: Style,
  ...list: [at: number, y: number, w: number, h: number, lights: number][]
) {
  const paint = style.frame ?? '#eceae3'
  for (const [at, y, w, h, lights] of list)
    on(k, plan, which, at, () => {
      glazed(k, 0, y, w, h, { ...style, lights })
      for (let i = 1; i < rows; i++) k.box(0, y + (i / rows) * h, 0.034, w - 0.06, 0.03, 0.03, paint)
      if (rows > 1)
        for (let i = 0; i < lights; i++)
          k.box(((i + 0.5) / lights - 0.5) * w, y + h / 2, 0.034, 0.03, h, 0.03, paint)
      if (vent)
        for (let i = lights > 2 ? 1 : 0; i < lights; i += 2)
          k.box(((i + 0.5) / lights - 0.5) * w, y + h - vent, 0.036, w / lights, 0.07, 0.066, paint)
    })
}

/** Height of the ground just outside the current wall frame, from the floor of the building. */
export const step = (k: Kit, site: Feature) =>
  k.scope === 'building' ? 0 : k.ground(0, 0.3) - foundationLevel(site)

/**
 * A roof plane whose first edge is its level eave. `course` lays it in rows of
 * thick interlocking tiles, each one lapped over the row below.
 */
export function slope(k: Kit, ring: P3[], finish: string, course = 0) {
  sheet(k, ring, finish)
  if (!course) return
  const [a, b] = ring,
    w = Math.hypot(b[0] - a[0], b[2] - a[2]),
    e = [(b[0] - a[0]) / w, (b[2] - a[2]) / w]
  const top = ring.reduce((p, q) => (q[1] > p[1] ? q : p)),
    rise = top[1] - a[1],
    run = Math.abs((top[2] - a[2]) * e[0] - (top[0] - a[0]) * e[1])
  const n = Math.round(Math.hypot(rise, run) / course)
  const cut = (y: number, lift: number): P3[] =>
    ring
      .flatMap((p, i): P3[] => {
        const q = ring[(i + 1) % ring.length]
        if (p[1] <= y === q[1] <= y) return []
        const t = (y - p[1]) / (q[1] - p[1])
        return [[p[0] + (q[0] - p[0]) * t, y + lift, p[2] + (q[2] - p[2]) * t]]
      })
      .sort((p, q) => (p[0] - q[0]) * e[0] + (p[2] - q[2]) * e[1])
  for (let i = 0; i < n; i++) {
    const y = a[1] + (i / n) * rise + 0.001
    const low = cut(y, 0.045),
      foot = cut(y, 0),
      high = cut(a[1] + ((i + 1) / n) * rise - 0.001, 0.012)
    if (low.length < 2 || high.length < 2) continue
    sheet(k, [low[0], low[1], high[1], high[0]], finish)
    sheet(k, [foot[0], foot[1], low[1], low[0]], shade)
  }
}

/** Height of the eave of a hip, and its length along the ridge. A high eave makes a half hip. */
type Hip = [eave: number, run: number]
type Cover = {
  finish: string
  /** Gable finish, and the height where it takes over from the walls. */
  wall: string
  from?: number
  over?: number
  verge?: number
  trim?: string
  gutter?: string
  course?: number
  /** Lengths of both eaves without a fascia, where a bay rises through them. */
  gaps?: Vec2[]
  /** Direction of the ridge, or of the level eaves of a single slope. */
  axis?: 'x' | 'z'
}
export type Saddle = Cover & {
  /** Position across the plan, and height. */
  ridge: Vec2
  /** Height at the walls: back then front, or left then right for a ridge along Z. */
  eaves: number | Vec2
  /** Left then right, or front then back for a ridge along Z. */
  ends?: ['gable' | 'joined' | Hip, 'gable' | 'joined' | Hip]
}

/** The same cover with its ridge along X, inside a frame turned for a ridge along Z. */
function turned<T extends Cover>(k: Kit, [x0, x1, z0, z1]: Plan, roof: T, paint: (p: Plan, r: T) => void) {
  if (roof.axis !== 'z') return paint([x0, x1, z0, z1], roof)
  const gaps = roof.gaps?.map(([a, b]): Vec2 => [-b, -a])
  k.at(0, 0, 0, Math.PI / 2, () => paint([-z1, -z0, x0, x1], { ...roof, gaps, axis: 'x' }))
}
/** An upright end wall. Its first edge stays level, so that the courses do too. */
function upright(k: Kit, ring: P3[], finish: string) {
  const apart = (p: P3, q: P3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 0.01
  const corners = ring.filter((p, i) => ring.slice(0, i).every((q) => apart(p, q)))
  if (corners.length > 2) sheet(k, corners, finish)
}
const under = (ring: P3[]) => ring.map(([x, y, z]): P3 => [x, y - 0.06, z]).reverse()
function eave(k: Kit, x0: number, x1: number, y: number, z: number, s: number, trim: string, gutter: string) {
  const x = (x0 + x1) / 2,
    w = Math.abs(x1 - x0)
  k.box(x, y - 0.06, z + s * 0.01, w, 0.17, 0.04, trim)
  k.box(x, y - 0.01, z + s * 0.075, w, 0.09, 0.1, gutter)
}

/** A roof with two slopes, equal or not. Its ends are gables, hips or half hips. */
export function saddle(k: Kit, plan: Plan, roof: Saddle) {
  turned(k, plan, roof, ([x0, x1, z0, z1], r) => {
    const { finish, wall, course, over = 0.3, verge = 0.16, trim = trimmed, gutter = 'metal:#3b3b3a' } = r
    const [zr, top] = r.ridge,
      [back, front] = both(r.eaves),
      ends = r.ends ?? ['gable', 'gable'],
      base = r.from ?? Math.min(back, front)
    const pitch = [(top - back) / (zr - z0), (top - front) / (z1 - zr)]
    const low = [
      { y: back - pitch[0] * over, z: z0 - over },
      { y: front - pitch[1] * over, z: z1 + over },
    ]
    // Where each slope reaches a height.
    const across = (s: number, y: number) => zr + (s ? 1 : -1) * ((top - y) / pitch[s])
    const tips = ends.map((end, i) => {
      const wallX = i ? x1 : x0,
        out = i ? 1 : -1
      const hip = Array.isArray(end) ? end : undefined
      const full = !!hip && hip[0] <= Math.max(back, front) + 0.001
      const x = end === 'joined' ? wallX : wallX + out * (full ? over : verge)
      return { end, x, wallX, out, hip, full, ridge: hip ? wallX - out * hip[1] : x }
    })
    const [l, t] = tips
    for (const s of [0, 1]) {
      const half = (tip: (typeof tips)[0]): P3[] =>
        tip.hip && !tip.full ? [[tip.x, tip.hip[0], across(s, tip.hip[0])]] : []
      const { y, z } = low[s]
      const ring: P3[] = [
        [l.x, y, z],
        [t.x, y, z],
        ...half(t),
        [t.ridge, top, zr],
        [l.ridge, top, zr],
        ...half(l),
      ]
      // Keep the eave as the first edge when the back slope turns round.
      const face = s ? ring : [ring[1], ring[0], ...ring.slice(2).reverse()]
      slope(k, face, finish, course)
      sheet(k, under(face), trim)
      const cuts = [l.x, ...(r.gaps ?? []).flat(), t.x]
      for (let i = 0; i < cuts.length; i += 2) eave(k, cuts[i], cuts[i + 1], y, z, s ? 1 : -1, trim, gutter)
    }
    for (const { end, x, wallX, out, hip, full, ridge } of tips) {
      if (end === 'joined') continue
      const order = <T>(a: T, b: T) => (out > 0 ? [a, b] : [b, a])
      const eaveAt = full ? low.map(({ z }) => z) : hip ? [0, 1].map((s) => across(s, hip[0])) : []
      if (hip) {
        const y = full ? low[0].y : hip[0]
        const [p, q] = order(eaveAt[1], eaveAt[0])
        const face: P3[] = [
          [x, y, p],
          [x, y, q],
          [ridge, top, zr],
        ]
        slope(k, face, finish, course)
        sheet(k, under(face), trim)
        k.at(0, 0, 0, Math.PI / 2, () => eave(k, -eaveAt[0], -eaveAt[1], y, x, out, trim, gutter))
        for (const z of eaveAt) k.rod(x, y + 0.02, z, ridge, top + 0.02, zr, 0.075, finish, 6)
        if (full) continue
      }
      const crown: P3[] = hip ? order(eaveAt[0], eaveAt[1]).map((z) => [wallX, hip[0], z]) : [[wallX, top, zr]]
      const [p, q] = order({ z: z1, y: front }, { z: z0, y: back })
      upright(k, [[wallX, base, p.z], [wallX, base, q.z], [wallX, q.y, q.z], ...crown, [wallX, p.y, p.z]], wall)
      for (const s of [0, 1])
        beam(
          k,
          [x - out * 0.02, low[s].y - 0.09, low[s].z],
          [x - out * 0.02, (hip?.[0] ?? top) - 0.09, hip ? eaveAt[s] : zr],
          0.19,
          0.05,
          trim
        )
    }
    k.rod(l.ridge, top + 0.02, zr, t.ridge, top + 0.02, zr, 0.085, finish, 6)
  })
}

/** A single slope. Heights at the walls run back then front, or left then right when `axis` is Z. */
export function lean(k: Kit, plan: Plan, heights: Vec2, roof: Cover) {
  turned(k, plan, roof, ([x0, x1, z0, z1], r) => {
    const { finish, wall, course, over = 0.3, verge = 0.16, trim = trimmed, gutter = 'metal:#3b3b3a' } = r
    const [back, front] = heights,
      base = r.from ?? Math.min(back, front),
      rise = (front - back) / (z1 - z0)
    const [a, b, X0, X1] = [z0 - over, z1 + over, x0 - verge, x1 + verge]
    const [y0, y1] = [back - rise * over, front + rise * over]
    const face: P3[] = [
      [X0, y1, b],
      [X1, y1, b],
      [X1, y0, a],
      [X0, y0, a],
    ]
    slope(k, rise > 0 ? [face[2], face[3], face[0], face[1]] : face, finish, course)
    sheet(k, under(face), trim)
    const low = rise > 0 ? 0 : 1
    ;[y0, y1].forEach((y, i) => {
      const s = i ? 1 : -1,
        z = i ? b : a
      if (i === low) eave(k, X0, X1, y, z, s, trim, gutter)
      else k.box((X0 + X1) / 2, y - 0.06, z, X1 - X0, 0.2, 0.05, trim)
    })
    for (const x of [X0 + 0.02, X1 - 0.02]) beam(k, [x, y0 - 0.08, a], [x, y1 - 0.08, b], 0.2, 0.05, trim)
    const ends: P3[][] = [
      [
        [x0, base, z0],
        [x0, base, z1],
        [x0, front, z1],
        [x0, back, z0],
      ],
      [
        [x1, base, z1],
        [x1, base, z0],
        [x1, back, z0],
        [x1, front, z1],
      ],
    ]
    for (const ring of ends) upright(k, ring, wall)
    const high = Math.max(back, front)
    if (high - base > 0.02)
      k.box((x0 + x1) / 2, (base + high) / 2, low ? z0 + 0.1 : z1 - 0.1, x1 - x0, high - base, 0.2, wall)
  })
}
