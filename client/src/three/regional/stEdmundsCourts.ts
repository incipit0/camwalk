import * as T from 'three'
import { paintedSheet, type Kit } from '../kit'
import type { P3 } from './stEdmundsShell'

// Shared vocabulary of the three red brick courts at St Edmund's College:
// Richard Laws (2001), Brian Heap (2006) and Luzio (2007). Every wall is
// painted in its own frame with +X to the viewer's right and +Z outdoors.
// Heights are metres above the entrance floor. The ridges, eaves and plan
// come from the survey. Storeys and joinery are scaled from the photographs
// listed in the building records.
export const court = {
  brick: 'brick:#f3c8b6',
  soldier: 'brick:#d6ab9b',
  stone: 'portland:#f2ead8',
  sill: 'portland:#bdb6a8',
  white: 'matte:#eeece5',
  slate: 'slate:#a9abb8',
  ridge: 'matte:#b9684c',
  lead: 'matte:#7f858b',
  black: 'matte:#24262a',
  glass: 'glass:#46545e',
  oak: 'matte:#8d6240',
  paving: 'stone:#d6c8ae',
}
// Boards in the rain go grey and black. Those under the eaves stay brown.
const timber = {
  weathered: ['matte:#5e5349', 'matte:#6f6457', 'matte:#4b423a', 'matte:#655a4d'],
  sheltered: ['matte:#7c5535', 'matte:#876443', 'matte:#694831', 'matte:#75593e'],
  warm: ['matte:#a0663a', 'matte:#895230', 'matte:#b07545', 'matte:#966038'],
}
export type Boards = keyof typeof timber

/** Finished floor to floor. */
export const storey = 2.73
/** Top of the stone sill course on each storey. */
export const sill = (level: number) => 0.52 + storey * level
/** Height of the window zone between that course and the buff lintel band. */
export const light = 1.5
const band = 0.31
/** Bays stand this far in front of the walls between them, then the top storey. */
export const link = 0.9
export const depth = 2.05
const overhang = 0.55

export type Side = 'E' | 'W' | 'N' | 'S'
const yaws = { E: Math.PI / 2, W: -Math.PI / 2, N: Math.PI, S: 0 }
/** Enter a wall from the building axes, u east and v south. */
export const facing = (k: Kit, side: Side, u: number, v: number, paint: () => void) =>
  k.at(u, 0, v, yaws[side], paint)

/** Convex sheet turned towards `out`, with metric UVs along `along`. */
export function sheet(k: Kit, ring: P3[], out: P3, along: P3, finish: string) {
  const minus = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const cross = (a: P3, b: P3): P3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
  const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  // A verge that meets the eaves repeats a corner. The normal needs three.
  ring = ring.filter((p, i) => Math.hypot(...minus(p, ring[(i || ring.length) - 1])) > 1e-4)
  if (ring.length < 3) return
  let n = cross(minus(ring[2], ring[1]), minus(ring[0], ring[1]))
  if (dot(n, out) < 0) {
    ring = ring.slice().reverse()
    n = [-n[0], -n[1], -n[2]]
  }
  const size = Math.hypot(...n)
  const up = cross([n[0] / size, n[1] / size, n[2] / size], along)
  const uv = ring.map((p): [number, number] => [dot(p, along), dot(p, up)])
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], finish, [uv[0], uv[i - 1], uv[i]])
}

/**
 * Vertical timber boarding, centred on x with its face at z. Boards under a
 * raking soffit follow `top`. The rain has darkened their lower ends.
 */
export function boards(
  k: Kit,
  x: number,
  y0: number,
  y1: number,
  w: number,
  z: number,
  kind: Boards,
  top?: (x: number) => number
) {
  const n = Math.max(2, Math.round(w / 0.112))
  const pitch = w / n,
    gap = 0.006
  const head = (u: number) => (top ? top(Math.abs(u)) : y1)
  const length = (
    a: number,
    b: number,
    from: [number, number],
    to: [number, number],
    z: number,
    tint: string
  ) =>
    sheet(
      k,
      [
        [a, from[0], z],
        [b, from[1], z],
        [b, to[1], z],
        [a, to[0], z],
      ],
      [0, 0, 1],
      [1, 0, 0],
      tint
    )
  const back = 'matte:#2f2923'
  if (!top) k.box(x, (y0 + y1) / 2, z - 0.034, w, y1 - y0, 0.052, back)
  else
    for (const s of [-1, 1])
      length(x, x + (s * w) / 2, [y0, y0], [head(x), head(x + (s * w) / 2)], z - 0.008, back)
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + pitch * i + gap,
      b = a + pitch - gap * 2
    const shade = (i * 5 + (i >> 2) * 3 + Math.round((y0 + 4) * 3)) % 4
    const damp = top ? y0 + (y1 - y0) * (0.5 + ((i * 5) % 7) * 0.05) : y0
    if (top) length(a, b, [y0, y0], [damp, damp], z, timber.weathered[shade])
    length(a, b, [damp, damp], [head(a), head(b)], z, timber[kind][shade])
  }
}

/**
 * The standard room window: nine lights with a large opening casement in
 * the middle. Glass is drawn behind it. The plain version leaves out the
 * casement for upper and rear storeys.
 */
export function roomWindow(k: Kit, x: number, y: number, w: number, h: number, z: number, plain = false) {
  const { white } = court
  const a = w * 0.3,
    low = y + h * 0.23,
    high = y + h * 0.8
  k.box(x, y + 0.035, z, w, 0.07, 0.09, white)
  k.box(x, y + h - 0.035, z, w, 0.07, 0.09, white)
  for (const s of [-1, 1]) {
    k.box(x + s * a, y + h / 2, z, 0.055, h, 0.075, white)
    k.box(x + s * (w / 2 - 0.03), y + h / 2, z, 0.06, h, 0.09, white)
  }
  k.box(x, low, z, w, 0.055, 0.075, white)
  k.box(x, high, z, w, 0.055, 0.075, white)
  if (plain) return
  for (const s of [-1, 1]) {
    k.box(x + s * (a - 0.055), (low + high) / 2, z + 0.03, 0.055, high - low, 0.07, white)
    k.box(x, (low + high) / 2 + s * ((high - low) / 2 - 0.055), z + 0.03, a * 2, 0.055, 0.07, white)
  }
}

/** Pale curtains drawn back behind one side of a window. */
export function curtain(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  finish = 'matte:#bdb5a6'
) {
  sheet(
    k,
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    [0, 0, 1],
    [1, 0, 0],
    finish
  )
}
// A lamp behind a drawn blind: dull by day and bright at night.
const lamplit = 'light:#4e3f2d'

/** Frame of a light on the side of a bay. The wall behind the bay is towards `s`. */
function sideLight(k: Kit, s: number, w: number, y: number, h: number) {
  const { white } = court
  if (w > 1.2) return roomWindow(k, 0, y, w, h, -0.06, true)
  for (const v of [0.035, h - 0.035]) k.box(0, y + v, -0.06, w, 0.07, 0.09, white)
  k.box(s * (w / 2 - 0.05), y + h / 2, -0.05, 0.1, h, 0.1, white)
  k.box(-s * (w / 2 - 0.03), y + h / 2, -0.05, 0.06, h, 0.1, white)
}

/** Narrow white bathroom casement set in brick. */
export function slot(k: Kit, x: number, y: number, z: number, w = 0.46, h = 1.08) {
  k.box(x, y + h / 2, z + 0.012, w, h, 0.07, court.white)
  k.box(x, y + h / 2 + 0.01, z + 0.03, w - 0.17, h - 0.19, 0.05, court.glass)
}

/** Weathered stone course on a row of soldier bricks. y is its top. */
export function course(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  k.box(x, y - 0.065, z, w + 0.2, 0.13, d + 0.2, court.sill)
  k.box(x, y - 0.19, z, w + 0.09, 0.12, d + 0.09, court.soldier)
}

/** Black rainwater pipe, with a hopper against a stone block where a roof drains through the wall. */
export function pipe(k: Kit, x: number, y0: number, y1: number, z: number, hopper = true) {
  const { black, stone } = court
  k.rod(x, y0, z + 0.075, x, y1, z + 0.075, 0.045, black, 6)
  if (!hopper) return
  k.cyl(x, y1 + 0.02, z + 0.12, 0.17, 0.08, 0.3, black, 4, 0, Math.PI / 4)
  k.box(x, y1 + 0.23, z + 0.09, 0.17, 0.22, 0.14, black)
  k.box(x, y1 + 0.16, z, 0.42, 0.46, 0.06, stone)
}

/**
 * Exposed white rafter feet under a black gutter. The wall is at z = 0. The
 * gutter can run past the last foot to meet the next side at a hip.
 */
export function eaves(
  k: Kit,
  w: number,
  plate: number,
  slope: number,
  out = overhang,
  [left, right]: [number, number] = [0, 0]
) {
  const a = Math.atan(slope)
  const run = w - left - right
  const n = Math.max(1, Math.round(run / 0.46))
  for (let i = 0; i < n; i++)
    k.box(
      left - w / 2 + ((i + 0.5) / n) * run,
      plate - slope * out * 0.5 - 0.17,
      out * 0.5 - 0.02,
      0.07,
      0.15,
      out,
      court.white,
      a
    )
  k.box(0, plate - slope * out - 0.01, out + 0.02, w, 0.1, 0.11, court.black)
}

/** Crested terracotta ridge between two points on one building axis. */
export function crest(k: Kit, a: P3, b: P3) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2]
  const span = Math.hypot(x, z)
  const alongX = Math.abs(x) > Math.abs(z)
  const c: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  if (Math.abs(y) > 0.01) return
  k.box(c[0], c[1] + 0.02, c[2], alongX ? span : 0.26, 0.09, alongX ? 0.26 : span, court.ridge)
  k.box(c[0], c[1] + 0.1, c[2], alongX ? span : 0.05, 0.1, alongX ? 0.05 : span, court.ridge)
  const n = Math.round(span / 0.42)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    const p = [a[0] + x * t, a[1] + 0.15, a[2] + z * t]
    k.box(
      p[0],
      p[1],
      p[2],
      alongX ? 0.16 : 0.045,
      0.16,
      alongX ? 0.045 : 0.16,
      court.ridge,
      alongX ? 0 : Math.PI / 4,
      0,
      alongX ? Math.PI / 4 : 0
    )
  }
}

/** Main slope behind a gable: eaves height at the wall `back` metres behind it. */
export type Behind = { plate: number; slope: number; back: number }
export type Gable = {
  half: number
  plate: number
  slope: number
  verge: number
  out?: number
  behind?: Behind
  end?: number
}

/** Two slopes, white soffits, bargeboards and a crested ridge. The front is at z = 0. */
export function gableRoof(k: Kit, { half, plate, slope, verge, out = 0.45, behind, end = 0 }: Gable) {
  const ridge = plate + slope * half
  const edge = plate - slope * out
  // Follow each valley up the main slope.
  const meet = (y: number) => (behind ? -behind.back - (y - behind.plate) / behind.slope : end)
  const { white, slate } = court
  const a = Math.atan(slope)
  const reach = half + out
  const long = reach / Math.cos(a)
  for (const s of [-1, 1]) {
    sheet(
      k,
      [
        [s * reach, edge, verge],
        [s * reach, edge, meet(edge)],
        [0, ridge, meet(ridge)],
        [0, ridge, verge],
      ],
      [0, 1, 0],
      [0, 0, 1],
      slate
    )
    // White boarded soffit over the verge and the exposed side eaves.
    const drop = 0.13
    sheet(
      k,
      [
        [s * reach, edge - drop, verge],
        [0, ridge - drop, verge],
        [0, ridge - drop, -0.2],
        [s * reach, edge - drop, -0.2],
      ],
      [0, -1, 0],
      [1, 0, 0],
      white
    )
    sheet(
      k,
      [
        [s * reach, edge - drop, -0.2],
        [s * (half - 0.1), plate + slope * 0.1 - drop, -0.2],
        [s * (half - 0.1), plate + slope * 0.1 - drop, meet(edge)],
        [s * reach, edge - drop, meet(edge)],
      ],
      [0, -1, 0],
      [1, 0, 0],
      white
    )
    const x = (s * reach) / 2,
      y = (edge + ridge) / 2
    k.box(x, y - 0.17, verge, long + 0.04, 0.26, 0.05, white, 0, 0, -s * a)
    k.box(x, y - 0.03, verge + 0.02, long + 0.08, 0.05, 0.12, court.black, 0, 0, -s * a)
    // Purlin ends carry the boards at the wall plates.
    k.box(s * (half - 0.02), plate - 0.27, verge / 2 - 0.02, 0.17, 0.26, verge, white)
  }
  k.box(0, ridge - 0.42, verge / 2, 0.13, 0.26, verge, white)
  crest(k, [0, ridge, verge + 0.05], [0, ridge, meet(ridge) + 0.1])
}

/** A glazed gable: mullions rising to the slopes, over an optional transom. */
export function gableGlass(
  k: Kit,
  half: number,
  plate: number,
  slope: number,
  mullions: number[],
  z = 0,
  y0 = plate - 0.2,
  { board, transom }: { board: number; transom?: number } = { board: 0.24, transom: plate - 0.19 }
) {
  const peak = plate + slope * half - 0.2
  sheet(
    k,
    [
      [-half, y0, z - 0.12],
      [half, y0, z - 0.12],
      [half, plate - 0.2, z - 0.12],
      [0, peak, z - 0.12],
      [-half, plate - 0.2, z - 0.12],
    ],
    [0, 0, 1],
    [1, 0, 0],
    court.glass
  )
  const a = Math.atan(slope)
  const long = half / Math.cos(a)
  for (const s of [-1, 1])
    k.box(
      (s * half) / 2,
      plate - 0.27 + (slope * half) / 2 + (0.12 - board / 2) / Math.cos(a),
      z - 0.05,
      long,
      board,
      0.12,
      court.white,
      0,
      0,
      -s * a
    )
  if (transom !== undefined) k.box(0, transom, z - 0.05, half * 2, 0.11, 0.12, court.white)
  for (const x of mullions) {
    const head = plate - 0.25 + slope * (half - Math.abs(x))
    k.box(x, (y0 + head) / 2, z - 0.05, 0.09, head - y0, 0.11, court.white)
  }
}

export type BayPlan = {
  half: number
  /** Foot of the brickwork, below the lowest ground. */
  low: number
  plate: number
  ridge: number
  behind: Behind
  panel: 'brick' | 'boards'
  /** How far each side of the bay stands clear, viewed from outside: left, right. */
  clear: [number, number]
  /** Sides where the ground storey runs on in the plane of the next wall. */
  flush?: [boolean, boolean]
  /** Sides closed with boarding instead of glass below the top storey. */
  clad?: [boolean, boolean]
  plain?: boolean
  seed?: number
}

/** Two rooms wide and four storeys high, with white windows wrapped round both corners. */
export function gableBay(k: Kit, b: BayPlan) {
  const { half, plate, plain, seed = 0 } = b
  const { brick, stone, white, glass } = court
  const post = 0.32,
    pier = 1.56,
    w = half - post - pier / 2
  const slope = (b.ridge - plate) / half
  const d = depth + 0.1,
    z = -d / 2
  const wide = half * 2
  k.box(0, (b.low + sill(0) - 0.25) / 2, z, wide, sill(0) - 0.25 - b.low, d, brick)
  const lit = (level: number, s: number) => (seed * 7 + level * 5 + (s > 0 ? 3 : 0)) % 11 < 2
  const window = (level: number, h: number, corner = h) => {
    const y = sill(level)
    for (const s of [-1, 1]) {
      const i = s < 0 ? 0 : 1
      const x = s * (pier / 2 + w / 2)
      roomWindow(k, x, y, w, h, -0.07, plain || level === 2)
      if (lit(level, s)) curtain(k, x, y, w, h, -0.108, lamplit)
      if ((seed + level * 2 + s) % 3 === 0) curtain(k, x + s * w * 0.3, y, w * 0.3, h, -0.098)
      const flush = level === 0 && b.flush?.[i]
      k.box(s * (half - post / 2), y + corner / 2, -post / 2, post, corner, post, flush ? brick : white)
      if (flush) continue
      const side = (level === 3 ? depth : b.clear[i]) - post
      k.at(s * half, 0, -post - side / 2, (s * Math.PI) / 2, () => {
        if (level < 3 && b.clad?.[i]) boards(k, 0, y, y + h, side, -0.02, 'sheltered')
        else sideLight(k, s, side, y, corner)
      })
    }
  }
  for (let level = 0; level < 4; level++) {
    const y = sill(level)
    course(k, 0, y, z, wide, d)
    if (level === 3) break
    k.box(0, y + light / 2, z - 0.06, wide - 0.24, light, d - 0.12, glass)
    k.box(0, y + light / 2, -0.12, pier, light, 0.24, brick)
    window(level, light)
    k.box(0, y + light + band / 2, z, wide + 0.03, band, d + 0.03, stone)
    const foot = y + light + band,
      head = sill(level + 1) - 0.25
    k.box(0, (foot + head) / 2, z, wide, head - foot, d, brick)
  }
  // The fourth storey stands inside the gable. Its windows rise past the
  // eaves until they meet the slopes, with a triangle of glass over each.
  const y = sill(3),
    corner = plate - 0.14 - y,
    h = Math.min(light, plate + slope * post - 0.16 - y)
  k.box(0, y + corner / 2, z - 0.06, wide - 0.24, corner, d - 0.12, glass)
  window(3, h, corner)
  for (const s of [-1, 1])
    k.box(
      s * (half - post * 0.75),
      y + corner + (slope * post) / 4,
      -0.1,
      post / 2,
      (slope * post) / 2,
      0.2,
      white
    )
  gableGlass(k, half - 0.02, plate, slope, [], -0.06, undefined, { board: 0.12 })
  const soffit = (x: number) => b.ridge - slope * x - 0.16
  const middle = 1.42
  for (const s of [-1, 1])
    if (lit(3, s))
      sheet(
        k,
        [
          [(s * middle) / 2, y + h, -0.17],
          [s * (half - post), y + h, -0.17],
          [(s * middle) / 2, soffit(middle / 2), -0.17],
        ],
        [0, 0, 1],
        [1, 0, 0],
        lamplit
      )
  if (b.panel === 'boards') boards(k, 0, y, soffit(middle / 2), middle, 0.012, 'sheltered', soffit)
  else {
    const shoulder = soffit(middle / 2)
    k.box(0, (y + shoulder) / 2, -0.1, middle, shoulder - y, 0.2, brick)
    sheet(
      k,
      [
        [-middle / 2, shoulder, 0],
        [middle / 2, shoulder, 0],
        [0, soffit(0), 0],
      ],
      [0, 0, 1],
      [1, 0, 0],
      brick
    )
  }
  for (const s of [-1, 1])
    k.box(
      s * (middle / 2 + 0.04),
      (y + soffit(middle / 2)) / 2,
      -0.03,
      0.08,
      soffit(middle / 2) - y,
      0.1,
      white
    )
  gableRoof(k, { half, plate, slope, verge: 0.62, behind: b.behind })
  // Rafter feet show where the side eaves stand clear of the main roof.
  for (const s of [-1, 1]) k.at(s * half, 0, -0.85, (s * Math.PI) / 2, () => eaves(k, 1.6, plate, slope, 0.45))
}

export type LinkPlan = {
  half: number
  low: number
  plate: number
  /** Whether the ground storey comes forward to join the bays. */
  flush: boolean
  /** Slot window offsets and one pipe offset. */
  slots: number[]
  drain?: number
  /** Whether the upper pipe starts at a hopper. */
  hopper?: boolean
  top: Boards | 'brick'
  /** Extra setback of the lower wall when it ends in a stair recess. */
  back?: number
}

/** The recessed wall between two bays, with bathrooms behind narrow casements. */
export function linkWall(k: Kit, l: LinkPlan) {
  const wide = l.half * 2
  const { brick, stone } = court
  const back = l.back ?? link
  const top = sill(3)
  const d = depth - back + 0.1,
    z = -back - d / 2
  k.box(0, (l.low + top - 0.2) / 2, z, wide, top - 0.2 - l.low, d, brick)
  k.box(0, top - 0.14, z + 0.03, wide, 0.12, d + 0.06, court.sill)
  for (let level = 0; level < 3; level++)
    for (const x of l.slots) slot(k, x, sill(level) + 0.08, level === 0 && l.flush ? 0 : -back)
  if (l.flush) {
    k.box(0, (l.low + sill(1) - 0.25) / 2, -back / 2, wide, sill(1) - 0.25 - l.low, back, brick)
    k.box(0, sill(0) + light + band / 2, -back / 2, wide, band, back + 0.03, stone)
    course(k, 0, sill(0), -back / 2, wide - 0.2, back)
    course(k, 0, sill(1), -back / 2, wide - 0.2, back)
  }
  if (l.drain !== undefined) {
    pipe(k, l.drain, l.flush ? sill(1) : l.low + 0.2, top - 0.95, -back, l.hopper)
    // The block behind the lower hopper stands on the foot of the stone band.
    if (l.flush) pipe(k, l.drain, l.low + 0.2, sill(0) + light + 0.07, 0)
  }
  // Set-back top storey under the main eaves.
  if (l.top !== 'brick') boards(k, 0, top - 0.08, l.plate - 0.3, wide, -depth + 0.06, l.top)
  for (const x of l.slots) slot(k, x, top + 0.02, -depth + 0.06, 0.6, 0.98)
}

/** Two long slopes on walls u0–u1, v0–v1, hipped at both ends. */
export function longRoof(
  k: Kit,
  [u0, u1, v0, v1]: [number, number, number, number],
  plate: number,
  slope: number
) {
  const half = (u1 - u0) / 2,
    c = (u0 + u1) / 2,
    ridge = plate + half * slope,
    edge = plate - overhang * slope,
    run = half + overhang,
    mitre = overhang + 0.05
  const a = v0 - overhang,
    b = v1 + overhang
  const p = a + run,
    q = b - run
  for (const s of [-1, 1]) {
    const e = c + s * run
    sheet(
      k,
      [
        [e, edge, a],
        [e, edge, b],
        [c, ridge, q],
        [c, ridge, p],
      ],
      [0, 1, 0],
      [0, 0, 1],
      court.slate
    )
    const w = c + s * (half - 0.05)
    sheet(
      k,
      [
        [e, edge - 0.09, a],
        [e, edge - 0.09, b],
        [w, plate - 0.09, b - mitre],
        [w, plate - 0.09, a + mitre],
      ],
      [0, -1, 0],
      [0, 0, 1],
      court.white
    )
  }
  for (const [z, tip, s] of [
    [a, p, 1],
    [b, q, -1],
  ]) {
    sheet(
      k,
      [
        [c - run, edge, z],
        [c + run, edge, z],
        [c, ridge, tip],
      ],
      [0, 1, 0],
      [1, 0, 0],
      court.slate
    )
    const w = z + s * mitre
    sheet(
      k,
      [
        [c - run, edge - 0.09, z],
        [c + run, edge - 0.09, z],
        [c + run - mitre, plate - 0.09, w],
        [c - run + mitre, plate - 0.09, w],
      ],
      [0, -1, 0],
      [1, 0, 0],
      court.white
    )
  }
  crest(k, [c, ridge, p], [c, ridge, q])
  return { ridge, edge, c }
}

/** Brick ventilation stack astride the ridge, with black louvres under a lead cap. */
export function stack(k: Kit, u: number, ridge: number, v: number, half = 0.98) {
  const { brick, black, lead } = court
  const top = ridge + 0.72
  k.box(u, top - 1.4, v, half * 2, 2.8, half * 2, brick)
  k.box(u, top + 0.035, v, half * 2 + 0.12, 0.07, half * 2 + 0.12, lead)
  k.box(u, top + 0.33, v, half * 2 - 0.3, 0.56, half * 2 - 0.3, 'metal:#15171a')
  for (let i = 0; i < 4; i++)
    k.box(u, top + 0.16 + i * 0.125, v, half * 2 - 0.16, 0.035, half * 2 - 0.16, black, 0)
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      k.box(u + x * (half - 0.09), top + 0.33, v + z * (half - 0.09), 0.09, 0.56, 0.09, black)
  k.box(u, top + 0.65, v, half * 2 + 0.72, 0.09, half * 2 + 0.72, lead)
  k.cyl(u, top + 0.79, v, half * 0.5, half * 1.75, 0.2, lead, 4, 0, Math.PI / 4)
  k.cyl(u, top + 1.02, v, 0.15, 0.15, 0.32, lead, 10)
  k.cyl(u, top + 1.2, v, 0.12, 0.27, 0.08, lead, 10)
}

/**
 * White screen over the stair, three lights wide and three rows to a storey.
 * Each floor shows as a deeper band. Doors can open on to the half landing.
 */
export function stairGlass(k: Kit, w: number, y0: number, y1: number, door?: number) {
  const { white, glass, black } = court
  const mullion = w * 0.235,
    row = storey / 3,
    middle = (y0 + y1) / 2,
    head = sill(1) + 0.2
  const side = w / 2 - 0.12 - mullion - 0.17,
    edge = mullion + 0.17 + side / 2
  k.box(0, middle, 0.02, w, y1 - y0, 0.1, glass)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.06), middle, 0.11, 0.12, y1 - y0, 0.16, white)
    k.box(s * mullion, middle, 0.11, 0.34, y1 - y0, 0.18, white)
  }
  for (let i = Math.ceil((y0 + 0.3 - head) / row); head + i * row < y1 - 0.3; i++) {
    const y = head + i * row
    if (door !== undefined && i < 0) for (const s of [-1, 1]) k.box(s * edge, y, 0.08, side, 0.07, 0.09, white)
    else k.box(0, y, 0.08, w, 0.07, 0.09, white)
    if (i % 3) continue
    k.box(0, y + 0.16, 0.075, w - 0.1, 0.25, 0.02, 'matte:#a59c8c')
    // The landing wall is lit all night.
    curtain(k, (door === undefined ? 1 : -1) * edge, y - row, side, row, 0.078, lamplit)
    if (i === 3) curtain(k, 0, y - row, mullion * 2 - 0.34, row, 0.078, lamplit)
  }
  if (door === undefined) return
  const h = head - door,
    leaf = mullion - 0.17
  for (const s of [-1, 1]) {
    k.box(s * (leaf - 0.05), door + h / 2, 0.1, 0.1, h, 0.1, white)
    k.box(s * 0.055, door + h / 2, 0.1, 0.1, h, 0.1, white)
    k.box((s * leaf) / 2, door + 0.14, 0.1, leaf, 0.28, 0.08, white)
    k.box(s * 0.13, door + 1.05, 0.17, 0.03, 0.4, 0.04, black)
  }
  k.box(0, head - 0.04, 0.1, leaf * 2, 0.14, 0.1, white)
}

/** White painted metal railing along x. A wide pitch leaves only the stout posts. */
export function railing(k: Kit, w: number, y: number, z: number, h = 0.95, pitch = 0.13) {
  const { white } = court
  k.box(0, y + h, z, w, 0.05, 0.05, white)
  k.box(0, y + 0.08, z, w, 0.035, 0.035, white)
  const n = Math.round(w / pitch)
  for (let i = 0; i <= n; i++) {
    const d = i % 8 && pitch < 0.5 ? 0.018 : 0.04
    k.box((i / n - 0.5) * w, y + h / 2, z, d, h, d, white)
  }
}

/** Pair of white glazed doors between glazed side lights. */
export function doors(k: Kit, w: number, h: number, y = 0, frame = court.white, leaf = 0.94) {
  k.box(0, y + h / 2, -0.03, w, h, 0.05, 'glass:#303a41')
  k.box(0, y + h - 0.06, 0.03, w, 0.12, 0.12, frame)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.05), y + h / 2, 0.03, 0.1, h, 0.12, frame)
    k.box(s * (leaf + 0.05), y + h / 2, 0.03, 0.1, h, 0.12, frame)
    for (const x of [0.075, leaf - 0.065]) k.box(s * x, y + h / 2 - 0.05, 0.04, 0.13, h - 0.12, 0.07, frame)
    k.box(s * (leaf / 2), y + 0.17, 0.04, leaf - 0.02, 0.32, 0.07, frame)
    k.box(s * (leaf / 2), y + h - 0.2, 0.04, leaf - 0.02, 0.16, 0.07, frame)
    k.rod(s * 0.17, y + 0.85, 0.13, s * 0.17, y + 1.25, 0.13, 0.014, 'metal:#c3c6c8', 5)
  }
}

/** Boarded underside of a recessed entrance. */
export function soffit(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  k.box(x, y - 0.02, z, w, 0.04, d, 'matte:#80502f')
  const n = Math.round(d / 0.16)
  for (let i = 1; i < n; i++) k.box(x, y - 0.041, z - d / 2 + (i * d) / n, w, 0.012, 0.018, 'matte:#45301f')
}

/** One-mesh stone name plaque with centred lines of serif capitals. */
export function plaque(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  lines: string[],
  size: number
) {
  k.box(x, y, z + 0.015, w, h, 0.03, 'stone:#efe9dc')
  const px = 320
  const { map, onBeforeRender } = paintedSheet(Math.round(w * px), Math.round(h * px), (ctx) => {
    ctx.fillStyle = '#e6e0d2'
    ctx.fillRect(0, 0, w * px, h * px)
    ctx.fillStyle = '#2c2a27'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `500 ${size * px}px Georgia,serif`
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        (w * px) / 2,
        h * px * 0.5 + (i - (lines.length - 1) / 2) * size * 1.3 * px,
        w * px * 0.88
      )
    )
  })
  const material = new T.MeshStandardMaterial({ map, roughness: 0.7 })
  material.onBeforeRender = onBeforeRender
  const mesh = new T.Mesh(new T.PlaneGeometry(w - 0.02, h - 0.02), material)
  mesh.position.set(x, y, z + 0.034)
  k.mountSign(mesh)
}

/** Semicircular glazed bow: broad white verticals, tall lights, timber spandrels and a flat lead cap. */
export function bow(k: Kit, r: number, y0: number, y1: number) {
  const { white, glass, lead } = court
  const n = 8,
    step = Math.PI / n,
    face = 2 * r * Math.tan(step / 2),
    upright = 0.26
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + i * step
    k.at(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => k.box(0, (y0 + y1) / 2, 0, upright, y1 - y0, 0.2, white))
    if (i === n) break
    const m = a + step / 2
    k.at(Math.sin(m) * r, 0, Math.cos(m) * r, m, () => {
      k.box(0, (y0 + y1) / 2, -0.12, face, y1 - y0, 0.06, glass)
      for (let level = 0; level < 4; level++) {
        const foot = Math.max(y0, sill(level) - 0.05),
          head = Math.min(y1, sill(level) + light + 0.12)
        if (head <= y0) continue
        for (const y of [foot + 0.035, head - 0.035]) k.box(0, y, -0.06, face, 0.07, 0.11, white)
        if (level === 2 && i > 2 && i < 6) curtain(k, 0, foot, face, head - foot, -0.082, lamplit)
        const next = sill(level + 1) - 0.05
        if (level < 3) boards(k, 0, head, next, face - upright + 0.06, -0.015, 'weathered')
      }
    })
  }
  k.cyl(0, y1 + 0.02, 0, r + 0.12, r + 0.12, 0.1, white, 32)
  k.cyl(0, y1 + 0.22, 0, r + 0.42, r + 0.42, 0.3, lead, 32)
}

/** Dark timber louvres filling a gable above the bow. */
export function louvredGable(k: Kit, half: number, plate: number, slope: number) {
  sheet(
    k,
    [
      [-half, plate - 0.15, -0.06],
      [half, plate - 0.15, -0.06],
      [0, plate + slope * half - 0.15, -0.06],
    ],
    [0, 0, 1],
    [1, 0, 0],
    'matte:#3b2f27'
  )
  const rise = slope * half - 0.35
  const n = Math.floor(rise / 0.2)
  for (let i = 0; i < n; i++) {
    const y = plate + i * 0.2
    k.box(0, y, -0.01, 2 * (half - (y - plate + 0.25) / slope), 0.11, 0.05, timber.warm[i % 4], -0.5)
  }
}

export type CentreBay = {
  half: number
  /** How far the bay front stands beyond the gabled bays. */
  out: number
  plate: number
  middle: Boards | 'glass'
}

/** One wide pane between two narrow lights, with curtains drawn back inside. */
function pictureWindow(k: Kit, y: number, w: number, z: number, lamp: boolean) {
  const { white } = court
  for (const v of [0.035, light - 0.035]) k.box(0, y + v, z - 0.07, w, 0.07, 0.09, white)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.03), y + light / 2, z - 0.07, 0.06, light, 0.09, white)
    k.box(s * 1.25, y + light / 2, z - 0.06, 0.2, light, 0.12, white)
    curtain(k, s * 0.93, y, 0.44, light, z - 0.098)
  }
  if (lamp) curtain(k, 0, y, 2.4, light, z - 0.108, lamplit)
}

/** Two storeys of common rooms carried over the recessed entrance, with a roof terrace. */
export function centreBay(k: Kit, { half, out, plate, middle }: CentreBay) {
  const { brick, stone, white, glass, lead } = court
  const wide = half * 2,
    d = out + depth + 0.1,
    z = out - d / 2
  const post = 0.32,
    w = 1.6,
    gap = wide - 2 * (post + w)
  const foot = sill(0) + light,
    top = sill(3)
  k.box(0, foot + band / 2, z, wide + 0.03, band, d + 0.03, stone)
  soffit(k, 0, foot, z, wide, d)
  for (let level = 0; level < 3; level++) {
    const y = sill(level)
    const from = y + light + band,
      to = level < 2 ? sill(level + 1) - 0.25 : top - 0.13
    k.box(0, (from + to) / 2, z, wide, to - from, d, brick)
    if (level === 0) continue
    course(k, 0, y, z, wide, d)
    k.box(0, y + light / 2, z - 0.06, wide - 0.24, light, d - 0.12, glass)
    k.box(0, y + light + band / 2, z, wide + 0.03, band, d + 0.03, stone)
    for (const s of [-1, 1]) {
      k.box(s * (half - post / 2), y + light / 2, out - post / 2, post, light, post, white)
      const side = out + link - post
      k.at(s * half, 0, out - post - side / 2, (s * Math.PI) / 2, () => sideLight(k, s, side, y, light))
    }
    if (middle === 'glass') pictureWindow(k, y, wide - post * 2, out, level === 1)
    else {
      for (const s of [-1, 1]) roomWindow(k, s * (half - post - w / 2), y, w, light, out - 0.07)
      if (level === 2) curtain(k, half - post - w / 2, y, w, light, out - 0.108, lamplit)
      boards(k, 0, y, y + light, gap, out, middle)
    }
  }
  // Coping, lead flat, railing and the glazed doors behind it.
  k.box(0, top - 0.06, z + 0.02, wide + 0.14, 0.14, d + 0.12, court.sill)
  k.box(0, top + 0.02, z, wide - 0.5, 0.04, d - 0.3, lead)
  // Richard Laws has a low open rail. Brian Heap has close balusters.
  const back = out - 0.4,
    run = back + depth - 0.1
  const [rail, inset, pitch] = middle === 'glass' ? [0.45, 0.35, 1.1] : [0.55, 0.54, 0.13]
  railing(k, (half - inset) * 2, top, back, rail, pitch)
  for (const s of [-1, 1])
    k.at(s * (half - inset), 0, back - run / 2, Math.PI / 2, () =>
      railing(k, run, top, 0, rail, Math.max(pitch, 0.2))
    )
  if (middle !== 'glass') boards(k, 0, top, plate - 0.3, wide, -depth + 0.06, 'sheltered')
  k.box(0, (top + plate - 0.3) / 2, -depth + 0.07, 3.5, plate - 0.3 - top, 0.1, glass)
  for (let i = 0; i <= 4; i++)
    k.box((i - 2) * 0.85, (top + plate - 0.3) / 2, -depth + 0.1, 0.1, plate - 0.3 - top, 0.12, white)
  k.box(0, plate - 0.36, -depth + 0.1, 3.5, 0.12, 0.12, white)
}

/** White window set in plain brick, over a stone sill. */
export function brickWindow(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y + h / 2, 0.005, w, h, 0.05, court.glass)
  roomWindow(k, x, y, w, h, 0.03, true)
  k.box(x, y - 0.05, 0.03, w + 0.16, 0.1, 0.16, court.sill)
}

/** Row of tall lights between a stone course and the rafter feet. */
export function clerestory(k: Kit, w: number, y0: number, y1: number, pitch = 1.03) {
  const { white } = court
  const n = Math.max(1, Math.round(w / pitch))
  k.box(0, y0 + 0.045, -0.05, w, 0.09, 0.14, white)
  k.box(0, y1 - 0.06, -0.05, w, 0.12, 0.14, white)
  for (let i = 0; i <= n; i++) {
    const corner = i === 0 || i === n
    const x = (i / n - 0.5) * w
    k.box(
      corner ? x - Math.sign(x) * 0.12 : x,
      (y0 + y1) / 2,
      -0.05,
      corner ? 0.24 : 0.11,
      y1 - y0,
      0.14,
      white
    )
  }
}
