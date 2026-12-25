import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet } from './placeParts'

// The kit of parts of the Triangle flats, 2003 to 2006: galvanised balcony
// frames with sliding louvres, weatherboards over buff brick, and boarded stair
// towers. An elevation runs along local X from its left end, with +Z outdoors.
// Sizes and colours follow the photographs listed in places/warrenClose.ts.
export const buff = 'stock:#fffbe4',
  boarding = 'matte:#ecebe4',
  taupe = 'matte:#8f8678',
  steel = 'metal:#6d7073',
  slabGrey = 'matte:#8a8b88',
  frameWhite = '#f1f0ea',
  paleBlue = '#8ab4cb',
  glass = 'glass:#46525e'
// Finer bars than these would shimmer from across the park.
const rail = 'metal:#a9adad',
  barred = 'perforated:#a3a9aa',
  louvre = {
    blue: 'perforated:#6f9fd8',
    grey: 'perforated:#84a9cf',
    green: 'perforated:#63bd62',
    pale: 'perforated:#aad2ab',
    clad: 'perforated:#d9dbd8',
  }
export type Tint = keyof typeof louvre
/** Centre from the left end of the elevation, colour and width. */
export type Louvre = [x: number, tint: Tint, width?: number]

/** An upright rectangle that faces +Z. Two triangles. */
export function plane(k: Kit, x: number, X: number, y: number, Y: number, z: number, tint: string) {
  k.tri([x, y, z], [X, y, z], [X, Y, z], tint)
  k.tri([x, y, z], [X, Y, z], [x, Y, z], tint)
}
/**
 * Evenly spaced slots from the pierced sheet, so a whole panel of slats or bars
 * costs two triangles. `cut` moves the slice off the middle of the holes and
 * leaves thinner slots.
 */
export function ruled(
  k: Kit,
  [x, X, y, Y, z]: [number, number, number, number, number],
  tint: string,
  count: number,
  cut: number,
  upright = false
) {
  const n = count / 19,
    v = (0.5 + cut) / 23
  const [p, q, r, s]: Vec2[] = upright
    ? [
        [0, v],
        [n, v],
        [n, v],
        [0, v],
      ]
    : [
        [0, v],
        [0, v],
        [n, v],
        [n, v],
      ]
  k.tri([x, y, z], [X, y, z], [X, Y, z], tint, [p, q, r])
  k.tri([x, y, z], [X, Y, z], [x, Y, z], tint, [p, r, s])
}
/** Horizontal weatherboards, with a shadow line at every few laps. */
export function boards(
  k: Kit,
  x: number,
  X: number,
  y: number,
  Y: number,
  z = 0,
  tint = boarding,
  line = '#c9c7be'
) {
  plane(k, x, X, y, Y, z, tint)
  for (let h = y + 0.5; h < Y - 0.15; h += 0.5) plane(k, x, X, h, h + 0.026, z + 0.012, line)
}
/** Window or glazed door, with its sill at y. High windows can do without the depth of their casing. */
export function pane(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  { frame = frameWhite, lights = 1, rows = 1, z = 0, flat = false } = {}
) {
  const e = 0.07
  if (flat) plane(k, x - w / 2, x + w / 2, y, y + h, z + 0.058, frame)
  else k.box(x, y + h / 2, z + 0.02, w, h, 0.08, frame)
  plane(k, x - w / 2 + e, x + w / 2 - e, y + e, y + h - e, z + 0.071, glass)
  for (let i = 1; i < lights; i++) {
    const u = x + (i / lights - 0.5) * w
    plane(k, u - 0.03, u + 0.03, y + e, y + h - e, z + 0.083, frame)
  }
  for (let i = 1; i < rows; i++) {
    const v = y + (i / rows) * h
    plane(k, x - w / 2 + e, x + w / 2 - e, v - 0.03, v + 0.03, z + 0.083, frame)
  }
}
/** Upright bars with a top rail, across a balcony or the foot of a tall window. */
export function bars(k: Kit, x: number, X: number, y: number, h: number, z: number) {
  ruled(k, [x, X, y, y + h, z], barred, (X - x) / 0.2, 0.19, true)
  k.box((x + X) / 2, y + h, z, X - x, 0.05, 0.06, rail)
}
export function juliet(k: Kit, x: number, y: number, flat = false) {
  const w = 1.1,
    [l, r] = [x - 0.61, x + 0.61]
  pane(k, x, y, w, 2.15, { flat })
  if (!flat) return bars(k, l, r, y + 0.04, 1.02, 0.14)
  ruled(k, [l, r, y + 0.04, y + 1.02, 0.14], barred, 6, 0.19, true)
  plane(k, l, r, y + 1.02, y + 1.07, 0.14, rail)
}

/** Square bay window on a white base. */
export function oriel(k: Kit, x: number, y: number, tint: string, w = 2.2) {
  const d = 0.7,
    f = 'matte:' + tint
  k.box(x, y + 0.2, d / 2, w, 0.4, d, frameWhite)
  sheet(
    k,
    [
      [x - w / 2 + 0.25, y - 0.3, 0],
      [x + w / 2 - 0.25, y - 0.3, 0],
      [x + w / 2, y, d],
      [x - w / 2, y, d],
    ],
    'matte:' + frameWhite
  )
  for (const s of [-1, 1])
    k.tri(
      [x + s * (w / 2 - 0.25), y - 0.3, 0],
      [x + (s * w) / 2, y, s < 0 ? d : 0],
      [x + (s * w) / 2, y, s < 0 ? 0 : d],
      'matte:' + frameWhite
    )
  k.box(x, y + 1.15, d / 2 - 0.02, w - 0.1, 1.5, d, glass)
  k.box(x, y + 2, d / 2 + 0.03, w + 0.12, 0.3, d + 0.12, f)
  k.box(x, y + 0.9, d / 2, w, 0.09, d + 0.02, f)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.05), y + 1.15, d - 0.04, 0.12, 1.5, 0.12, f)
  k.box(x + w * 0.16, y + 1.2, d - 0.03, 0.08, 1.4, 0.09, f)
}

export type Frame = {
  /** Posts, in metres from the left end. */
  lines: number[]
  /** Storeys of each bay. */
  storeys: number[]
  plinth: number
  storey: number
  /** The wall stands this far behind the frame, which follows the mapped outline. */
  depth: number
  /** Height of the open frame above the roof. */
  crown: number
  panels: (bay: number, floor: number) => Louvre[]
  /** Storeys of brick behind, below the boards. */
  brick?: number
  /** Whether each end of the balconies is open. */
  open?: [left: boolean, right: boolean]
  /** Where the wall behind begins, if the balconies run on past it. */
  from?: number
}
export const roofLevel = (f: Pick<Frame, 'plinth' | 'storey'>, storeys: number) =>
  f.plinth + storeys * f.storey + 0.3

/** A whole balcony front with the wall behind it. */
export function balconies(k: Kit, base: number, frame: Frame) {
  const {
    lines,
    storeys,
    plinth,
    storey,
    depth,
    crown,
    panels,
    brick = 3,
    open = [true, true],
    from = -Infinity,
  } = frame
  const last = lines.length - 1
  for (let i = 0; i < last; ) {
    let j = i
    while (j < last && storeys[j] === storeys[i]) j++
    const n = storeys[i],
      [x, X] = [lines[i], lines[j]],
      w = X - x,
      mid = (x + X) / 2,
      top = roofLevel(frame, n),
      left = Math.max(x, from)
    // Dark louvres to the half-sunk car park
    ruled(k, [x, X, base, plinth - 0.24, -0.2], 'perforated:#5d6367', (plinth - base) / 0.12, 0.1)
    const change = plinth + Math.min(n, brick) * storey
    plane(k, left, X, plinth, change, -depth, buff)
    if (top - change > 0.4) boards(k, left, X, change, top, -depth)
    k.box((left + X) / 2, top - 0.13, -depth + 0.06, X - left, 0.34, 0.14, frameWhite)
    for (let f = 0; f < n; f++) {
      const y = plinth + f * storey
      k.box(mid, y - 0.125, -depth / 2, w, 0.25, depth, 'matte:#74787a')
      bars(k, x, X, y + 0.08, 1.04, -0.11)
    }
    // The frame stands open above the roof.
    for (const z of [-0.075, -depth]) k.box(mid, top + crown - 0.07, z, w, 0.14, 0.14, steel)
    const rafters = Math.round(w / 5)
    for (let r = 0.5; r < rafters; r++)
      k.box(x + (r / rafters) * w, top + crown - 0.07, -depth / 2, 0.08, 0.1, depth, steel)
    i = j
  }
  // Side of an end balcony or of a taller part, seen from the lower roof
  const side = (i: number, s: number, from: number, to: number) =>
    k.at(lines[i], 0, 0, (s * Math.PI) / 2, () => {
      const [a, b] = s < 0 ? [-depth, 0] : [0, depth]
      for (let f = from; f < to; f++) bars(k, a, b, plinth + f * storey + 0.08, 1.04, -0.05)
      if (!from) ruled(k, [a, b, base, plinth - 0.24, -0.06], 'perforated:#5d6367', (plinth - base) / 0.12, 0.1)
    })
  lines.forEach((x, i) => {
    const l = storeys[i - 1] ?? 0,
      r = storeys[i] ?? 0,
      top = roofLevel(frame, Math.max(l, r)) + crown
    const u = Math.min(lines[last] - 0.075, Math.max(lines[0] + 0.075, x))
    k.box(u, (base + top) / 2, -0.075, 0.15, top - base, 0.15, steel)
    const stub = roofLevel(frame, Math.min(l || r, r || l)) - 0.1
    k.box(u, (stub + top) / 2, -depth, 0.12, top - stub, 0.12, steel)
    k.box(u, top - 0.07, -depth / 2, 0.12, 0.14, depth, steel)
    if (l !== r && (l < r ? i || open[0] : i < last || open[1]))
      side(i, l < r ? -1 : 1, Math.min(l, r), Math.max(l, r))
    // Coloured screens part the balconies of neighbouring flats.
    if (l && r && i % 2 === 0)
      for (let f = 0; f < Math.min(l, r); f++) {
        const y = plinth + f * storey
        k.at(x, 0, 0, Math.PI / 2, () =>
          ruled(
            k,
            [0.2, depth - 0.05, y, y + 2.3, 0],
            (i + f) % 3 ? 'perforated:#3f6da6' : 'perforated:#2f8a45',
            15,
            0.2
          )
        )
      }
  })
  for (let b = 0; b < last; b++) {
    const w = lines[b + 1] - lines[b],
      mid = (lines[b] + lines[b + 1]) / 2
    for (let f = 0; f < storeys[b]; f++) {
      const y = plinth + f * storey
      if (w > 3)
        for (const s of [-1, 1]) {
          const u = mid + s * w * 0.21
          plane(k, u - 0.6, u + 0.6, y, y + 2.2, -depth + 0.02, frameWhite)
          plane(k, u - 0.44, u + 0.44, y + 0.12, y + 2.06, -depth + 0.034, glass)
        }
      for (const [u, tint, wide = 0.95] of panels(b, f))
        ruled(k, [u - wide / 2, u + wide / 2, y, y + storey - 0.25, -0.03], louvre[tint], 19, 0.19)
    }
  }
}

const tints: Tint[] = ['blue', 'green', 'grey', 'blue', 'pale', 'grey', 'green', 'blue', 'pale']
/**
 * Louvres slide, so their places are an estimate wherever no photograph shows
 * them. Most stand against a post, alone or in pairs, and shift on alternate floors.
 */
export function rhythm(lines: number[], seed: number, strips: number[] = []): Frame['panels'] {
  return (b, f) => {
    const l = lines[b],
      r = lines[b + 1],
      n = (b * 5 + (f % 2) * 3 + f * 2 + seed) % 7
    if (strips.includes(b)) return [[(l + r) / 2, 'clad', r - l - 0.16]]
    const tint = (i: number) => tints[(b * 4 + f * 7 + seed + i) % 9]
    const left: Louvre = [l + 0.56, tint(0)],
      right: Louvre = [r - 0.56, tint(1)],
      inner: Louvre = [r - 1.53, tint(2)],
      middle: Louvre = [(l + r) / 2, tint(3)]
    return [[left], [right, inner], [right], [left, middle], [inner], [left, right], [right, middle]][n]
  }
}

/** Buff brick below, white boards above, and rows of small white windows. */
export function rearWall(
  k: Kit,
  x: number,
  X: number,
  base: number,
  top: number,
  change: number,
  { plinth, storey, seed = 0, bare = false }: { plinth: number; storey: number; seed?: number; bare?: boolean }
) {
  const w = X - x
  plane(k, x, X, base, Math.min(change, top), 0, buff)
  if (top > change + 0.4) boards(k, x, X, change, top, 0.03)
  k.box((x + X) / 2, top - 0.12, 0.05, w, 0.32, 0.12, frameWhite)
  if (bare || w < 1.8) return
  const n = Math.max(1, Math.round(w / 3.3)),
    floors = Math.round((top - 0.3 - plinth) / storey)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n) * w,
      kind = (i + seed) % 4
    for (let f = 0; f < floors; f++) {
      const y = plinth + f * storey
      if (kind === 1 && f) juliet(k, u, y + 0.1, true)
      else pane(k, u, y + 0.95, kind === 2 ? 0.9 : 1.2, 1.2, { lights: kind === 2 ? 1 : 2, flat: f > 0 })
    }
    if (i % 2) ruled(k, [u - 1.1, u + 1.1, 0.2, plinth - 0.2, 0.02], 'perforated:#6b7174', 6, 0.08)
    if (i % 5 === 3) k.box(u + 1.4, (base + top) / 2 - 0.1, 0.06, 0.09, top - base - 0.3, 0.09, steel)
  }
}

/** Front of a boarded stair tower. Its corner, on the left, holds the stair windows and the door. */
export function towerFront(
  k: Kit,
  w: number,
  base: number,
  top: number,
  { plinth, storey, step }: { plinth: number; storey: number; step: number }
) {
  const split = 3.4,
    u = 1.75,
    ground = plinth + storey - 1
  plane(k, 0, w, base, ground, 0, buff)
  boards(k, 0, split, ground, top, 0, taupe, '#71695e')
  boards(k, split, w, ground, top)
  for (const x of [0.05, split, w - 0.05])
    k.box(x, (ground + top) / 2, 0.02, 0.1, top - ground, 0.08, frameWhite)
  k.box(w / 2, top - 0.12, 0.05, w + 0.1, 0.32, 0.12, frameWhite)
  pane(k, u, ground + 0.12, 2.3, 1, { frame: paleBlue, lights: 2 })
  for (let y = plinth + storey + 0.55; y + 2.4 < top; y += storey)
    pane(k, u, y, 2.3, 2.3, { frame: paleBlue, lights: 2, rows: 3, flat: y > 8 })
  for (let y = plinth + storey + 0.95; y + 1.4 < top; y += storey) pane(k, 5.3, y, 0.95, 1.15, { flat: y > 8 })
  // Glazed blue doors under a canopy on two posts
  k.box(u, step + 1.15, 0.03, 2, 2.35, 0.1, 'enamel:#3f83ad')
  for (const s of [-1, 1])
    plane(k, u + s * 0.48 - 0.36, u + s * 0.48 + 0.36, step + 0.75, step + 2.1, 0.09, glass)
  k.box(u, step + 1.35, 0.09, 0.05, 2.1, 0.04, 'enamel:#2f6688')
  k.box(3.55, step + 1.55, 0.03, 0.5, 1.5, 0.07, 'enamel:#3f83ad')
  k.box(u + 0.3, ground - 0.13, 0.55, 4.3, 0.26, 1.2, frameWhite)
  k.box(u + 0.3, ground + 0.02, 0.55, 4.34, 0.05, 1.24, slabGrey)
  for (const x of [0.1, 3.9])
    k.cyl(x, (step + ground) / 2 - 0.15, 1, 0.045, 0.045, ground - step - 0.1, 'metal:#9aa1a4', 8)
}
/** The short side of a stair tower beside its glazed corner, with narrow windows. */
export function towerSide(
  k: Kit,
  w: number,
  base: number,
  top: number,
  { plinth, storey }: { plinth: number; storey: number },
  boarded: boolean
) {
  const ground = plinth + storey - 1
  plane(k, 0, w, base, ground, 0, buff)
  k.box(w / 2, top - 0.12, 0.05, w, 0.32, 0.12, frameWhite)
  if (!boarded) return boards(k, 0, w, ground, top)
  boards(k, 0, w, ground, top, 0, taupe, '#71695e')
  for (let y = plinth + storey + 0.55; y + 2 < top; y += storey) {
    pane(k, w / 2, y, 0.6, 1.9, { flat: y > 8 })
    plane(k, w / 2 - 0.2, w / 2 + 0.2, y + 0.5, y + 1.05, 0.084, 'matte:#6fa3c4')
  }
}

/** Draw along one edge of a footprint, from its first point at x = 0. `base` is below the ground. */
export function edge(k: Kit, site: Feature, i: number, paint: (w: number, base: number) => void) {
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    paint(length(a, b), k.scope === 'building' ? -0.12 : wallProfile(a, b, foundationLevel(site), -0.12).base)
  )
}
/** Level roof over a convex outline in the current frame, in the order of a footprint. */
export function deck(k: Kit, outline: Vec2[], y: number, tint = slabGrey) {
  sheet(
    k,
    outline.map(([x, z]) => [x, y, z]),
    tint
  )
}
/** A boarded wall above a lower roof, between two points of the current frame. They run left to right as seen. */
export function upstand(k: Kit, a: Vec2, b: Vec2, y: number, Y: number) {
  const w = length(a, b)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    boards(k, 0, w, y, Y)
    k.box(w / 2, Y - 0.12, 0.05, w, 0.32, 0.12, frameWhite)
  })
}
/** Vents and a lift housing on a roof. */
export function vents(k: Kit, spots: Vec2[], y: number) {
  for (const [i, [x, z]] of spots.entries())
    if (i % 3) k.cyl(x, y + 0.3, z, 0.14, 0.14, 0.6, 'metal:#8f9494', 8)
    else k.box(x, y + 0.45, z, 1.6, 0.9, 1.2, 'metal:#8f9494')
}
