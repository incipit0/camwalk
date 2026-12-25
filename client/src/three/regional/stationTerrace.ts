import type { Vec2 } from '../../geo'
import { sashWindow, type SashLights } from '../blocks/sashWindow'
import { chimneyPot } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import type { P3 } from './placeParts'

// Masonry with real openings, and the upper floors that 1 to 7 Station Road
// share. Sizes are metres. In wall space X runs left to right and Z outdoors.
export const gault = 'stock:#d9d0b7',
  weathered = 'stock:#b5ab96',
  slate = 'slate:#6f7276',
  dressing = 'stone:#eed3ae',
  iron = 'metal:#26282a',
  white = '#e9e7df'
/** Eaves and ridge above the floor. They run on level into Hills Road. */
export const eaves = 10.4,
  ridge = 13

/** Centre, sill height, width and height of an opening. */
export type Hole = [x: number, sill: number, w: number, h: number]

export function quad(k: Kit, a: P3, b: P3, c: P3, d: P3, finish: string, uv?: [Vec2, Vec2, Vec2, Vec2]) {
  k.tri(a, b, c, finish, uv && [uv[0], uv[1], uv[2]])
  k.tri(a, c, d, finish, uv && [uv[0], uv[2], uv[3]])
}
/** One sheet facing outdoors. Neighbouring sheets share their brick courses. */
export function panel(k: Kit, x: number, y: number, X: number, Y: number, z: number, finish: string) {
  quad(k, [x, y, z], [X, y, z], [X, Y, z], [x, Y, z], finish)
}

/** A wall round its openings, with their reveals and a dark sheet behind them. */
export function pierced(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  holes: Hole[],
  finish: string,
  { depth = 0.11, z = 0, lining = finish }: { depth?: number; z?: number; lining?: string } = {}
) {
  const rows = [y, Y, ...holes.flatMap(([, low, , h]) => [low, low + h])]
    .filter((v) => v >= y && v <= Y)
    .sort((a, b) => a - b)
  for (let i = 1; i < rows.length; i++) {
    const [low, high] = [rows[i - 1], rows[i]]
    if (high - low < 1e-3) continue
    for (const [a, b] of gaps(holes, [x, X], (low + high) / 2)) panel(k, a, low, b, high, z, finish)
  }
  if (holes.length) panel(k, x, y, X, Y, z - depth - 0.03, '#25282a')
  const back = z - depth - 0.03
  for (const [u, low, w, h] of holes) {
    const [l, r, t] = [u - w / 2, u + w / 2, low + h]
    const side: [Vec2, Vec2, Vec2, Vec2] = [
      [0, low],
      [z - back, low],
      [z - back, t],
      [0, t],
    ]
    quad(k, [l, low, z], [l, low, back], [l, t, back], [l, t, z], lining, side)
    quad(k, [r, low, back], [r, low, z], [r, t, z], [r, t, back], lining, side)
    quad(k, [l, t, z], [l, t, back], [r, t, back], [r, t, z], lining)
    quad(k, [l, low, back], [l, low, z], [r, low, z], [r, low, back], lining)
  }
}
/** The parts of a wall between its openings at one height. */
export function gaps(holes: Hole[], [x, X]: Vec2, y: number) {
  const free: Vec2[] = []
  let from = x
  for (const [u, , w] of holes.filter(([, low, , h]) => low < y && low + h > y).sort((a, b) => a[0] - b[0])) {
    if (u - w / 2 - from > 1e-3) free.push([from, u - w / 2])
    from = Math.max(from, u + w / 2)
  }
  if (X - from > 1e-3) free.push([from, X])
  return free
}

/** A sash in an opening of `pierced`. */
export const sash = (k: Kit, [x, y, w, h]: Hole, lights: SashLights, paint = white, depth = 0.11) =>
  sashWindow(k, x, y + h / 2, -depth, w, h, lights, paint)

export function sill(k: Kit, [x, y, w]: Hole, finish = dressing) {
  k.box(x, y - 0.05, 0.05, w + 0.24, 0.1, 0.18, finish)
}

/** A framed sheet of glass with upright bars and an optional rail at a share of its height. */
export function light(
  k: Kit,
  [x, y, w, h]: Hole,
  z: number,
  frame: string,
  bars: number[] = [],
  rail = 0,
  glass = 'glass:#333d42'
) {
  panel(k, x - w / 2, y, x + w / 2, y + h, z, glass)
  for (const u of [-w / 2 + 0.035, ...bars, w / 2 - 0.035])
    k.box(x + u, y + h / 2, z + 0.03, 0.07, h, 0.06, frame)
  for (const v of [0.035, h - 0.035, ...(rail ? [rail * h] : [])])
    k.box(x, y + v, z + 0.032, w, 0.07, 0.064, frame)
}

const first = (x: number): Hole => [x, 4.75, 1, 1.95],
  second = (x: number): Hole => [x, 8, 0.95, 1.5]

/** Segmental stone head with shoulders and a raised keystone. */
function segmental(k: Kit, x: number, y: number, w: number) {
  const n = 4,
    rise = 0.13
  const at = (i: number): Vec2 => {
    const t = (i / n) * 2 - 1
    return [x + (t * w) / 2, y - rise * t * t]
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = at(i),
      [c, d] = at(i + 1)
    k.box(
      (a + c) / 2,
      (b + d) / 2 + 0.13,
      0.03,
      Math.hypot(c - a, d - b) + 0.04,
      0.27,
      0.08,
      dressing,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.13), y - 0.12, 0.028, 0.28, 0.3, 0.072, dressing)
  k.box(x, y + 0.16, 0.055, 0.22, 0.36, 0.11, dressing)
}

/** The two upper floors of one front, up to the gutter. `xs` are the window centres. */
export function upperFront(k: Kit, w: number, xs: number[], from = 3.7) {
  const holes = xs.flatMap((x) => [first(x), second(x)])
  pierced(k, [-w / 2, w / 2], [from, eaves], holes, gault)
  for (const x of xs) {
    for (const hole of [first(x), second(x)]) {
      sash(k, hole, 2)
      sill(k, hole)
      for (const s of [-1, 1]) k.box(x + s * 0.42, hole[1] - 0.17, 0.05, 0.12, 0.14, 0.12, dressing)
    }
    segmental(k, x, 6.72, 1)
    k.box(x, 9.62, 0.02, 1.34, 0.24, 0.055, dressing)
    k.box(x, 9.64, 0.045, 0.2, 0.32, 0.09, dressing)
  }
  cornice(k, w, xs)
}

/** Dentils under a corbelled course, with a pendant bracket between each pair of windows. */
function cornice(k: Kit, w: number, xs: number[]) {
  k.box(0, 9.8, 0.03, w + 0.02, 0.08, 0.07, gault)
  const n = Math.round(w / 0.34)
  for (let i = 0; i < n; i++) k.box(((i + 0.5) / n - 0.5) * w, 9.95, 0.07, 0.17, 0.18, 0.14, weathered)
  k.box(0, 10.11, 0.09, w + 0.04, 0.12, 0.19, gault)
  k.box(0, 10.26, 0.135, w + 0.06, 0.18, 0.28, weathered)
  k.box(0, 10.42, 0.29, w + 0.12, 0.12, 0.13, iron)
  xs.slice(1).forEach((x, i) => {
    const u = (x + xs[i]) / 2
    k.box(u, 9.63, 0.05, 0.3, 0.26, 0.1, weathered)
    k.box(u, 9.43, 0.04, 0.15, 0.16, 0.08, weathered)
  })
}

/** Ridge stack in the local frame, long in Z, with a row of pots from front to back. */
export function ridgeStack(k: Kit, w: number, d: number, from: number, top: number, pots: number) {
  k.box(0, (from + top) / 2, 0, w, top - from, d, weathered)
  k.box(0, top - 0.42, 0, w + 0.1, 0.12, d + 0.1, gault)
  k.box(0, top - 0.09, 0, w + 0.16, 0.18, d + 0.16, weathered)
  for (let i = 0; i < pots; i++) chimneyPot(k, 0, top, ((i + 0.5) / pots - 0.5) * (d - 0.1))
}

/** Plain rear wall: one-over-one sashes with a stone sill. */
export function rearWall(k: Kit, w: number, base: number, holes: Hole[], top = eaves) {
  pierced(k, [-w / 2, w / 2], [base, top], holes, gault)
  for (const hole of holes) {
    sash(k, hole, 1)
    sill(k, hole)
    k.box(hole[0], hole[1] + hole[3] + 0.09, 0.012, hole[2] + 0.3, 0.18, 0.03, weathered)
  }
  k.box(0, top + 0.02, 0.09, w + 0.06, 0.12, 0.13, iron)
}

/** Black rainwater pipe from the gutter to the ground. */
export function pipe(k: Kit, x: number, z: number, low: number, high: number, paint = iron) {
  k.rod(x, low, z, x, high, z, 0.045, paint, 6)
  for (let y = low + 1.2; y < high; y += 2.6) k.box(x, y, z - 0.01, 0.14, 0.06, 0.1, paint)
}

type Bay = {
  /** Half widths at the wall and at the front, then the depth. */
  half: [wall: number, front: number]
  d: number
  low: number
  sill: number
  top: number
  wall: string
  frame: string
  /** Dark band at the foot. */
  foot?: string
  cap: string
}
/** Single-storey canted bay against the current wall, with sashes and a flat cap. */
export function cantedBay(k: Kit, x: number, { half: [a, b], d, low, sill, top, wall, frame, foot, cap }: Bay) {
  const line: Vec2[] = [
    [-a, 0],
    [-b, d],
    [b, d],
    [a, 0],
  ]
  k.at(x, 0, 0, 0, () => {
    line.slice(1).forEach(([X, Z], i) => {
      const [u, v] = line[i],
        w = Math.hypot(X - u, Z - v)
      k.at((X + u) / 2, 0, (Z + v) / 2, Math.atan2(v - Z, X - u), () => {
        panel(k, -w / 2, low, w / 2, sill, 0, wall)
        if (foot) panel(k, -w / 2, low, w / 2, 0.35, 0.006, foot)
        k.box(0, sill - 0.02, 0.03, w + 0.1, 0.11, 0.16, frame)
        k.box(0, (sill + top) / 2, -0.05, w, top - sill, 0.06, frame)
        sashWindow(k, 0, (sill + top) / 2 - 0.105, -0.012, w - 0.16, top - sill - 0.37, i === 1 ? 2 : 1, white)
        k.box(0, top - 0.12, 0.02, w + 0.06, 0.24, 0.1, frame)
      })
    })
    const rim = line.map(([u, v]): P3 => [u * 1.12, top + 0.06, v ? v + 0.14 : 0.02])
    quad(k, rim[0], rim[1], rim[2], rim[3], cap)
    for (let i = 1; i < 4; i++) {
      const [p, q] = [rim[i - 1], rim[i]]
      quad(k, [p[0], top - 0.02, p[2]], [q[0], top - 0.02, q[2]], q, p, cap)
    }
  })
}
