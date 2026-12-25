import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, threshold, walls, type P3 } from './placeParts'

// Shared parts for the two flat ranges of Girton Green. Each wing is set out in
// metres along its length (U, south-east) and across it (V, south-west).
//
// Storeys, openings, balconies and finishes: Hugh Venables, 1 September 2012,
// CC BY-SA 2.0, https://www.geograph.org.uk/photo/3154159, and the operator's
// street, courtyard and aerial views, read 25 December 2026.
// https://www.abbeyfieldliving.org.uk/independent-living/girton-green-in-cambridge-at-cb3-0gq/
// Ridges, valleys and bay roofs: Environment Agency 1 m LiDAR, 11 December 2019.

// The stock scan shows weathered bricks. These are smooth and even in colour, so
// the walls take only its joints and relief.
export const brick = 'paintedStock:#d0a176',
  red = 'paintedStock:#9e5039',
  tile = 'slate:#ffab92',
  hipTile = 'matte:#b98a5e',
  frame = 'matte:#5d666a',
  boards = 'matte:#87938f',
  shadow = 'matte:#6b7673',
  glass = 'glass:#46525a',
  white = 'matte:#eceae4',
  coping = 'stone:#e6e1d6',
  black = 'metal:#26282a',
  steel = 'metal:#b4b8ba',
  rail = 'metal:#4c5357',
  oak = 'matte:#a8784c',
  soffit = 'matte:#b3a48e',
  felt = 'matte:#3b3c40'

export type Part =
  /** Windows over grey boards. A strip 1.4 m or wider belongs to a bay. */
  | ['strip', x: number, w?: number]
  /** French windows on each floor, with a rail across the upper ones. */
  | ['french', x: number, w?: number]
  /** Balconies between two points, with a glazed door behind each `door`. */
  | ['stack', from: number, to: number, ...doors: number[]]
  /** One narrow glazed door on each floor, onto a balcony. */
  | ['slim', x: number]
  | ['small', x: number]
  | ['pipe', x: number]
/** One corner, then the wall that starts there. X runs from its left end, seen from outdoors. */
export type Side = [u: number, v: number, kind?: 'gable' | 'hip' | 'plain' | 'parapet', ...parts: Part[]]
type Line = Vec2[]
type End = {
  u: number
  /** Where this hip meets the hip of the parallel range. A plain end has none. */
  meets?: number
  /** This end stands forward of its neighbour and turns its own corner. */
  corner?: boolean
}
/** Roof over one range. `side` is 1 where the eaves lie towards positive V. */
export type Range = { side: 1 | -1; ridge: Line; eaves: Line; flat: Line; from: End; to: End; low?: boolean }
export type Wing = {
  at: Vec2
  /** Degrees from east towards south. */
  turn: number
  /** Three storeys end here and two continue. */
  step: number
  sides: Side[]
  ranges: Range[]
  flats: { y: number; ring: Vec2[] }[]
  /** The coped wall above the low roofs: V and height of its outline. */
  head: { low: Vec2; valley: Vec2; outline: Vec2[] }
  extra?: (k: Kit) => void
}

// Eaves, valley and ridge of the tall and low parts.
const tall: P3 = [8.4, 9.72, 11.65],
  low: P3 = [5.6, 6.5, 8.5]
const levels = [0, 3.06, 6.06]
const over = 0.34

const at = (line: Line, u: number) => {
  let i = 1
  while (i < line.length - 1 && u > line[i][0]) i++
  const [a, b] = [line[i - 1], line[i]]
  return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])
}

/** A flat pane on the current wall. */
export function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) {
  const [l, r, b, t] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2]
  sheet(
    k,
    [
      [l, b, z],
      [r, b, z],
      [r, t, z],
      [l, t, z],
    ],
    finish
  )
}
/** A roof plane, seen from above. The first two corners lie along the eaves. */
export function plane(k: Kit, p: P3[], finish = tile) {
  const [a, b, c] = p
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
  sheet(k, up ? p : [p[1], p[0], ...p.slice(2).reverse()], finish)
}
/** Level surface with any simple outline, in the current frame. */
export function level(k: Kit, ring: Vec2[], y: number, finish: string) {
  for (const f of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  ))
    plane(
      k,
      f.map((i): P3 => [ring[i][0], y, ring[i][1]]),
      finish
    )
}

/** Grey window or glazed door. `rows` are transoms, as fractions of the height. */
export function light(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  cols = 2,
  rows: number[] = [],
  sill = true
) {
  k.box(x, y + h / 2, 0.01, w, h, 0.08, frame)
  const bar = 0.06,
    ends = [0, ...rows, 1],
    pw = (w - bar) / cols
  for (let i = 0; i < cols; i++)
    ends.slice(1).forEach((t, j) => {
      const b = y + bar / 2 + ends[j] * (h - bar),
        tall = (t - ends[j]) * (h - bar)
      pane(k, x + (i + 0.5 - cols / 2) * pw, b + tall / 2, 0.054, pw - bar, tall - bar, glass)
    })
  if (sill) k.box(x, y - 0.02, 0.05, w + 0.08, 0.05, 0.13, frame)
}
/** Lapped grey-green boards. */
function lapped(k: Kit, x: number, y: number, w: number, h: number, z = 0.016) {
  pane(k, x, y + h / 2, z, w, h, boards)
  const n = Math.round(h / 0.17)
  for (let i = 1; i < n; i++) pane(k, x, y + (i * h) / n, z + 0.004, w, 0.022, shadow)
}
/** Upright bars, seen from both sides. */
export function bars(
  k: Kit,
  from: number,
  to: number,
  y: number,
  h: number,
  z: number,
  gap = 0.115,
  finish = rail,
  w = 0.02
) {
  const n = Math.max(1, Math.round((to - from) / gap)),
    [b, t] = [y, y + h]
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n
    for (const s of [w / 2, -w / 2])
      sheet(
        k,
        [
          [x - s, b, z],
          [x + s, b, z],
          [x + s, t, z],
          [x - s, t, z],
        ],
        finish
      )
  }
}

/** Ground outside a point on the current wall, relative to the floor. */
type Ground = (x: number) => number

/** Sill of a ground floor door, with a step where the ground falls away. */
function doorstep(k: Kit, x: number, w: number, ground: Ground) {
  const g = ground(x)
  if (g < -0.06) k.box(x, g / 2 - 0.1, 0.35, w + 0.3, 0.24 - g, 0.7, 'stone:#cfcabd')
  return Math.max(0.04, g + 0.03)
}

function french(k: Kit, x: number, w: number, floor: number, guarded: boolean, ground: Ground) {
  const y = floor ? levels[floor] + 0.14 : doorstep(k, x, w, ground)
  light(k, x, y, w, floor ? 1.98 : 2, w > 0.9 ? 2 : 1, floor ? [] : [0.12], false)
  if (!guarded || !floor) return
  bars(k, x - w / 2 - 0.06, x + w / 2 + 0.06, y - 0.02, 0.98, 0.14)
  k.box(x, y + 1, 0.14, w + 0.24, 0.07, 0.09, oak)
  k.box(x, y - 0.03, 0.1, w + 0.2, 0.05, 0.14, steel)
}

function strip(k: Kit, x: number, w: number, floors: number, ground: Ground) {
  const bay = w >= 1.4,
    cols = bay ? 2 : 1
  // Sill and head of each window. Boards fill the wall between them.
  const lights: Vec2[] = bay
    ? [
        [0.4, 2.1],
        [3.6, 5.3],
        [6.55, 8.08],
      ]
    : [
        [0.04, 1.95],
        [2.92, 4.42],
        [5.9, 8.12],
      ]
  if (floors < 3) lights.splice(1, 2, bay ? [3.72, 5.28] : [3.35, 5.32])
  if (!bay) lights[0][0] = doorstep(k, x, w, ground)
  lights.forEach(([y, top], i) => {
    light(k, x, y, w, top - y, cols, i || bay ? (top - y > 2 ? [0.24, 0.62] : [0.36]) : [0.4], !!i || bay)
    if (i) lapped(k, x, lights[i - 1][1], w, y - lights[i - 1][1])
  })
}

/** Steel balconies on one galvanised post at the free corner. */
function stack(
  k: Kit,
  w: number,
  base: number,
  floors: number,
  [from, to, ...doors]: number[],
  ground: Ground
) {
  const d = 1.42,
    x = (from + to) / 2,
    wide = to - from
  const free = [from > 0.4, to < w - 0.4]
  if (k.scope === 'district')
    terrain(k, () =>
      k.convexGround(
        [
          [from, 0],
          [from, d + 0.45],
          [to, d + 0.45],
          [to, 0],
        ],
        -0.028,
        'flags:#cfc6b6'
      )
    )
  for (let f = 0; f < floors; f++) {
    for (const u of doors) french(k, u, wide > 2.6 && u === doors[0] ? 1.2 : 0.85, f, false, ground)
    if (!f) continue
    const y = levels[f] + 0.06
    k.box(x, y - 0.08, d / 2, wide, 0.2, d, steel)
    k.box(x, y - 0.2, d / 2, wide - 0.16, 0.05, d - 0.16, soffit)
    bars(k, from + 0.04, to - 0.04, y, 1.04, d - 0.05)
    k.box(x, y + 1.08, d - 0.05, wide + 0.06, 0.07, 0.11, oak)
    free.forEach((open, i) => {
      if (!open) return
      const s = i ? to - 0.05 : from + 0.05
      k.at(s, 0, 0, Math.PI / 2, () => bars(k, -d + 0.05, -0.02, y, 1.04, 0))
      k.box(s, y + 1.08, d / 2, 0.11, 0.07, d, oak)
    })
  }
  const top = levels[floors - 1] + 0.05
  free.forEach((open, i) => {
    if (open)
      k.rod(
        i ? to - 0.1 : from + 0.1,
        base,
        d + 0.05,
        i ? to - 0.1 : from + 0.1,
        top,
        d + 0.05,
        0.065,
        steel,
        8
      )
  })
}

/** Toothed red-brick quoin. `dir` points from the corner into the wall. */
function quoin(k: Kit, x: number, dir: number, y: number, h: number, z = 0.014) {
  pane(k, x + dir * 0.13, y + h / 2, z, 0.26, h, red)
  const n = Math.round(h / 0.46)
  for (let i = 0; i < n; i++) pane(k, x + dir * 0.35, y + ((i + 0.5) * h) / n, z, 0.18, (h / n) * 0.5, red)
}

/** Black gutter over a white fascia along the current wall, from x to X. */
function gutter(k: Kit, x: number, X: number, y: number, z: number) {
  const w = X - x,
    mid = (x + X) / 2
  k.box(mid, y - 0.1, z / 2, w, 0.2, z, white)
  k.box(mid, y + 0.01, z + 0.06, w, 0.11, 0.12, black)
}

/** Front of a coped gable with its boarded recess, on the current wall. */
function gableFront(k: Kit, w: number, base: number, eaves: number, top: number) {
  const h = w / 2,
    r = 2.12,
    spring = 8.12,
    crown = 8.62,
    back = -0.11
  const roof = (x: number) => eaves + (top - eaves) * (1 - Math.abs(x) / h)
  const arch = (x: number) => spring + (crown - spring) * (1 - (x / r) ** 2)
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-h, -r] : [r, h]
    sheet(
      k,
      [
        [a, base, 0],
        [b, base, 0],
        [b, roof(b), 0],
        [a, roof(a), 0],
      ],
      brick
    )
    pane(k, (a + b) / 2, base / 2 + 0.12, 0.012, b - a, 0.24 - base, red)
    for (const y of [3.08, 6.08]) pane(k, (a + b) / 2, y, 0.01, b - a, 0.23, red)
    quoin(k, s * h, -s, 0.24, eaves - 0.4)
    quoin(k, s * r, s, base, spring - base)
    // The red reveal of the recess.
    k.at(s * r, 0, 0, (-s * Math.PI) / 2, () =>
      pane(k, s > 0 ? back / 2 : -back / 2, (base + spring) / 2, 0, 0.11, spring - base, red)
    )
    // Corbelled kneeler under the coping.
    k.box(s * (h - 0.1), eaves - 0.12, -0.12, 0.5, 0.62, 0.42, red)
    k.box(s * (h - 0.02), eaves + 0.12, -0.12, 0.58, 0.2, 0.46, red)
    const lift = 0.17,
      run = h + 0.3,
      drop = top + lift - ((top - eaves) / h) * run
    k.box(
      (s * run) / 2,
      (top + lift + drop) / 2,
      -0.12,
      Math.hypot(run, top + lift - drop) + 0.04,
      0.12,
      0.46,
      coping,
      0,
      0,
      -s * Math.atan2(top + lift - drop, run)
    )
  }
  const n = 10
  for (let i = 0; i < n; i++) {
    const a = (i / n - 0.5) * 2 * r,
      b = a + (2 * r) / n
    const ring = (x: number, y: number, z: number): P3 => [x, y, z]
    sheet(k, [ring(a, arch(a), 0), ring(b, arch(b), 0), ring(b, roof(b), 0), ring(a, roof(a), 0)], brick)
    sheet(
      k,
      [
        ring(a, arch(a), 0.014),
        ring(b, arch(b), 0.014),
        ring(b, arch(b) + 0.24, 0.014),
        ring(a, arch(a) + 0.24, 0.014),
      ],
      red
    )
    sheet(k, [ring(b, arch(b), 0), ring(a, arch(a), 0), ring(a, arch(a), back), ring(b, arch(b), back)], red)
    sheet(
      k,
      [ring(a, spring, back), ring(b, spring, back), ring(b, arch(b), back), ring(a, arch(a), back)],
      boards
    )
  }
  k.at(0, 0, back, 0, () => {
    lapped(k, 0, base, 2 * r, spring - base, 0)
    for (const s of [-1, 1])
      for (const [y, t] of [
        [0.35, 2.1],
        [3.5, 5.15],
        [6.42, 7.9],
      ])
        light(k, s * 1.28, y, 1.55, t - y, 2, [0.36])
  })
  pane(k, 0, eaves + (top - eaves) * 0.6, 0.012, 0.4, 0.72, red)
}

/** Roof over a bay, in the frame of its front wall. `back` reaches into the main roof. */
function bayRoof(k: Kit, w: number, eaves: number, ridge: number, proj: number, back: number, gable: boolean) {
  const h = w / 2,
    pitch = (ridge - eaves) / h,
    drop = eaves - pitch * over,
    x = h + over,
    front = gable ? -0.08 : over,
    apex = gable ? -0.08 : -h
  for (const s of [-1, 1]) {
    plane(k, [
      [s * x, drop, front],
      [s * x, drop, -back],
      [0, ridge, -back],
      [0, ridge, apex],
    ])
    // The fascia returns to the main eaves.
    k.at(s * h, 0, -proj / 2, (s * Math.PI) / 2, () => {
      const long = proj + (gable ? -0.5 : 2 * over),
        shift = gable ? s * 0.25 : 0
      gutter(k, shift - long / 2, shift + long / 2, drop, over)
    })
    if (!gable) k.rod(s * x, drop + 0.03, front, 0, ridge + 0.03, apex, 0.075, hipTile, 6)
  }
  k.rod(0, ridge + 0.03, apex, 0, ridge + 0.03, -back, 0.075, hipTile, 6)
  if (gable) return
  plane(k, [
    [-x, drop, front],
    [x, drop, front],
    [0, ridge, apex],
  ])
  gutter(k, -x, x, drop, over)
}

/** Both slopes of one range, with its hips, ridge tiles and main gutter. */
function rangeRoof(k: Kit, { side: s, ridge, eaves, flat, from, to, low: short }: Range) {
  const [e, f, r] = short ? low : tall
  const ends = [from, to].map(({ u, meets, corner }, i) => {
    const t = i ? 1 : -1
    const reach = Math.abs(at(eaves, u) - at(ridge, u)),
      hipped = meets !== undefined
    // A hip has the pitch of the slope beside it.
    const top = hipped ? u - t * reach * 0.96 : u
    return { u, t, meets, corner, top, pitch: (r - e) / Math.max(0.01, Math.abs(top - u)), hipped }
  })
  const [a, b] = ends
  const pitch = (u: number) => (r - e) / Math.abs(at(eaves, u) - at(ridge, u))
  const E = (u: number): P3 => [u, e - over * pitch(u), at(eaves, u) + s * over],
    R = (u: number): P3 => [u, r, at(ridge, u)],
    F = (u: number): P3 => [u, f, at(flat, u)]
  const stops = [...new Set([a.top, b.top, ...[...ridge, ...eaves].map(([u]) => u)])]
    .filter((u) => u >= a.top && u <= b.top)
    .sort((p, q) => p - q)
  stops.slice(1).forEach((v, i) => {
    const u = stops[i]
    plane(k, [E(u), E(v), R(v), R(u)])
    plane(k, [F(u), F(v), R(v), R(u)])
    k.rod(u, r + 0.03, at(ridge, u), v, r + 0.03, at(ridge, v), 0.09, hipTile, 6)
  })
  for (const { u, t, meets, corner, top, pitch: p, hipped } of ends) {
    if (!hipped) continue
    const foot = u + t * over,
      drop = e - over * p,
      uf = u - (t * (f - e)) / p,
      C: P3 = [foot, drop, at(eaves, u) + s * over],
      A = R(top),
      F1: P3 = [uf, f, at(flat, uf)]
    // The outer and inner slopes run on to the hip line.
    plane(k, [C, E(top), A])
    plane(k, [F1, F(top), A])
    const turn = (f - e) / p
    const D: P3 = [foot, drop, meets! - (corner ? s * over : 0)],
      F2: P3 = [uf, f, meets! + (corner ? s * turn : 0)]
    plane(k, [C, D, F2, F1])
    plane(k, [C, F1, A])
    k.rod(...C, ...A, 0.075, hipTile, 6)
    if (corner) {
      const back = u - t * 4
      plane(k, [D, [back, drop, D[2]], [back, f, F2[2]], F2])
      k.rod(...D, ...F2, 0.075, hipTile, 6)
      k.at(u - t, 0, meets!, s > 0 ? Math.PI : 0, () => gutter(k, -1.35, 1.35, drop, over))
    }
    k.at(u, 0, (C[2] + D[2]) / 2, (t * Math.PI) / 2, () => {
      const half = Math.abs(C[2] - D[2]) / 2
      gutter(k, -half, half, drop, over)
    })
  }
  const run = [a.u, ...eaves.map(([u]) => u).filter((u) => u > a.u && u < b.u), b.u]
  run.slice(1).forEach((v, i) => {
    const u = run[i],
      p: Vec2 = [u, at(eaves, u)],
      q: Vec2 = [v, at(eaves, v)],
      [l, m] = s > 0 ? [p, q] : [q, p],
      d = length(l, m)
    const more = [l, m].map(([w]) => (ends.some((n) => n.hipped && n.u === w) ? over : 0))
    k.at((l[0] + m[0]) / 2, 0, (l[1] + m[1]) / 2, yawOf(l, m), () =>
      gutter(k, -d / 2 - more[0], d / 2 + more[1], e - over * pitch((u + v) / 2), over)
    )
  })
}

/** The coped end of the three-storey ranges, seen above the low roofs. */
function headWall(k: Kit, { step, head }: Wing) {
  // Local X points towards negative V and +Z to the south-east.
  k.at(step, 0, 0, Math.PI / 2, () => {
    const turn = ([v, y]: Vec2): Vec2 => [-v, y]
    const line = head.outline.map(turn).sort((a, b) => a[0] - b[0]),
      [l, r] = head.low.map((v) => -v).sort((a, b) => a - b),
      [m, n] = head.valley.map((v) => -v).sort((a, b) => a - b)
    const lift = 0.14,
      foot = tall[0]
    pane(k, (l + r) / 2, (4.9 + foot) / 2, 0, r - l, foot - 4.9, brick)
    line.slice(1).forEach(([x, y], i) => {
      const [w, h] = line[i]
      const face: P3[] = [
        [w, foot, 0],
        [x, foot, 0],
        [x, y + lift, 0],
        [w, h + lift, 0],
      ]
      sheet(k, face, brick)
      const rise = y - h
      k.box(
        (x + w) / 2,
        (y + h) / 2 + lift + 0.03,
        -0.16,
        Math.hypot(x - w, rise) + (rise ? 0.12 : 0.04),
        0.11,
        0.46,
        coping,
        0,
        0,
        Math.atan2(rise, x - w)
      )
    })
    // Kneelers and quoins at both eaves, then the window over the valley.
    for (const [x, d] of [
      [line[0][0], 1],
      [line.at(-1)![0], -1],
    ]) {
      k.box(x + d * 0.12, foot - 0.02, -0.12, 0.52, 0.5, 0.4, red)
      quoin(k, x, d, low[0], foot - low[0] - 0.2)
    }
    const w = n - m
    quoin(k, m, -1, low[1], tall[1] - low[1])
    quoin(k, n, 1, low[1], tall[1] - low[1])
    k.at((m + n) / 2, 0, 0, 0, () => {
      light(k, 0, low[1] + 0.1, w, 1.9, 2, [0.36])
      lapped(k, 0, low[1] + 2, w, tall[1] - low[1] - 2)
    })
  })
}

/** Guard rail on two weighted feet, along local X. */
export function guardRail(k: Kit, x: number, y: number, z: number, w: number) {
  for (const h of [0.55, 1.05]) k.rod(x - w / 2, y + h, z, x + w / 2, y + h, z, 0.03, steel, 5)
  for (const s of [-1, 1]) {
    k.rod(x + s * (w / 2 - 0.3), y, z, x + s * (w / 2 - 0.3), y + 1.05, z, 0.03, steel, 5)
    k.box(x + s * (w / 2 - 0.3), y + 0.06, z, 0.4, 0.12, 0.3, steel)
  }
}
/** Sloping roof light over a stair, rising along local X. */
export function lantern(k: Kit, x: number, y: number, z: number, l = 5.6, w = 1.9) {
  k.box(x, y + 0.12, z, l, 0.36, w, black)
  const face = (from: number, to: number, side: number, lift: number, finish: string) =>
    plane(
      k,
      [
        [x + from, y + 0.3 + lift, z - side],
        [x + from, y + 0.3 + lift, z + side],
        [x + to, y + 0.72 + lift, z + side],
        [x + to, y + 0.72 + lift, z - side],
      ],
      finish
    )
  face(-l / 2, l / 2, w / 2, 0, white)
  const n = 6
  for (let i = 0; i < n; i++) {
    const at = (j: number) => x + ((i + j) / n - 0.5) * l
    const rise = (j: number) => 0.3 + 0.42 * ((i + j) / n) + 0.012
    plane(
      k,
      [
        [at(0.05), y + rise(0.05), z - w / 2 + 0.08],
        [at(0.05), y + rise(0.05), z + w / 2 - 0.08],
        [at(0.95), y + rise(0.95), z + w / 2 - 0.08],
        [at(0.95), y + rise(0.95), z - w / 2 + 0.08],
      ],
      'glass:#a9bcc4'
    )
  }
  k.box(x + l / 2, y + 0.44, z, 0.06, 0.56, w, white)
  for (const s of [-1, 1])
    k.at(x, 0, z + (s * w) / 2, s > 0 ? 0 : Math.PI, () =>
      sheet(
        k,
        s > 0
          ? [
              [-l / 2, y + 0.29, 0],
              [l / 2, y + 0.29, 0],
              [l / 2, y + 0.72, 0],
            ]
          : [
              [-l / 2, y + 0.29, 0],
              [l / 2, y + 0.29, 0],
              [-l / 2, y + 0.72, 0],
            ],
        white
      )
    )
}
/** Row of three air handling units along local X, behind a parapet. */
export function plant(k: Kit, x: number, y: number, z: number) {
  for (let i = -1; i < 2; i++) {
    k.box(x + i * 1.6, y + 0.5, z, 1.35, 0.75, 1.15, 'metal:#dfe1e0')
    k.box(x + i * 1.6, y + 0.1, z, 1.2, 0.2, 1, black)
  }
}

/** Draw a whole wing. The site supplies its floor level and footings. */
export function wing(k: Kit, site: Feature, plan: Wing) {
  const { at: origin, turn, step, sides, ranges } = plan
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    n = Math.sin(a)
  const ring = sides.map(([u, v]): Vec2 => [origin[0] + u * c - v * n, origin[1] + u * n + v * c])
  const count = sides.length
  const area = (i: number) => {
    const [p, q, r] = [ring[(i + count - 1) % count], ring[i % count], ring[(i + 1) % count]]
    return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])
  }
  walls(
    k,
    site,
    tall[0],
    (face, base, i) => {
      const { w } = face,
        [u, v, kind = 'plain', ...parts] = sides[i],
        [U, V] = sides[(i + 1) % count]
      const short = Math.max(u, U) > step + 0.05,
        floors = short ? 2 : 3,
        eaves = short ? low[0] : tall[0],
        h = kind === 'parapet' ? 10.05 : eaves
      const proj = Math.min(
        length(ring[(i + count - 1) % count], face.a),
        length(face.b, ring[(i + 2) % count])
      )
      const ground: Ground = (x) => threshold(k, site, face, x - w / 2)
      if (kind === 'gable') gableFront(k, w, base, eaves, tall[2] - 0.03)
      else {
        pane(k, 0, (h + base) / 2, 0, w, h - base, brick)
        pane(k, 0, base / 2 + 0.12, 0.01, w, 0.24 - base, red)
        for (const y of short ? [3.08] : [3.08, 6.08]) pane(k, 0, y, 0.01, w, 0.23, red)
        if (w > 0.6) {
          if (area(i) > 0) quoin(k, -w / 2, 1, 0.24, h - 0.24)
          if (area(i + 1) > 0) quoin(k, w / 2, -1, 0.24, h - 0.24)
        }
      }
      if (kind === 'parapet') k.box(0, h + 0.05, -0.12, w + 0.04, 0.11, 0.42, coping)
      if (kind === 'gable' || kind === 'hip') {
        const mid = (u + U) / 2
        const deep = Math.min(
            ...ranges
              .filter((r) => !!r.low === short && mid > r.from.u && mid < r.to.u)
              .map((r) => ((v + V) / 2 - at(r.ridge, mid)) * r.side)
              .filter((d) => d > 0)
          ),
          top = short ? low[2] : tall[2],
          pitch = (top - eaves) / (deep - proj)
        const ridge = kind === 'gable' ? tall[2] - 0.03 : eaves + (w / 2) * 0.74
        // Sink the roof a little below a hip that shares its slope.
        k.at(0, kind === 'hip' ? -0.03 : 0, 0, 0, () =>
          bayRoof(k, w, eaves, ridge, proj, proj + (ridge - eaves) / pitch + 0.05, kind === 'gable')
        )
      }
      k.at(-w / 2, 0, 0, 0, () => {
        for (const part of parts) {
          if (part[0] === 'strip') strip(k, part[1], part[2] ?? 1, floors, ground)
          else if (part[0] === 'stack') stack(k, w, base, floors, part.slice(1) as number[], ground)
          else if (part[0] === 'pipe') {
            k.rod(part[1], h - 0.3, over + 0.02, part[1], h - 0.62, 0.08, 0.045, black, 6)
            k.rod(part[1], h - 0.6, 0.08, part[1], ground(part[1]), 0.08, 0.045, black, 6)
          } else
            for (let f = 0; f < floors; f++)
              if (part[0] === 'french') french(k, part[1], part[2] ?? 1.2, f, true, ground)
              else if (part[0] === 'slim') french(k, part[1], 0.75, f, false, ground)
              else light(k, part[1], levels[f] + 1.15, 0.8, 0.85, 1)
        }
      })
    },
    ring
  )
  k.at(origin[0], 0, origin[1], -a, () => {
    for (const r of ranges) rangeRoof(k, r)
    for (const { y, ring: outline } of plan.flats) level(k, outline, y, felt)
    headWall(k, plan)
    plan.extra?.(k)
  })
}
