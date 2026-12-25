import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { coat } from './homeFinish'
import { panel } from './hughesHall'
import { pitched, sheet, type P3 } from './placeParts'

// Shared parts of Wolfson College. The first ranges are by Ferrey and Mennim of York,
// 1972 to 1977: buff brick piers, bronze windows and a deep lead edge to low metal roofs.
// The ranges of the west keep to the same pattern and add bays of pale stone.
// Seen: photographs of December 2020 and the college guide to accommodation of 2026.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// https://www.wolfson.cam.ac.uk/sites/default/files/2026-11/accommodation_guide_2026-2027_new_version_0.pdf

/** Colour as read from a photograph, with the colour of the scan divided out. */
export const seen = (finish: string) => coat(finish).tint

export const brick = seen('gault:#a97f50'),
  stone = '#d8ccb0',
  lead = 'metal:#838b94',
  metal = 'metal:#a9b0b3',
  frame = 'matte:#3a322d',
  glass = 'glass:#3f4a50',
  curtain = 'matte:#d6d2c4',
  felt = 'matte:#626465',
  oxblood = 'matte:#6b2425',
  timber = 'matte:#9a6430'

/** Work from corner a of a wall. X runs to b, Z points outdoors and into the building below zero. */
export const from = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))

/** Ring of a rectangle. Its walls face front, right, back and left in this order. */
export const rect = (x: number, X: number, z: number, Z: number): Vec2[] => [
  [x, Z],
  [X, Z],
  [X, z],
  [x, z],
]

type Paint = ((w: number) => void) | null | undefined
/** Plain walls round a ring, then whatever belongs on each of them. Null leaves one out. */
export function shell(k: Kit, ring: Vec2[], [base, top]: Vec2, finish: string, on: Paint[] = []) {
  ring.forEach((a, i) => {
    if (on[i] === null) return
    from(k, a, ring[(i + 1) % ring.length], (w) => {
      panel(k, 0, w, base, top, 0, finish)
      on[i]?.(w)
    })
  })
}

/** Level face over any ring, or a soffit seen from below. */
export function deck(k: Kit, ring: Vec2[], y: number, finish: string, down = false) {
  const flat = ring.map(([x, z]) => new Vector2(x, z))
  for (const corners of ShapeUtils.triangulateShape(flat, [])) {
    const [a, b, c] = corners.map((i) => ring[i])
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0
    sheet(
      k,
      (up !== down ? [a, b, c] : [a, c, b]).map(([x, z]): P3 => [x, y, z]),
      finish
    )
  }
}

type Cap = {
  eaves: number
  ridge: number
  finish: string
  wall: string
  /** Distance of each hip from its end: left and right, or front and back. */
  hips?: Vec2
  over?: number
  verge?: number
  trim?: string
}
/** Pitched roof over a rectangle, with its ridge along X or along Z. */
export function cap(k: Kit, [x, X, z, Z]: [number, number, number, number], along: 'x' | 'z', roof: Cap) {
  const [w, d] = [(X - x) / 2, (Z - z) / 2]
  k.at((x + X) / 2, 0, (z + Z) / 2, along === 'x' ? 0 : -Math.PI / 2, () =>
    pitched(k, { ...roof, w: along === 'x' ? w : d, d: along === 'x' ? d : w })
  )
}

/** Hipped top cut off level, for the small lead roofs over bays and turrets. */
export function frustum(
  k: Kit,
  [x, X, z, Z]: [number, number, number, number],
  [y, Y]: Vec2,
  within: number,
  finish: string
) {
  const low = rect(x, X, z, Z),
    high = rect(x + within, X - within, z + within, Z - within)
  low.forEach((a, i) => {
    const j = (i + 1) % 4
    const [b, c, d] = [low[j], high[j], high[i]]
    sheet(
      k,
      [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [c[0], Y, c[1]],
        [d[0], Y, d[1]],
      ],
      finish
    )
  })
  deck(k, high, Y, finish)
}

/** Window of a wide and a narrow light with its curtain, on a lead sill. Its foot is at y. */
export function lights(k: Kit, x: number, y: number, w: number, h: number, seed = 0, split = 0.62) {
  const [l, r] = [x - w / 2, x + w / 2],
    m = l + w * split
  k.box(x, y + h / 2, 0.025, w, h, 0.07, frame)
  panel(k, l + 0.06, m - 0.035, y + 0.06, y + h - 0.06, 0.063, glass)
  panel(k, m + 0.035, r - 0.06, y + 0.06, y + h - 0.06, 0.063, glass)
  if (seed % 3) panel(k, l + 0.08, l + w * (0.14 + (seed % 4) * 0.07), y + 0.08, y + h - 0.1, 0.066, curtain)
  if (seed % 5 > 1) panel(k, r - 0.08 - w * 0.16, r - 0.08, y + 0.08, y + h - 0.1, 0.066, curtain)
  k.box(x, y - 0.035, 0.06, w + 0.1, 0.07, 0.13, lead)
}

/** A run of glass between thin uprights. */
export function ribbon(
  k: Kit,
  x: number,
  X: number,
  y: number,
  Y: number,
  n: number,
  post = frame,
  wide = 0.09,
  deep = 0.12
) {
  panel(k, x, X, y, Y, 0.012, glass)
  for (let i = 0; i <= n; i++) k.box(x + ((X - x) * i) / n, (y + Y) / 2, deep / 2, wide, Y - y, deep, post)
}

const share: Record<string, number> = { w: 1, '.': 1, d: 0.56, D: 1, s: 0.92, e: 0.92, n: 0.6 }
export type Range = {
  /** Height of the lead edge, and of the storeys below it. */
  h: number
  floors?: number
  storey?: number
  /** Leave the piers off, as on short walls. */
  bare?: boolean
  /** Windows of the top storey stand in lead boxes. */
  boxed?: boolean
  /** Depth of the lead edge. */
  edge?: number
}
/**
 * One elevation of a range as text, from its left end: `w` window, `.` brick, `n` narrow window, `d` a
 * slot with a red door below stair windows, `D` a pair of red doors, `s` a stone bay with three
 * lights to each storey and `e` the same over a way in.
 */
export function range(
  k: Kit,
  w: number,
  bays: string,
  { h, floors = 3, storey = 2.85, bare, boxed, edge = 0.72 }: Range
) {
  const total = [...bays].reduce((sum, b) => sum + share[b], 0),
    top = h - edge
  let x = 0
  const pier = (at: number, wide: number) => {
    k.box(at, (top - 0.35) / 2, 0.08, wide, top + 0.35, 0.2, brick)
    k.box(at, h - edge / 2, 0.15, wide + 0.26, edge + 0.02, 0.34, lead)
  }
  ;[...bays].forEach((bay, i) => {
    const size = (w * share[bay]) / total,
      mid = x + size / 2
    x += size
    const stair = bay === 's' || bay === 'e'
    if (!bare && i && !stair && !'se'.includes(bays[i - 1])) pier(x - size, 0.6)
    if (stair) {
      const wide = size - 0.3
      k.box(mid, (h - 0.6) / 2 - 0.1, 0.14, wide, h - 0.4, 0.34, stone)
      for (let f = 0; f < floors; f++) {
        const y = 0.35 + f * storey
        if (bay === 'e' && !f) {
          k.box(mid, 1.15, 0.33, wide - 0.5, 2.3, 0.06, frame)
          panel(k, mid - wide / 2 + 0.35, mid - 0.05, 0.1, 2.2, 0.365, timber)
          panel(k, mid + 0.05, mid + wide / 2 - 0.35, 0.1, 2.2, 0.365, glass)
          k.box(mid, 2.5, 0.7, wide + 0.3, 0.16, 1.1, lead)
          continue
        }
        const each = (wide - 0.5) / 3
        for (let j = -1; j <= 1; j++) {
          k.box(mid + j * each, y + 1.05, 0.315, each - 0.16, 2, 0.03, frame)
          panel(
            k,
            mid + j * each - each / 2 + 0.13,
            mid + j * each + each / 2 - 0.13,
            y + 0.5,
            y + 2,
            0.334,
            glass
          )
          panel(
            k,
            mid + j * each - each / 2 + 0.13,
            mid + j * each + each / 2 - 0.13,
            y + 0.1,
            y + 0.43,
            0.334,
            glass
          )
        }
      }
      k.box(mid, h - edge / 2, 0.24, wide + 0.12, edge, 0.5, lead)
      frustum(k, [mid - wide / 2, mid + wide / 2, -1.9, 0.44], [h, h + 0.95], 0.75, lead)
      return
    }
    for (let f = 0; f < floors; f++) {
      const y = 0.78 + f * storey,
        seed = i * 7 + f * 3 + Math.round(w)
      const last = boxed && f === floors - 1
      if (bay === 'w') {
        const wide = Math.min(1.9, size - 1)
        if (last) k.box(mid, y + 0.75, 0.08, wide + 0.5, 2.3, 0.24, lead)
        k.at(0, 0, last ? 0.2 : 0, 0, () => lights(k, mid, y, wide, 1.55, seed))
      } else if (bay === 'n') lights(k, mid, y, Math.min(0.9, size - 0.7), 1.55, seed, 0.5)
      else if (bay === 'd' && f) lights(k, mid, y - 0.2, 0.75, 1.75, 0, 0.5)
      else if (bay === 'd' || (bay === 'D' && !f)) {
        const wide = bay === 'D' ? 1.7 : 0.95
        k.box(mid, 1.2, 0.02, wide + 0.16, 2.4, 0.08, frame)
        k.box(mid, 1.06, 0.05, wide, 2.12, 0.05, oxblood)
        if (bay === 'D') {
          k.box(mid, 1.06, 0.078, 0.03, 2.12, 0.01, frame)
          for (const s of [-1, 1])
            panel(k, mid + s * 0.42 - 0.12, mid + s * 0.42 + 0.12, 0.75, 1.9, 0.078, glass)
        }
      } else if (bay === 'D') lights(k, mid, y, 1.7, 1.55, seed)
    }
  })
  if (!bare) for (const at of [0.3, w - 0.3]) pier(at, 0.6)
  k.box(w / 2, h - edge / 2, 0.06, w + 0.1, edge, 0.2, lead)
}

/** Lead rainwater pipe with its hopper. */
export function pipe(k: Kit, x: number, h: number, z = 0.24) {
  k.box(x, h / 2 - 0.3, z, 0.09, h - 0.2, 0.09, lead)
  k.box(x, h - 0.45, z, 0.24, 0.26, 0.2, lead)
}

/**
 * Rooms of 1977 between the old house and the hall: brick piers before dark glass, and a storey
 * of timber lights under a sloping lead edge. `open` counts the bays below, `n` the lights above.
 */
export function gardenRoom(k: Kit, w: number, { open, n, h = 6.3 }: { open: number; n: number; h?: number }) {
  const oak = 'matte:#c0a273'
  if (open) {
    panel(k, 0.5, w - 0.5, 0, 2.55, 0.02, glass)
    k.box(w / 2, 2.98, 0.14, w, 0.86, 0.3, brick)
    for (let i = 0; i <= open; i++) {
      const x = Math.min(w - 0.32, Math.max(0.32, (i * w) / open))
      k.box(x, 1.2, 0.14, 0.64, 2.7, 0.3, brick)
    }
    for (let i = 0; i < open; i++) {
      const x = ((i + 0.5) * w) / open
      for (const s of [-0.5, 0.5]) k.box(x + s, 1.25, 0.06, 0.07, 2.5, 0.08, frame)
      k.box(x, 0.12, 0.06, w / open - 0.6, 0.24, 0.08, frame)
    }
  }
  k.box(w / 2, 3.48, 0.2, w + 0.06, 0.14, 0.44, lead)
  if (n) ribbon(k, 0.35, w - 0.35, 3.6, 5.3, n, oak, 0.1, 0.16)
  k.box(w / 2, 5.38, 0.1, w, 0.14, 0.24, lead)
  sheet(
    k,
    [
      [-0.1, 5.44, 0.26],
      [w + 0.1, 5.44, 0.26],
      [w - 0.3, h, -0.5],
      [0.3, h, -0.5],
    ],
    lead
  )
}

/** Seated stone lion facing local +Z, about 1 m high, on a thin base. */
export function lion(k: Kit, x: number, y: number, z: number, finish: string, size = 1) {
  k.at(x, y, z, 0, () => {
    const s = size
    const ball = (a: number, b: number, c: number, w: number, h: number, d: number) =>
      k.ball(a * s, b * s, c * s, w * s, h * s, d * s, finish)
    k.box(0, 0.05 * s, 0, 0.5 * s, 0.1 * s, 0.76 * s, finish)
    ball(0, 0.27, -0.16, 0.23, 0.2, 0.25)
    ball(0, 0.47, 0.03, 0.18, 0.28, 0.19)
    ball(0, 0.76, 0.1, 0.22, 0.21, 0.19)
    ball(0, 0.76, 0.24, 0.13, 0.12, 0.13)
    for (const e of [-1, 1]) {
      k.rod(e * 0.12 * s, 0.1 * s, 0.24 * s, e * 0.11 * s, 0.5 * s, 0.13 * s, 0.06 * s, finish, 6)
      k.box(e * 0.12 * s, 0.13 * s, 0.29 * s, 0.13 * s, 0.09 * s, 0.17 * s, finish)
      ball(e * 0.15, 0.93, 0.08, 0.055, 0.07, 0.05)
    }
  })
}
