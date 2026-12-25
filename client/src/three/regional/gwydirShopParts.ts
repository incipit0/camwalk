import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { panel } from '../wallPanel'
import { pave, sheet, type P3 } from './placeParts'

// Shop and house parts for Mill Road, Covent Garden and Mackenzie Road. Every
// wall is drawn from its left end as seen from outdoors: X runs along it, Y up
// from the building floor and Z towards the viewer. Sizes are metres.

export type Quad = [Vec2, Vec2, Vec2, Vec2]
export const iron = 'metal:#33363a',
  ivory = '#e9e5da',
  stone = 'portland:#dfd6c1'
const pane = 'plateGlass:#a1b7be'

/** Point on the line from a to b, d metres from a. */
export const towards = (a: Vec2, b: Vec2, d: number): Vec2 => {
  const t = d / length(a, b)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/** Paint one wall of a building, with the foot of its masonry below the ground. */
export function wall(k: Kit, site: Feature, a: Vec2, b: Vec2, paint: (w: number, foot: number) => void) {
  const foot = k.scope === 'building' ? -0.12 : wallProfile(a, b, foundationLevel(site), -0.12).base
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b), foot))
}
/** Ground just outside the current wall, above the building floor. */
export const step = (k: Kit, site: Feature, x: number) =>
  k.scope === 'building' ? 0 : k.ground(x, 0.3) - foundationLevel(site)

export type Opening = {
  /** Centre, sill, width and height to the crown. */
  x: number
  y: number
  w: number
  h: number
  /** Rise of a curved head. Half the width makes a round arch. */
  arch?: number
  depth?: number
  /** Sliding sashes, fixed lights split by `cols` and `rows`, or flat panes for a wall seen from afar. */
  kind?: 'sash' | 'light' | 'flat' | 'door' | 'open'
  cols?: number
  /** Heights of transoms as a share of the window. */
  rows?: readonly number[]
  frame?: string
  glass?: string
  sill?: string
  head?: string
  /** Splay of a flat head at each end. */
  splay?: number
  paint?: string
}

export function sash(k: Kit, w: number, h: number, frame = ivory, cols = 1) {
  const s = 0.055
  panel(k, 0, h * 0.26, 0.012, w, h * 0.52, 'glass:#2e3643')
  panel(k, 0, h * 0.75, 0.032, w, h * 0.5, 'glass:#354153')
  for (const t of [-1, 1]) k.box((t * (w - s)) / 2, h / 2, 0.03, s, h, 0.07, frame)
  k.box(0, 0.045, 0.026, w - 2 * s, 0.09, 0.052, frame)
  k.box(0, h - 0.03, 0.034, w - 2 * s, 0.06, 0.056, frame)
  k.box(0, h / 2, 0.034, w - 2 * s, 0.05, 0.052, frame)
  for (let i = 1; i < cols; i++) k.box((i / cols - 0.5) * w, h / 2, 0.034, 0.024, h, 0.03, frame)
}

export function light(
  k: Kit,
  w: number,
  h: number,
  frame = ivory,
  cols = 2,
  rows: readonly number[] = [],
  glass = ''
) {
  const s = 0.055
  panel(k, 0, h / 2, 0.014, w, h, glass || 'glass:#38434f')
  for (const t of [-1, 1]) k.box((t * (w - s)) / 2, h / 2, 0.03, s, h, 0.07, frame)
  for (const y of [s / 2, h - s / 2]) k.box(0, y, 0.03, w - 2 * s, s, 0.066, frame)
  for (let i = 1; i < cols; i++) k.box((i / cols - 0.5) * w, h / 2, 0.028, 0.05, h, 0.05, frame)
  for (const v of rows) k.box(0, h * v, 0.028, w, 0.042, 0.046, frame)
}

function flatLight(k: Kit, w: number, h: number, frame = ivory, cols = 2) {
  panel(k, 0, h / 2, 0.01, w, h, frame)
  const n = (w - 0.12) / cols
  for (let i = 0; i < cols; i++)
    for (const t of [0.26, 0.74])
      panel(k, (i - (cols - 1) / 2) * n, h * t, 0.022, n - 0.05, h * 0.44, 'glass:#38434f')
}

/** Panelled street door under an optional plain fanlight, from its own step. */
export function door(k: Kit, w: number, h: number, paint: string, frame = ivory, fan = 0) {
  const top = h - fan
  for (const t of [-1, 1]) k.box((t * (w - 0.06)) / 2, h / 2, 0.03, 0.06, h, 0.08, frame)
  k.box(0, h - 0.03, 0.03, w - 0.12, 0.06, 0.08, frame)
  if (fan) {
    panel(k, 0, top + fan / 2, 0.02, w - 0.12, fan, 'glass:#4a5660')
    k.box(0, top, 0.034, w - 0.12, 0.06, 0.08, frame)
  }
  panel(k, 0, top / 2, 0.016, w - 0.12, top, paint)
  const leaf = w - 0.12
  for (const t of [-1, 1])
    for (const [y, size] of [
      [0.5, 0.62],
      [1.4, 0.82],
    ])
      k.box(t * leaf * 0.24, y, 0.022, leaf * 0.36, size * (top / 2), 0.02, paint)
  k.box(0, 0.98, 0.034, 0.24, 0.045, 0.02, 'metal:#b9a673')
  k.box(leaf * 0.4, 1.04, 0.05, 0.05, 0.05, 0.06, 'metal:#b9a673')
}

const cuts = (values: number[]) =>
  [...new Set(values.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b)

/**
 * Wall between two stations and two levels, cut round its openings, which are
 * lined and glazed. All cells share their corners, so no daylight shows between them.
 */
export function facade(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  finish: string,
  openings: Opening[] = [],
  trim: { sill?: string; head?: string } = {}
) {
  const xs = cuts([l, r, ...openings.flatMap(({ x, w }) => [x - w / 2, x + w / 2])]),
    ys = cuts([low, high, ...openings.flatMap(({ y, h }) => [y, y + h])])
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < ys.length; j++) {
      const x = (xs[i] + xs[i - 1]) / 2,
        y = (ys[j] + ys[j - 1]) / 2
      if (openings.some((o) => Math.abs(x - o.x) < o.w / 2 && y > o.y && y < o.y + o.h)) continue
      panel(k, x, y, 0, xs[i] - xs[i - 1], ys[j] - ys[j - 1], finish)
    }
  for (const o of openings) opening(k, { ...trim, ...o }, finish)
}

function opening(k: Kit, o: Opening, finish: string) {
  const { x, y, w, h, arch = 0, depth: d = 0.1, kind = 'sash', frame, sill, head, splay = 0 } = o
  const a = x - w / 2,
    b = x + w / 2,
    top = y + h,
    spring = top - arch
  sheet(
    k,
    [
      [a, y, 0],
      [a, y, -d],
      [a, spring, -d],
      [a, spring, 0],
    ],
    finish
  )
  sheet(
    k,
    [
      [b, y, -d],
      [b, y, 0],
      [b, spring, 0],
      [b, spring, -d],
    ],
    finish
  )
  if (arch) {
    const radius = (w * w) / (8 * arch) + arch / 2,
      centre = top - radius,
      n = arch > w * 0.3 ? 10 : 6
    const start = Math.atan2(spring - centre, -w / 2),
      end = Math.atan2(spring - centre, w / 2)
    const at = (i: number, by = 0, z = 0): P3 => {
      const t = start + ((end - start) * i) / n
      return [x + (radius + by) * Math.cos(t), centre + (radius + by) * Math.sin(t), z]
    }
    for (let i = 0; i < n; i++) {
      const corner: P3 = [i < n / 2 ? a : b, top, 0]
      k.tri(corner, at(i), at(i + 1), finish)
      sheet(k, [at(i, 0, -d), at(i + 1, 0, -d), at(i + 1), at(i)], finish)
      if (head) sheet(k, [at(i, 0, 0.02), at(i + 1, 0, 0.02), at(i + 1, 0.2, 0.02), at(i, 0.2, 0.02)], head)
    }
    if (head) k.box(x, top + 0.11, 0.03, 0.17, 0.3, 0.08, head)
  } else {
    sheet(
      k,
      [
        [a, top, -d],
        [b, top, -d],
        [b, top, 0],
        [a, top, 0],
      ],
      finish
    )
    if (head && splay)
      sheet(
        k,
        [
          [a - 0.04, top, 0.018],
          [b + 0.04, top, 0.018],
          [b + 0.04 + splay, top + 0.27, 0.018],
          [a - 0.04 - splay, top + 0.27, 0.018],
        ],
        head
      )
    else if (head) k.box(x, top + 0.1, 0.008, w + 0.3, 0.2, 0.05, head)
  }
  if (sill) k.box(x, y - 0.035, (0.07 - d) / 2, w + 0.16, 0.08, d + 0.07, sill)
  if (kind === 'open') return
  k.at(x, y, -d, 0, () => {
    if (kind === 'sash') sash(k, w, h, frame, o.cols)
    else if (kind === 'light') light(k, w, h, frame, o.cols, o.rows, o.glass)
    else if (kind === 'flat') flatLight(k, w, h, frame, o.cols)
    else door(k, w, h, o.paint ?? '#2f3b45', frame, h > 2.3 ? h - 2.05 : 0)
  })
}

/** A row of equal openings with their centres at the given stations. */
export const row = (xs: number[], o: Omit<Opening, 'x'>): Opening[] => xs.map((x) => ({ x, ...o }))

type End = 'gable' | 'flush' | 'open' | number
type Roof = {
  eaves: number
  ridge: number
  finish: string
  /** Gable wall. */
  wall: string
  /** Left and right ends seen from the front. A number is the run of a hip. */
  ends?: [End, End]
  /** Front and rear eaves beyond the walls. */
  over?: Vec2
  verge?: number
  trim?: string
  cap?: string
}
/** The part of an outline above (side 1) or below (side -1) a level. */
function cut(ring: P3[], y: number, side: number): P3[] {
  return ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length],
      a = (p[1] - y) * side,
      b = (q[1] - y) * side
    const kept = a > -1e-6 ? [p] : []
    if (Math.min(a, b) > -1e-6 || Math.max(a, b) < 1e-6) return kept
    return [...kept, p.map((n, axis) => n + ((q[axis] - n) * a) / (a - b)) as P3]
  })
}
/**
 * Slate slope from its level eaves edge. `sheet` can lose the top corner of a tall slope
 * that is not a rectangle, so cut the slope into its lifts first.
 */
export function slates(k: Kit, ring: P3[], finish: string) {
  const [[x, , z], [u, , v]] = ring
  const heights = ring.map((p) => p[1]),
    low = Math.min(...heights),
    high = Math.max(...heights)
  const run =
    Math.max(...ring.map((p) => Math.abs((p[0] - x) * (v - z) - (p[2] - z) * (u - x)))) /
    Math.hypot(u - x, v - z)
  const n = Math.ceil(Math.hypot(run, high - low) / 2.6)
  for (let i = 0; i < n; i++) {
    const at = (j: number) => (j === n ? high : low + ((high - low) * j) / n)
    const part = cut(cut(ring, at(i), 1), at(i + 1), -1)
    const foot = part.findIndex((p, j) => Math.max(p[1], part[(j + 1) % part.length][1]) < at(i) + 1e-6)
    sheet(k, [...part.slice(Math.max(foot, 0)), ...part.slice(0, Math.max(foot, 0))], finish)
  }
}

/** Pitched roof over four corners. The ridge runs along edges 0 and 2, which carry the eaves. */
export function roof(k: Kit, [a, b, c, d]: Quad, spec: Roof) {
  const {
    eaves,
    ridge,
    finish,
    ends = ['gable', 'gable'],
    over = [0.2, 0.2],
    verge = 0.12,
    trim = ivory,
  } = spec
  const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const l = mid(d, a),
    r = mid(b, c),
    n = length(l, r)
  const slide = ([x, z]: Vec2, t: number): Vec2 => [x + ((r[0] - l[0]) * t) / n, z + ((r[1] - l[1]) * t) / n]
  const reach = (end: End, out: number) => (typeof end === 'number' ? out : end === 'gable' ? verge : 0)
  const tip = (end: End) => (typeof end === 'number' ? -end : end === 'gable' ? verge : 0)
  const lift = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  const left = lift(slide(l, -tip(ends[0])), ridge),
    right = lift(slide(r, tip(ends[1])), ridge)
  const sides = [
    { p: a, q: b, m: l, o: r, tops: [right, left], sign: -1, e: ends, out: over[0] },
    { p: c, q: d, m: r, o: l, tops: [left, right], sign: 1, e: [ends[1], ends[0]] as [End, End], out: over[1] },
  ]
  const feet = sides.map(({ p, q, m, o, tops, sign, e, out }) => {
    const share = 1 + out / length(p, m),
      drop = ridge - (ridge - eaves) * share
    const from = slide(towards(m, p, length(m, p) * share), sign * reach(e[0], out)),
      to = slide(towards(o, q, length(o, q) * share), -sign * reach(e[1], out))
    slates(k, [lift(from, drop), lift(to, drop), tops[0], tops[1]], finish)
    if (out > 0.02)
      k.at(from[0], 0, from[1], yawOf(from, to), () => {
        const w = length(from, to)
        sheet(
          k,
          [
            [0, drop - 0.1, -out],
            [w, drop - 0.1, -out],
            [w, drop - 0.1, 0],
            [0, drop - 0.1, 0],
          ],
          trim
        )
        k.box(w / 2, drop - 0.05, -0.015, w, 0.13, 0.03, trim)
        k.box(w / 2, drop, 0.045, w, 0.09, 0.09, iron)
      })
    return [lift(from, drop), lift(to, drop)]
  })
  ;[
    { p: d, q: a, end: ends[0], low: feet[1][1], next: feet[0][0], top: left },
    { p: b, q: c, end: ends[1], low: feet[0][1], next: feet[1][0], top: right },
  ].forEach(({ p, q, end, low, next, top }) => {
    if (typeof end === 'number') {
      slates(k, [low, next, top], finish)
      const [f, t]: Quad[number][] = [
        [low[0], low[2]],
        [next[0], next[2]],
      ]
      k.at(f[0], 0, f[1], yawOf(f, t), () => {
        const w = length(f, t)
        k.box(w / 2, low[1] - 0.05, -0.015, w, 0.13, 0.03, trim)
        k.box(w / 2, low[1], 0.045, w, 0.09, 0.09, iron)
      })
      return
    }
    if (end === 'open') return
    k.at(p[0], 0, p[1], yawOf(p, q), () => {
      const w = length(p, q)
      sheet(
        k,
        [
          [0, eaves, 0],
          [w, eaves, 0],
          [w / 2, ridge, 0],
        ],
        spec.wall
      )
      if (end === 'gable')
        rakes(k, w / 2, w / 2 + 0.16, eaves - (0.16 * (ridge - eaves)) / (w / 2), ridge, verge, trim)
    })
  })
  k.rod(...left, ...right, 0.085, spec.cap ?? '#6d655d', 6)
}

/** Two sloping boards that meet at (x, peak), as deep as the verge. */
export function rakes(
  k: Kit,
  x: number,
  half: number,
  low: number,
  peak: number,
  depth: number,
  paint: string,
  h = 0.2
) {
  const run = Math.hypot(half, peak - low),
    pitch = Math.atan2(peak - low, half)
  for (const s of [-1, 1])
    k.box(x + (s * half) / 2, (low + peak) / 2 - h * 0.45, depth / 2, run, h, depth, paint, 0, 0, -s * pitch)
}

/** Level roof or floor over any simple outline. */
export function flat(k: Kit, ring: Vec2[], y: number, finish: string) {
  for (const face of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = face.map((i) => ring[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const p = (down ? [a, c, b] : [a, b, c]).map(([x, z]): P3 => [x, y, z])
    k.tri(p[0], p[1], p[2], finish)
  }
}

/** Plain walls of a lower range with a coping and a flat roof. Shared edges stay open. */
export function lowRange(
  k: Kit,
  site: Feature,
  ring: Vec2[],
  h: number,
  finish: string,
  shared: number[] = [],
  openings: Record<number, Opening[]> = {}
) {
  flat(k, ring, h, 'matte:#6b6a68')
  ring.forEach((a, i) => {
    if (shared.includes(i)) return
    wall(k, site, a, ring[(i + 1) % ring.length], (w, foot) => {
      const list = openings[i] ?? []
      facade(k, [0, w], [foot, h], finish, list, { sill: stone })
      k.box(w / 2, h + 0.03, -0.09, w + 0.02, 0.07, 0.24, 'stone:#b9b1a2')
    })
  })
}

type Canted = {
  w: number
  /** Width of the middle light and projection from the wall. */
  f: number
  d: number
  foot: number
  top: number
  /** Sill and height of each window. */
  storeys: Vec2[]
  wall: string
  frame?: string
  trim?: string
  lead?: string
  cols?: number
  pier?: number
  rise?: number
  /** Height of the sloping underside of an oriel. */
  corbel?: number
}
/** Three-sided bay or oriel. */
export function canted(k: Kit, x: number, bay: Canted) {
  const {
    w,
    f,
    d,
    foot,
    top,
    storeys,
    trim = stone,
    lead = 'metal:#6e7378',
    pier = 0.1,
    rise = 0.32,
    corbel = 0,
  } = bay
  const plan: Vec2[] = [
    [x - w / 2, 0],
    [x - f / 2, d],
    [x + f / 2, d],
    [x + w / 2, 0],
  ]
  const inner = [x - f * 0.36, x + f * 0.36]
  plan.slice(1).forEach(([a, b], i) => {
    const [u, v] = plan[i],
      n = Math.hypot(a - u, b - v)
    k.at(u, 0, v, Math.atan2(v - b, a - u), () => {
      facade(
        k,
        [0, n],
        [foot, top],
        bay.wall,
        storeys.map(([y, h]) => ({
          x: n / 2,
          y,
          w: n - 2 * pier,
          h,
          depth: 0.05,
          frame: bay.frame,
          cols: i === 1 ? bay.cols : 1,
        }))
      )
      for (const [y] of storeys) k.box(n / 2, y - 0.04, 0.02, n + 0.06, 0.08, 0.12, trim)
      k.box(n / 2, top - 0.02, 0.04, n + 0.08, 0.13, 0.14, trim)
    })
    const slope = (level: number, y: number, up: boolean) => {
      // The lead laps over the cornice.
      const [o, e] = up ? [1.05, 1.12] : [1, 1]
      const p: P3 = [x + (u - x) * o, level, v * e],
        q: P3 = [x + (a - x) * o, level, b * e]
      const back: P3[] =
        i === 0
          ? [[inner[0], y, 0]]
          : i === 2
            ? [[inner[1], y, 0]]
            : [
                [inner[1], y, 0],
                [inner[0], y, 0],
              ]
      return up ? [p, q, ...back] : [q, p, ...back.reverse()]
    }
    sheet(k, slope(top + 0.04, top + rise, true), lead)
    if (corbel) sheet(k, slope(foot, foot - corbel, false), trim)
  })
}

type Dormer = {
  w: number
  /** Eaves of the main roof at the wall and its rise per metre. */
  eaves: number
  slope: number
  /** Distance of the front behind the wall. */
  back: number
  side: number
  peak: number
  face: string
  slate: string
  trim?: string
  frame?: string
  cols?: number
}
/** Gabled dormer on the slope behind the current wall. */
export function dormer(k: Kit, x: number, spec: Dormer) {
  const { w, eaves, slope, back, side, peak, face, slate, trim = ivory } = spec
  const foot = eaves + slope * back,
    behind = (y: number) => (eaves - y) / slope,
    h = w / 2,
    z = -back
  k.at(x, 0, 0, 0, () => {
    k.at(0, 0, z, 0, () => {
      const top = side - 0.08
      facade(k, [-h, h], [foot, side], face, [
        {
          x: 0,
          y: foot + 0.22,
          w: w - 0.3,
          h: top - foot - 0.22,
          kind: 'light',
          cols: spec.cols ?? 2,
          frame: spec.frame,
          depth: 0.04,
        },
      ])
      k.tri([-h, side, 0], [h, side, 0], [0, peak - 0.05, 0], face)
      rakes(k, 0, h + 0.14, side - 0.12, peak + 0.02, 0.15, trim, 0.15)
    })
    const low = side - 0.12,
      front = z + 0.17
    sheet(
      k,
      [
        [-h, foot, z],
        [-h, side, z],
        [-h, side, behind(side)],
      ],
      face
    )
    sheet(
      k,
      [
        [h, side, z],
        [h, foot, z],
        [h, side, behind(side)],
      ],
      face
    )
    sheet(
      k,
      [
        [-h - 0.14, low, behind(low)],
        [-h - 0.14, low, front],
        [0, peak, front],
        [0, peak, behind(peak)],
      ],
      slate
    )
    sheet(
      k,
      [
        [h + 0.14, low, front],
        [h + 0.14, low, behind(low)],
        [0, peak, behind(peak)],
        [0, peak, front],
      ],
      slate
    )
  })
}

export type Stock = 'grocery' | 'cafe' | 'goods' | 'blind' | 'salon' | 'bare'
export type Bay = {
  /** Stations from the left end of the wall. */
  at: Vec2
  sill?: number
  cols?: number
  stock?: Stock
  door?: 1 | 2
  recess?: number
  /** A solid house door, shutter or panel in this finish. */
  solid?: string
}
export type Shop = {
  span: Vec2
  floor: number
  foot: number
  /** Underside and height of the fascia. */
  top: number
  board: number
  paint: string
  shade: string
  fascia?: string
  riser?: string
  /** Height of the transom above the floor. */
  transom?: number
  bays: Bay[]
  /** Without a room, display windows get opaque glass. */
  room?: Vec2 | false
  depth?: number
  consoles?: boolean
  dentils?: boolean
  ends?: [boolean, boolean]
  seed?: number
  back?: string
}
const wares = ['#b8483a', '#d9b04a', '#4c7f55', '#3e6690', '#e6dfcc', '#7f4766', '#cf7d3d', '#6f8f94']

/** Modelled shopfront with a shallow room behind clear glass. */
export function shopfront(k: Kit, shop: Shop) {
  const { span, floor, foot, top, board, paint, shade, bays, transom, seed = 0, consoles = true } = shop
  const [l, r] = span,
    w = r - l,
    x = (l + r) / 2
  const room = shop.room === false ? undefined : (shop.room ?? [l + 0.04, r - 0.04])
  if (room) {
    const [a, b] = room,
      back = -(shop.depth ?? 1.3),
      tint = shop.back ?? '#a79b88'
    panel(k, (a + b) / 2, (floor + top) / 2, back, b - a, top - floor, tint)
    sheet(
      k,
      [
        [a, floor, 0],
        [a, floor, back],
        [a, top, back],
        [a, top, 0],
      ],
      tint
    )
    sheet(
      k,
      [
        [b, floor, back],
        [b, floor, 0],
        [b, top, 0],
        [b, top, back],
      ],
      tint
    )
    sheet(
      k,
      [
        [a, floor + 0.01, 0],
        [b, floor + 0.01, 0],
        [b, floor + 0.01, back],
        [a, floor + 0.01, back],
      ],
      '#83735f'
    )
    sheet(
      k,
      [
        [a, top - 0.01, back],
        [b, top - 0.01, back],
        [b, top - 0.01, 0],
        [a, top - 0.01, 0],
      ],
      '#d9d3c6'
    )
    k.box((a + b) / 2, top - 0.05, back * 0.55, (b - a) * 0.8, 0.04, 0.09, '!#fff0cf')
  }
  bays.forEach((bay, i) => {
    const [a, b] = bay.at,
      c = (a + b) / 2,
      n = b - a
    if (bay.solid) {
      k.box(c, (foot + floor + 0.06) / 2, 0, n, floor + 0.06 - foot, 0.3, 'stone:#a9a294')
      k.at(c, floor + 0.06, -0.12, 0, () =>
        door(k, n, top - floor - 0.06, bay.solid!, paint, top - floor - 2.16)
      )
    } else if (bay.door) {
      const z = -(bay.recess ?? 0.12),
        head = transom ? floor + transom : top - 0.05
      k.box(c, (foot + floor + 0.03) / 2, (z + 0.06) / 2, n, floor + 0.03 - foot, 0.06 - z, 'stone:#a39b8d')
      if (z < -0.2) {
        sheet(
          k,
          [
            [a, floor, 0],
            [a, floor, z],
            [a, top, z],
            [a, top, 0],
          ],
          shade
        )
        sheet(
          k,
          [
            [b, floor, z],
            [b, floor, 0],
            [b, top, 0],
            [b, top, z],
          ],
          shade
        )
        sheet(
          k,
          [
            [a, top, z],
            [b, top, z],
            [b, top, 0],
            [a, top, 0],
          ],
          '#d9d3c6'
        )
      }
      k.at(c, floor + 0.03, z, 0, () => {
        const h = head - floor - 0.03,
          leaf = n / bay.door!
        for (let j = 0; j < bay.door!; j++)
          k.at((j - (bay.door! - 1) / 2) * leaf, 0, 0, 0, () => {
            panel(k, 0, h / 2, 0.01, leaf, h, paint)
            panel(k, 0, h * 0.6, 0.016, leaf - 0.24, h * 0.66, 'glass:#4b5a63')
            for (const s of [-1, 1]) k.box((s * (leaf - 0.09)) / 2, h / 2, 0.03, 0.09, h, 0.05, paint)
            k.box(0, h * 0.13, 0.026, leaf - 0.3, h * 0.17, 0.03, shade)
            k.box(
              (bay.door === 2 && j === 0 ? 1 : -1) * (leaf / 2 - 0.12),
              1.05,
              0.075,
              0.03,
              0.3,
              0.04,
              'metal:#b9a673'
            )
          })
        if (top - head > 0.15) {
          panel(k, 0, h + (top - head) / 2, 0.012, n, top - head, 'glass:#52616a')
          k.box(0, h, 0.03, n, 0.07, 0.06, paint)
        }
      })
    } else {
      const sill = floor + (bay.sill ?? 0.5),
        h = top - sill,
        cols = bay.cols ?? Math.max(1, Math.round(n / 1.3))
      k.box(c, (foot + sill) / 2, -0.05, n, sill - foot, 0.12, shop.riser ?? shade)
      k.box(c, sill + 0.02, -0.03, n, 0.07, 0.18, paint)
      if (room) {
        k.box(c, sill - 0.02, -0.36, n - 0.04, 0.05, 0.5, '#9a8263')
        k.at(c, sill, 0, 0, () => display(k, n - 0.1, h, bay.stock ?? 'bare', seed + i))
        k.box(c, sill + h / 2, -0.06, n, h, 0.008, pane)
      } else panel(k, c, sill + h / 2, -0.05, n, h, 'glass:#4a565e')
      for (let j = 1; j < cols; j++) k.box(a + (j / cols) * n, sill + h / 2, -0.035, 0.05, h, 0.07, paint)
      if (transom) k.box(c, floor + transom, -0.034, n, 0.06, 0.08, paint)
    }
  })
  // Posts fill the gaps between the bays and at both ends.
  const edges = [l, ...bays.flatMap(({ at }) => at), r]
  for (let i = 0; i < edges.length; i += 2) {
    const [a, b] = [Math.max(l, edges[i] - 0.04), Math.min(r, edges[i + 1] + 0.04)]
    k.box((a + b) / 2, (foot + top) / 2, -0.02, b - a, top - foot, 0.13, paint)
  }
  for (const [side, on] of (shop.ends ?? [true, true]).entries()) {
    if (!on) continue
    const p = side ? r - 0.11 : l + 0.11
    k.box(p, (foot + top) / 2, 0.02, 0.22, top - foot, 0.18, paint)
    k.box(p, (floor + 0.55 + top - 0.2) / 2, 0.118, 0.11, top - floor - 0.75, 0.02, shade)
    k.box(p, foot + (floor + 0.4 - foot) / 2, 0.035, 0.25, floor + 0.4 - foot, 0.2, shade)
    if (!consoles) continue
    k.box(p, top + board / 2 + 0.02, 0.11, 0.24, board + 0.1, 0.3, paint)
    k.box(p, top + board * 0.45, 0.27, 0.11, board * 0.6, 0.03, shade)
    for (const s of [-1, 1])
      sheet(
        k,
        s < 0
          ? [
              [p - 0.14, top + board + 0.07, 0],
              [p - 0.14, top + board + 0.07, 0.29],
              [p, top + board + 0.24, 0.29],
              [p, top + board + 0.24, 0],
            ]
          : [
              [p + 0.14, top + board + 0.07, 0.29],
              [p + 0.14, top + board + 0.07, 0],
              [p, top + board + 0.24, 0],
              [p, top + board + 0.24, 0.29],
            ],
        paint
      )
    k.tri(
      [p - 0.14, top + board + 0.07, 0.28],
      [p + 0.14, top + board + 0.07, 0.28],
      [p, top + board + 0.24, 0.28],
      shade
    )
  }
  k.box(x, top + board / 2, 0.03, w, board, 0.18, shop.fascia ?? paint)
  k.box(x, top + 0.02, 0.05, w, 0.05, 0.2, shade)
  k.box(x, top + board + 0.04, 0.08, w + 0.02, 0.09, 0.32, paint)
  sheet(
    k,
    [
      [l, top + board + 0.09, 0.25],
      [r, top + board + 0.09, 0.25],
      [r, top + board + 0.17, 0],
      [l, top + board + 0.17, 0],
    ],
    'metal:#73787c'
  )
  if (shop.dentils)
    for (let i = 0, n = Math.round(w / 0.17); i < n; i++)
      panel(k, l + ((i + 0.5) * w) / n, top + board - 0.045, 0.135, 0.085, 0.08, shade)
}

/** Simple goods on the display board and one shelf behind it. */
function display(k: Kit, w: number, h: number, stock: Stock, seed: number) {
  const tint = (i: number) => wares[(seed * 3 + i * 5) % wares.length]
  if (stock === 'grocery') {
    const n = Math.min(9, Math.max(3, Math.round(w / 0.27)))
    for (const [j, y] of [0.03, 0.62, 1.2].slice(0, h > 2.3 ? 3 : 2).entries()) {
      if (j) k.box(0, y - 0.02, -0.52, w, 0.035, 0.3, '#8d7a60')
      for (let i = 0; i < n; i++) {
        const size = 0.2 + ((i * 7 + seed + j) % 4) * 0.06
        k.box(((i + 0.5) / n - 0.5) * w, y + size / 2, j ? -0.52 : -0.3, (w / n) * 0.82, size, 0.2, tint(i + j))
      }
    }
  } else if (stock === 'cafe') {
    for (const s of w > 1.6 ? [-1, 1] : [0]) {
      const x = (s * w) / 4
      k.rod(x, h, -0.7, x, h - 0.5, -0.7, 0.012, iron, 5)
      k.cyl(x, h - 0.56, -0.7, 0.05, 0.17, 0.16, tint(2), 10)
      k.box(x, 0.2, -0.75, 0.62, 0.04, 0.5, '#9a7146')
      k.rod(x, 0.2, -0.75, x, -0.45, -0.75, 0.03, iron, 6)
      k.cyl(x + 0.08, 0.27, -0.7, 0.05, 0.035, 0.1, '#e9e4d6', 8)
    }
  } else if (stock === 'goods') {
    const n = Math.max(2, Math.round(w / 0.5))
    for (let i = 0; i < n; i++) {
      const size = 0.3 + ((i * 5 + seed) % 3) * 0.17
      k.box(((i + 0.5) / n - 0.5) * w, size / 2, -0.36, 0.3, size, 0.18, tint(i))
    }
    k.box(0, h * 0.52, -1.1, w * 0.7, h * 0.4, 0.04, tint(n + 1))
  } else if (stock === 'salon') {
    for (const s of w > 1.7 ? [-1, 1] : [0]) {
      k.box((s * w) / 4, 0.05, -0.8, 0.5, 0.5, 0.1, '#33343a')
      k.box((s * w) / 4, -0.12, -0.6, 0.5, 0.12, 0.44, '#33343a')
      panel(k, (s * w) / 4, 0.95, -1.2, 0.6, 0.9, 'glass:#93a3a8')
    }
  } else if (stock === 'blind') {
    panel(k, 0, h * 0.62, -0.14, w, h * 0.76, '#ddd6c6')
    for (let i = 1; i < 5; i++) panel(k, 0, h * (0.24 + i * 0.15), -0.134, w, 0.02, '#c3bba9')
  }
}

/** Open canvas awning with a valance. */
export function awning(k: Kit, [l, r]: Vec2, y: number, out: number, drop: number, tint: string) {
  const z = 0.16,
    n: P3[] = [
      [l, y - drop, z + out],
      [r, y - drop, z + out],
      [r, y, z],
      [l, y, z],
    ]
  sheet(k, n, tint)
  sheet(k, [...n].reverse(), tint)
  k.box((l + r) / 2, y - drop - 0.1, z + out, r - l, 0.22, 0.015, tint)
  k.box((l + r) / 2, y + 0.02, z - 0.02, r - l, 0.1, 0.12, ivory)
  for (const x of [l + 0.05, r - 0.05]) k.rod(x, y - drop - 0.12, 0.13, x, y - drop, z + out, 0.014, iron, 5)
}

const roads = new Map(region.roads.map((f) => [f.id, f.points]))
/** The point d metres from the nearest part of a way, towards p. */
function beside(id: string, p: Vec2, d: number): Vec2 {
  let best: Vec2 = p,
    gap = Infinity
  const line = roads.get(id) ?? []
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      n = length(a, b)
    if (!n) return
    const t = Math.min(
      1,
      Math.max(0, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (n * n))
    )
    const q: Vec2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      m = length(p, q)
    if (m < gap) [gap, best] = [m, q]
  })
  return gap > d ? towards(best, p, d) : p
}
/** Private paving from a run of shop walls to just under the back of the footway. */
export function* forecourt(k: Kit, way: string, fronts: Vec2[], edge: number, finish = 'pavement:#cbc5b9') {
  for (let i = 1; i < fronts.length; i++) {
    const [a, b] = [fronts[i - 1], fronts[i]]
    const ring = [a, b, beside(way, b, edge - 0.15), beside(way, a, edge - 0.15)]
    pave(
      k,
      ring.filter((p, j) => length(p, ring[(j + 1) % 4]) > 0.02),
      -0.034,
      finish
    )
    yield
  }
}
