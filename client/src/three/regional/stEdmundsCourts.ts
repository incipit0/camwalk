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
const weathered = ['matte:#6f675d', 'matte:#7d7467', 'matte:#61594f', 'matte:#756a5a']
const warm = ['matte:#8a5534', 'matte:#7b4a2d', 'matte:#956040', 'matte:#80502f']
export type Boards = 'weathered' | 'warm'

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

/** Vertical timber boarding, centred on x with its face near z. */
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
  const tints = kind === 'warm' ? warm : weathered
  const n = Math.max(2, Math.round(w / 0.21))
  const pitch = w / n
  k.box(x, (y0 + y1) / 2, z - 0.045, w, y1 - y0, 0.03, 'matte:#3f3831')
  for (let i = 0; i < n; i++) {
    const c = x - w / 2 + pitch * (i + 0.5)
    const head = top ? top(Math.abs(c) + pitch / 2) : y1
    k.box(
      c,
      (y0 + head) / 2,
      z - 0.015,
      pitch - 0.016,
      head - y0,
      0.03,
      tints[(i * 7 + Math.round((y0 + 4) * 3)) % 4]
    )
  }
}

/**
 * The standard room window: nine lights with a large opening casement in
 * the middle. Glass is drawn behind it. The plain version leaves out the
 * casement and the stiles beside brick for upper and rear storeys.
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
    if (!plain) k.box(x + s * (w / 2 - 0.03), y + h / 2, z, 0.06, h, 0.09, white)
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
export function curtain(k: Kit, x: number, y: number, w: number, h: number, z: number) {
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
    'matte:#bdb5a6'
  )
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

/** Black rainwater pipe with a hopper head. */
export function pipe(k: Kit, x: number, y0: number, y1: number, z: number, hopper = true) {
  k.rod(x, y0, z + 0.075, x, y1, z + 0.075, 0.045, court.black, 6)
  if (hopper) k.cyl(x, y1 + 0.02, z + 0.11, 0.17, 0.08, 0.3, court.black, 4, 0, Math.PI / 4)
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

/** A glazed gable: mullions rising to the slopes, over a transom at the plate. */
export function gableGlass(
  k: Kit,
  half: number,
  plate: number,
  slope: number,
  mullions: number[],
  z = 0,
  y0 = plate - 0.2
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
      plate - 0.27 + (slope * half) / 2,
      z - 0.05,
      long,
      0.24,
      0.12,
      court.white,
      0,
      0,
      -s * a
    )
  k.box(0, plate - 0.19, z - 0.05, half * 2, 0.11, 0.12, court.white)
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
  const window = (level: number, h: number) => {
    const y = sill(level)
    for (const s of [-1, 1]) {
      const x = s * (pier / 2 + w / 2)
      roomWindow(k, x, y, w, h, -0.07, plain || level === 2)
      if ((seed + level * 2 + s) % 3 === 0) curtain(k, x + s * w * 0.3, y, w * 0.3, h, -0.112)
      k.box(s * (half - post / 2), y + h / 2, -post / 2, post, h, post, white)
      const open = level === 3 ? depth : b.clear[s < 0 ? 0 : 1]
      const side = open - post
      k.at(s * half, 0, -post - side / 2, (s * Math.PI) / 2, () => {
        if (open > 1.5) roomWindow(k, 0, y, side - 0.1, h, -0.07, true)
        else {
          k.box(0, y + 0.035, -0.06, side, 0.07, 0.09, white)
          k.box(0, y + h - 0.035, -0.06, side, 0.07, 0.09, white)
        }
        k.box(-s * (side / 2 - 0.05), y + h / 2, -0.05, 0.1, h, 0.1, white)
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
  // The fourth storey stands inside the gable.
  const y = sill(3),
    h = plate - 0.14 - y
  k.box(0, y + h / 2, z - 0.06, wide - 0.24, h, d - 0.12, glass)
  window(3, h)
  gableGlass(k, half - 0.02, plate, slope, [], -0.06)
  const soffit = (x: number) => b.ridge - slope * x - 0.16
  const middle = 1.42
  if (b.panel === 'boards') boards(k, 0, y, soffit(middle / 2), middle, 0.012, 'weathered', soffit)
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
    pipe(k, l.drain, l.flush ? sill(1) : l.low + 0.2, top - 0.55, -back)
    if (l.flush) pipe(k, l.drain, l.low + 0.2, sill(1) - 0.62, 0)
  }
  // Set-back top storey under the main eaves.
  if (l.top !== 'brick') boards(k, 0, top - 0.08, l.plate - 0.3, wide, -depth + 0.06, l.top)
  for (const x of l.slots) slot(k, x, top + 0.02, -depth + 0.06, 0.6, 0.98)
}

export type RoofEnd = 'hip' | number
/** Two long slopes on walls u0–u1, v0–v1, hipped or running to a given line at each end. */
export function longRoof(
  k: Kit,
  [u0, u1, v0, v1]: [number, number, number, number],
  plate: number,
  slope: number,
  north: RoofEnd = 'hip',
  south: RoofEnd = 'hip'
) {
  const half = (u1 - u0) / 2,
    c = (u0 + u1) / 2,
    ridge = plate + half * slope,
    edge = plate - overhang * slope,
    run = half + overhang,
    mitre = overhang + 0.05
  const a = north === 'hip' ? v0 - overhang : north,
    b = south === 'hip' ? v1 + overhang : south
  const p = north === 'hip' ? a + run : a,
    q = south === 'hip' ? b - run : b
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
        [w, plate - 0.09, b - mitre * (south === 'hip' ? 1 : 0)],
        [w, plate - 0.09, a + mitre * (north === 'hip' ? 1 : 0)],
      ],
      [0, -1, 0],
      [0, 0, 1],
      court.white
    )
  }
  for (const [end, z, tip, s] of [
    [north, a, p, 1],
    [south, b, q, -1],
  ] as const) {
    if (end !== 'hip') continue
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
    const w = z + s * (overhang + 0.05)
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

/** White screen of full-height lights with floors showing as deeper rails. */
export function stairGlass(k: Kit, w: number, y0: number, y1: number, door: boolean) {
  const { white, glass } = court
  const n = Math.round((y1 - y0) / (storey / 4))
  k.box(0, (y0 + y1) / 2, 0.02, w, y1 - y0, 0.1, glass)
  for (const x of [-w / 2 + 0.08, -w * 0.2, w * 0.2, w / 2 - 0.08])
    k.box(x, (y0 + y1) / 2, 0.11, 0.17, y1 - y0, 0.18, white)
  for (let i = 1; i <= n; i++) {
    const y = y0 + (i * (y1 - y0)) / n
    if (door && y < 2.2) continue
    k.box(0, y - 0.03, 0.08, w, i % 4 === 0 ? 0.2 : 0.055, 0.09, white)
  }
  if (!door) return
  for (const s of [-1, 1]) {
    k.box(s * w * 0.1, y0 + 1.07, 0.1, 0.09, 2.1, 0.08, white)
    k.box(s * 0.06, y0 + 1.07, 0.1, 0.1, 2.1, 0.08, white)
    k.box(s * w * 0.1, y0 + 0.14, 0.1, w * 0.2, 0.28, 0.08, white)
    k.box(s * 0.15, y0 + 1.05, 0.17, 0.03, 0.4, 0.04, court.black)
  }
  k.box(0, y0 + 2.14, 0.1, w, 0.12, 0.09, white)
}

/** White painted metal railing along x. */
export function railing(k: Kit, w: number, y: number, z: number, h = 0.95, pitch = 0.13) {
  const { white } = court
  k.box(0, y + h, z, w, 0.05, 0.05, white)
  k.box(0, y + 0.08, z, w, 0.035, 0.035, white)
  const n = Math.round(w / pitch)
  for (let i = 0; i <= n; i++)
    k.box((i / n - 0.5) * w, y + h / 2, z, i % 8 ? 0.018 : 0.04, h, i % 8 ? 0.018 : 0.04, white)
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

/** Semicircular glazed bow: tall lights, timber spandrels and a flat lead cap. */
export function bow(k: Kit, r: number, y0: number, y1: number, kind: Boards = 'weathered') {
  const { white, glass, lead } = court
  const n = 8,
    step = Math.PI / n,
    face = 2 * r * Math.tan(step / 2)
  const tints = kind === 'warm' ? warm : weathered
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + i * step
    k.at(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => k.box(0, (y0 + y1) / 2, 0, 0.13, y1 - y0, 0.2, white))
    if (i === n) break
    const m = a + step / 2
    k.at(Math.sin(m) * r, 0, Math.cos(m) * r, m, () => {
      k.box(0, (y0 + y1) / 2, -0.09, face, y1 - y0, 0.06, glass)
      for (let level = 0; level < 4; level++) {
        const foot = Math.max(y0, sill(level) - 0.05),
          head = Math.min(y1, sill(level) + light + 0.12)
        k.box(0, foot + 0.04, -0.03, face, 0.09, 0.11, white)
        k.box(0, head - 0.04, -0.03, face, 0.09, 0.11, white)
        const next = Math.min(y1, sill(level + 1) - 0.05)
        if (next - head < 0.2 || level === 3) continue
        for (const s of [-1, 1])
          k.box(
            (s * face) / 4,
            (head + next) / 2,
            -0.03,
            face / 2 - 0.02,
            next - head,
            0.05,
            tints[(i + level + (s + 1) / 2) % 4]
          )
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
    k.box(0, y, -0.01, 2 * (half - (y - plate + 0.25) / slope), 0.11, 0.05, warm[i % 4], -0.5)
  }
}

export type CentreBay = {
  half: number
  /** How far the bay front stands beyond the gabled bays. */
  out: number
  plate: number
  middle: Boards | 'glass'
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
      const x = s * (half - post - w / 2)
      roomWindow(k, x, y, w, light, out - 0.07, level === 2)
      k.box(s * (half - post / 2), y + light / 2, out - post / 2, post, light, post, white)
      const side = out + link - post
      k.at(s * half, 0, out - post - side / 2, (s * Math.PI) / 2, () => {
        if (side > 1.2) roomWindow(k, 0, y, side, light, -0.07, true)
        else {
          k.box(0, y + 0.035, -0.06, side, 0.07, 0.09, white)
          k.box(0, y + light - 0.035, -0.06, side, 0.07, 0.09, white)
        }
        k.box(-s * (side / 2 - 0.05), y + light / 2, -0.05, 0.1, light, 0.1, white)
      })
    }
    if (middle === 'glass') {
      k.box(0, y + 0.035, out - 0.07, gap, 0.07, 0.09, white)
      k.box(0, y + light - 0.035, out - 0.07, gap, 0.07, 0.09, white)
      curtain(k, -gap * 0.3, y, gap * 0.35, light, out - 0.112)
    } else boards(k, 0, y, y + light, gap, out, middle)
  }
  // Coping, lead flat, railing and the glazed doors behind it.
  k.box(0, top - 0.06, z + 0.02, wide + 0.14, 0.14, d + 0.12, court.sill)
  k.box(0, top + 0.02, z, wide - 0.5, 0.04, d - 0.3, lead)
  const back = out - 0.4
  railing(k, wide - 0.6, top, back)
  for (const s of [-1, 1]) {
    const run = back + depth - 0.1
    k.at(s * (half - 0.3), 0, back - run / 2, Math.PI / 2, () => railing(k, run, top, 0, 0.95, 0.2))
  }
  if (middle !== 'glass') boards(k, 0, top, plate - 0.3, wide, -depth + 0.06, middle)
  k.box(0, (top + plate - 0.3) / 2, -depth + 0.07, 3.5, plate - 0.3 - top, 0.1, glass)
  for (let i = 0; i <= 4; i++)
    k.box((i - 2) * 0.85, (top + plate - 0.3) / 2, -depth + 0.1, 0.1, plate - 0.3 - top, 0.12, white)
  k.box(0, plate - 0.36, -depth + 0.1, 3.5, 0.12, 0.12, white)
}

/** White window set in plain brick, over a stone sill. */
export function brickWindow(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y + h / 2, 0.005, w, h, 0.05, court.glass)
  roomWindow(k, x, y, w, h, 0.03, true)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), y + h / 2, 0.03, 0.07, h, 0.09, court.white)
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
