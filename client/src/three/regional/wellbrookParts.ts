import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { along, houseDoor, sheet, type P3 } from './placeParts'

// Shared parts for the 2000s homes on Wellbrook Way, Girton: buff brick, dark
// concrete tiles, white casements and canopies, black rainwater goods.
// Tints multiply the shared scans, so they are paler than the finished wall.
// They and the sizes are estimated from photographs by Hugh Venables,
// 1 September 2012 (Geograph 3154134), and Keith Edkins, 9 May 2010
// (Geograph 1849491). Sizes are metres.
export const buff = 'stock:#f7e4bd',
  buffDark = 'stock:#e6d0a4',
  buffPale = 'stock:#fff0d3',
  tile = 'slate:#b3a9a2',
  tileWarm = 'slate:#b8a89c',
  green = 'matte:#ccd6a4',
  lilac = 'matte:#c6c5cd',
  cream = 'matte:#ece3cf',
  white = 'matte:#efeeea',
  black = 'metal:#25272a',
  lead = 'metal:#6d7175',
  arch = 'stock:#e2cda6',
  glass = 'glass:#46505a'

/**
 * Visit a home with a rectangular outline. The origin is its centre at floor
 * level, +X runs left to right along the front wall and +Z faces the street.
 * The sizes are the half width and half depth, as roof() expects. The front
 * wall lies exactly on its edge, so that neighbours line up.
 */
export function facing(k: Kit, site: Feature, front: number, paint: (w: number, d: number) => void) {
  const at = (i: number) => site.points[(front + i) % site.points.length]
  const [a, b] = [at(0), at(1)],
    w = length(a, b),
    d = (length(b, at(2)) + length(at(3), a)) / 2
  const x = (a[0] + b[0]) / 2 + ((b[1] - a[1]) / w) * (d / 2),
    z = (a[1] + b[1]) / 2 - ((b[0] - a[0]) / w) * (d / 2)
  k.at(x, 0, z, yawOf(a, b), () => paint(w / 2, d / 2))
}

/**
 * A tiled slope with its first edge level. The scan ends in a ridge course
 * 2.8 m up, so it is enlarged to end at the ridge. That also gives the large
 * tiles seen on these homes. A slope may start from its ridge instead. If it
 * carries on a longer one, pass the `slopeLength` of that, and the courses match.
 */
export function tiled(k: Kit, corners: P3[], finish = tile, full?: number) {
  const [o, p] = corners,
    d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2])
  const flat = corners.map(([x, y, z]): Vec2 => {
    const [a, b, c] = [x - o[0], y - o[1], z - o[2]],
      s = (a * (p[0] - o[0]) + b * (p[1] - o[1]) + c * (p[2] - o[2])) / d
    return [s, Math.sqrt(Math.max(0, a * a + b * b + c * c - s * s))]
  })
  const top = full ?? Math.max(...flat.map(([, up]) => up)),
    size = Math.min(0.55, 2.76 / top),
    hangs = corners.some(([, y]) => y < o[1] - 0.01),
    uv = flat.map(([s, up]): Vec2 => [s * size, (hangs ? top - up : up) * size])
  for (let i = 2; i < corners.length; i++)
    k.tri(o, corners[i - 1], corners[i], finish, [uv[0], uv[i - 1], uv[i]])
}

/** Length of one slope of `roof`, from its gutter to its ridge. */
export const slopeLength = (d: number, rise: number, over = 0.24) => (d + over) * Math.hypot(1, rise / d)

/** Brick or render outer leaf on the current wall. */
export function leaf(k: Kit, w: number, base: number, h: number, finish = buff) {
  k.box(0, (h + base) / 2, -0.1, w + 0.02, h - base, 0.2, finish)
}

export type EstateRoof = {
  /** Half width along the ridge and half depth across it, at the walls. */
  w: number
  d: number
  eaves: number
  ridge: number
  /** Eaves at the back, if lower or higher than the front. */
  back?: number
  /** Ridge position towards the front. */
  shift?: number
  finish?: string
  brick?: string
  over?: number
  /** Tile overhang at the left and right gable. Zero joins an equal neighbour. */
  verges?: Vec2
  /** Set an end to false where an equal roof continues beyond it. */
  gables?: [boolean, boolean]
}
/**
 * Gabled roof with its ridge along X, boxed white eaves, black gutters and a
 * thin dark verge. The gables start at the lower eaves, so stop the walls there.
 */
export function roof(k: Kit, plan: EstateRoof) {
  const { w, d, eaves, ridge, back = eaves, shift = 0, finish = tile, brick = buff } = plan
  const { over = 0.24, verges = [0.07, 0.07], gables = [true, true] } = plan
  const l = w + verges[0],
    r = w + verges[1]
  for (const s of [-1, 1]) {
    const e = s > 0 ? eaves : back,
      run = d - s * shift,
      pitch = (ridge - e) / run,
      drop = e - pitch * over,
      z = s * (d + over)
    const foot: P3[] = [
      [-l, drop, z],
      [r, drop, z],
    ]
    tiled(
      k,
      s > 0
        ? [...foot, [r, ridge, shift], [-l, ridge, shift]]
        : [foot[1], foot[0], [-l, ridge, shift], [r, ridge, shift]],
      finish
    )
    k.box((r - l) / 2, drop - 0.13, s * (d + over / 2), l + r, 0.18, over, white)
    k.box((r - l) / 2, drop - 0.04, s * (d + over + 0.045), l + r, 0.09, 0.1, black)
    const rise = Math.atan2(ridge - drop, run + over),
      long = Math.hypot(ridge - drop, run + over)
    verges.forEach((verge, i) => {
      const x = (i ? 1 : -1) * (w + verge / 2)
      if (!verge) {
        // Neighbours are seldom quite parallel. One of them covers the joint.
        if (i) k.box(x, (ridge + drop) / 2 + 0.012, (shift + z) / 2, 0.16, 0.03, long, finish, s * rise)
        return
      }
      k.box(x, (ridge + drop) / 2 - 0.045, (shift + z) / 2, verge + 0.012, 0.085, long, finish, s * rise)
    })
  }
  // Keep the level edge first, so that the brick courses stay level.
  const low = Math.min(eaves, back)
  for (const s of [-1, 1]) {
    if (!gables[s > 0 ? 1 : 0]) continue
    // Keep a hidden gable off the joint between two roofs.
    const inset = verges[s > 0 ? 1 : 0] ? 0 : 0.03
    k.at(s * (w - inset), -inset, 0, (s * Math.PI) / 2, () => {
      const [near, far] = s > 0 ? [back, eaves] : [eaves, back]
      const outline: P3[] = [
        [-d, low, 0],
        [d, low, 0],
      ]
      if (near > low) outline.push([d, near, 0])
      outline.push([-s * shift, ridge, 0])
      if (far > low) outline.push([-d, far, 0])
      sheet(k, outline, brick)
    })
  }
  k.rod(-l, ridge + 0.01, shift, r, ridge + 0.01, shift, 0.085, finish, 6)
}

/** Black downpipe on the current wall, with a swan neck from a gutter `over` in front of it. */
export function downpipe(k: Kit, x: number, base: number, h: number, over = 0.24) {
  if (over) k.rod(x, h - 0.12, over + 0.02, x, h - 0.5, 0.07, 0.038, black, 6)
  k.rod(x, h - (over ? 0.48 : 0), 0.07, x, base, 0.07, 0.038, black, 6)
}

/** A flat pane or bar on the current wall. */
function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) {
  sheet(
    k,
    [
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
    ],
    finish
  )
}

/**
 * White casement with glazing bars, sill height at y. Ground floor windows sit
 * under a shallow brick arch, `head` in the current wall. Pass '' under eaves.
 */
export function casement(k: Kit, x: number, y: number, w: number, h: number, lights = 2, head = arch) {
  const mid = y + h / 2,
    bay = (w - 0.06) / lights
  k.box(x, mid, 0.01, w - 0.04, h - 0.04, 0.03, glass)
  for (let i = 0; i <= lights; i++)
    k.box(x + (i - lights / 2) * bay, mid, 0.03, i % lights ? 0.09 : 0.06, h, 0.06, white)
  for (const v of [0.03, h - 0.03]) k.box(x, y + v, 0.031, w, 0.07, 0.062, white)
  // Two panes across each light and three up, as in the photographs.
  for (let i = 0; i < lights; i++)
    if (bay > 0.5) pane(k, x + (i + 0.5 - lights / 2) * bay, mid, 0.034, 0.025, h, white)
  for (const t of h > 0.8 ? [1 / 3, 2 / 3] : [0.5]) pane(k, x, y + h * t, 0.034, w, 0.025, white)
  k.box(x, y - 0.03, 0.05, w + 0.08, 0.06, 0.12, white)
  if (!head) return
  const n = 6,
    rise = w * 0.07,
    top = (i: number) => y + h + rise * (1 - (2 * (i / n) - 1) ** 2)
  for (let i = 0; i < n; i++) {
    const u = x + (i / n - 0.5) * w,
      v = u + w / n
    sheet(
      k,
      [
        [u, y + h, 0.03],
        [v, y + h, 0.03],
        [v, top(i + 1), 0.03],
        [u, top(i), 0.03],
      ],
      white
    )
    sheet(
      k,
      [
        [u, top(i), 0.014],
        [v, top(i + 1), 0.014],
        [v, top(i + 1) + 0.21, 0.014],
        [u, top(i) + 0.21, 0.014],
      ],
      head
    )
  }
}

/** Canopy on curved white brackets, `y` above the step. A lean-to is tiled. */
export function canopy(k: Kit, x: number, y: number, w = 1.7, style: 'flat' | 'leanTo' = 'flat', depth = 0.8) {
  k.box(x, y + 0.07, depth / 2, w, 0.15, depth, white)
  if (style === 'leanTo') {
    const u = w / 2 + 0.05,
      z = depth + 0.06
    tiled(k, [
      [x - u, y + 0.16, z],
      [x + u, y + 0.16, z],
      [x + u, y + 0.56, 0],
      [x - u, y + 0.56, 0],
    ])
    for (const s of [-1, 1]) {
      const p: P3[] = [
        [x + s * (u - 0.05), y + 0.14, 0],
        [x + s * (u - 0.05), y + 0.14, z - 0.06],
        [x + s * (u - 0.05), y + 0.54, 0],
      ]
      const uv: Vec2[] = [
        [0, 0],
        [z, 0],
        [0, 0.4],
      ]
      if (s > 0) k.tri(p[0], p[2], p[1], white, [uv[0], uv[2], uv[1]])
      else k.tri(p[0], p[1], p[2], white, uv)
    }
  } else k.box(x, y + 0.165, depth / 2 + 0.02, w + 0.1, 0.05, depth + 0.06, lead)
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.09)
    k.box(u, y - 0.33, 0.035, 0.07, 0.68, 0.07, white)
    // A quarter curve from the wall post to the front of the canopy.
    const at = (t: number): P3 => [u, y - 0.62 + 0.6 * Math.sin(t), 0.06 + (depth - 0.16) * (1 - Math.cos(t))]
    for (let i = 0; i < 4; i++)
      k.rod(...at((i / 4) * (Math.PI / 2)), ...at(((i + 1) / 4) * (Math.PI / 2)), 0.032, white, 4)
  }
}

/** Front door under its canopy. `step` is the ground outside, from threshold(). */
export function door(
  k: Kit,
  x: number,
  step: number,
  {
    style = 'flat',
    paint = '#efeeea',
    w = 1.7,
    slide = 0,
  }: { style?: 'flat' | 'leanTo' | 'none'; paint?: string; w?: number; slide?: number } = {}
) {
  houseDoor(k, x, step + 0.12, paint, white)
  if (style !== 'none') canopy(k, x + slide, step + 2.42, w, style)
}

/**
 * Two-storey rendered bay with a flat dark coping, from the footing to `h`.
 * Each front window is one narrow light. Close its footprint with a solid.
 */
export function bay(
  k: Kit,
  x: number,
  base: number,
  tint: string,
  {
    w = 2.4,
    h = 5.45,
    d = 0.9,
    sills = [0.85, 3.4],
    light = 0.75,
  }: { w?: number; h?: number; d?: number; sills?: number[]; light?: number } = {}
) {
  k.box(x, (h + base) / 2, d / 2, w, h - base, d, tint)
  k.box(x, h + 0.05, d / 2, w + 0.16, 0.11, d + 0.14, black)
  k.at(x, 0, d, 0, () => {
    for (const y of sills) casement(k, 0, y, light, 1.25, 1)
  })
}

type Slope = Pick<EstateRoof, 'd' | 'eaves' | 'ridge' | 'shift'>
/**
 * Dormer on the front slope of roof(), in the same frame. `set` is how far the
 * window stands behind the wall. Turn the frame by a half turn for the back.
 */
export function dormer(
  k: Kit,
  x: number,
  { d, eaves, ridge, shift = 0 }: Slope,
  {
    style = 'box',
    w = 1.7,
    h = 1.25,
    set = 0.9,
  }: { style?: 'box' | 'gable'; w?: number; h?: number; set?: number } = {}
) {
  const pitch = (ridge - eaves) / (d - shift),
    z = d - set,
    foot = eaves + set * pitch,
    top = foot + h
  // Where a level line at this height runs into the main slope.
  const meets = (y: number) => d - (y - eaves) / pitch
  const u = w / 2
  for (const s of [-1, 1])
    k.at(x + s * u, 0, z, (s * Math.PI) / 2, () => {
      const run = z - meets(top)
      sheet(
        k,
        s > 0
          ? [
              [0, foot, 0],
              [run, top, 0],
              [0, top, 0],
            ]
          : [
              [0, foot, 0],
              [0, top, 0],
              [-run, top, 0],
            ],
        lead
      )
    })
  pane(k, x, foot + h / 2, z, w, h, white)
  k.at(x, 0, z, 0, () => {
    casement(k, 0, foot + 0.1, w - 0.16, h - 0.16, w > 1.2 ? 2 : 1, '')
    k.box(0, foot + 0.02, 0.05, w + 0.1, 0.05, 0.2, lead)
  })
  if (style === 'box') {
    const back = meets(top + 0.1)
    k.box(x, top + 0.06, (back + z + 0.16) / 2, w + 0.3, 0.13, z + 0.16 - back, white)
    k.box(x, top + 0.14, (back + z + 0.18) / 2 - 0.05, w + 0.34, 0.05, z + 0.18 - back, lead)
    return
  }
  const rise = u * 1.05,
    out = u + 0.12,
    lift = (0.12 * rise) / u,
    front = z + 0.14
  sheet(
    k,
    [
      [x - u, top, z],
      [x + u, top, z],
      [x, top + rise, z],
    ],
    white
  )
  for (const s of [-1, 1]) {
    const a: P3 = [x + s * out, top - lift, front],
      b: P3 = [x + s * out, top - lift, meets(top - lift)],
      p: P3 = [x, top + rise, front],
      q: P3 = [x, top + rise, meets(top + rise)]
    tiled(k, s > 0 ? [a, b, q, p] : [b, a, p, q])
    k.box(
      x + (s * out) / 2,
      top + (rise - lift) / 2 - 0.07,
      front - 0.02,
      Math.hypot(out, rise + lift),
      0.14,
      0.03,
      white,
      0,
      0,
      -s * Math.atan2(rise + lift, out)
    )
  }
}

/** Glazed garden doors with side lights, for the back of a home. */
export function gardenDoors(k: Kit, x: number, y: number, w = 1.8) {
  k.box(x, y + 1.05, 0.01, w - 0.04, 2.06, 0.03, glass)
  for (let i = 0; i <= 2; i++)
    k.box(x + (i / 2 - 0.5) * (w - 0.08), y + 1.05, 0.03, i === 1 ? 0.16 : 0.08, 2.1, 0.06, white)
  for (const v of [0.08, 2.06]) k.box(x, y + v, 0.031, w, v < 1 ? 0.16 : 0.08, 0.062, white)
  k.box(x, y - 0.06, 0.2, w + 0.1, 0.12, 0.44, 'stone:#bdb5a6')
}

/** Black bow-top railings on a line in map coordinates. */
export function railings(k: Kit, line: Vec2[], height = 0.95) {
  along(k, line, 1.8, (size, _, last) => {
    for (const y of [0.12, height - 0.14]) k.box(0, y, 0, size, 0.04, 0.012, black)
    const n = Math.round(size / 0.26),
      gap = size / n
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * gap - size / 2
      for (const s of [-1, 1]) k.box(x + (s * gap) / 4, height / 2 - 0.06, 0, 0.016, height - 0.1, 0.016, black)
      k.rod(x - gap / 4, height - 0.11, 0, x, height, 0, 0.009, black, 3)
      k.rod(x, height, 0, x + gap / 4, height - 0.11, 0, 0.009, black, 3)
    }
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, height / 2, 0, 0.05, height + 0.1, 0.05, black)
  })
}
