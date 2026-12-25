import type { Feature, Vec2 } from '../../geo'
import { masonry, opening, panel } from '../blocks/botolphMasonry'
import { sashWindow } from '../blocks/sashWindow'
import type { Kit } from '../kit'
import { foliage, leafCard } from '../plants'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Shared by the East Range, the Master's Lodge, the Porter's Lodge, the Heong
// Gallery and First Court of Downing College. Sizes are metres. Tints follow the
// photographs named in each file and match the other ranges of the college.
export const ketton = 'portland:#e0dad0',
  warm = 'portland:#dccfb9',
  greyed = 'portland:#cfcbc4',
  stained = 'portland:#bdb6a8',
  weathered = 'portland:#a5a19a',
  gault = 'stock:#efe6d8',
  // Plain, since the brick scan would smear over the narrow sides of an opening
  reveal = 'matte:#a9977d',
  headers = 'stock:#7d7568',
  slate = 'slate:#7f8692',
  lead = 'metal:#b4b8bb',
  gravel = 'aggregate:#cdb998',
  iron = 'metal:#1d1f20',
  oak = 'matte:#7a6a5a',
  freshOak = 'matte:#d0a06c',
  white = '#efece4',
  glass = 'glass:#354153'

/**
 * Draw in the frame of one edge of the outline: X along it from its first corner,
 * +Z outdoors. The ring keeps its order, so +Z also faces outdoors on every wall
 * drawn from one of its corners to the next.
 */
export function framed(k: Kit, site: Feature, edge: number, paint: (ring: Vec2[]) => void) {
  const { points } = site,
    a = points[edge],
    b = points[(edge + 1) % points.length],
    w = length(a, b),
    [c, s] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  const ring = points.map(([x, z]): Vec2 => {
    const [u, v] = [x - a[0], z - a[1]]
    return [u * c + v * s, v * c - u * s]
  })
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(ring))
}

/** An opening by the distance of its middle from the left end of a wall. */
export type Hole = { x: number; w: number; sill: number; head: number; depth?: number }

/** Wall with real openings. `paint` runs in its frame, with X from its left end. */
export function wall(
  k: Kit,
  p: Vec2,
  q: Vec2,
  [low, high]: Vec2,
  finish: string,
  holes: Hole[] = [],
  paint?: (w: number) => void
) {
  const w = length(p, q)
  k.at(p[0], 0, p[1], yawOf(p, q), () => {
    if (!holes.length) panel(k, w / 2, (low + high) / 2, 0, w, high - low, finish)
    else
      k.at(w / 2, 0, 0, 0, () =>
        masonry(
          k,
          w,
          low,
          high,
          finish,
          holes.map((o) => opening(o.x - w / 2, o.w, o.sill, o.head, o.depth ?? 0.13)),
          finish.startsWith('stock') ? reveal : ketton
        )
      )
    paint?.(w)
  })
}

/** Six over six sash in its opening. */
export const georgian = (k: Kit, { x, w, sill, head, depth = 0.13 }: Hole, paint = white) =>
  sashWindow(k, x, (sill + head) / 2, -depth, w, head - sill, 3, paint)

/** The same window with flat glazing bars, for the backs and the smaller fronts. */
export function lightSash(
  k: Kit,
  { x, w, sill, head, depth = 0.13 }: Hole,
  { across = 3, up = 4, rail = true, frame = white, tint = glass } = {}
) {
  const h = head - sill,
    y = (sill + head) / 2,
    z = -depth
  panel(k, x, y, z, w, h, tint)
  for (const s of [-1, 1]) {
    panel(k, x + s * (w / 2 - 0.035), y, z + 0.045, 0.07, h, frame)
    panel(k, x, y + s * (h / 2 - 0.035), z + 0.045, w - 0.14, 0.07, frame)
  }
  if (rail) k.box(x, y, z + 0.03, w - 0.12, 0.055, 0.06, frame)
  for (let i = 1; i < across; i++)
    panel(k, x + (i / across - 0.5) * (w - 0.06), y, z + 0.03, 0.028, h - 0.1, frame)
  for (let i = 1; i < up; i++)
    if (!rail || 2 * i !== up) panel(k, x, sill + (i * h) / up, z + 0.032, w - 0.1, 0.028, frame)
}

export const ledge = (k: Kit, { x, w, sill }: Hole, finish = ketton, out = 0.1, high = 0.12) =>
  k.box(x, sill - high / 2, out / 2 - 0.02, w + 0.24, high, out + 0.04, finish)

/** Flat arch of rubbed brick with splayed ends. */
export function flatArch(k: Kit, { x, w, head }: Hole, finish = 'stock:#f6ebd6', high = 0.3) {
  const a = w / 2,
    b = a + high * 0.4,
    z = 0.012
  k.tri([x - a, head, z], [x + a, head, z], [x + b, head + high, z], finish)
  k.tri([x - a, head, z], [x + b, head + high, z], [x - b, head + high, z], finish)
}

/**
 * Stone architrave with ears. A thin outer lip runs over the head and a short way
 * down both sides, and the jambs lean in very slightly towards the top.
 */
export function eared(k: Kit, { x, w, sill, head }: Hole, foot = sill, band = 0.2) {
  const h = head - foot
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + band / 2 + 0.012), foot + h / 2, 0.02, band, h, 0.07, ketton, 0, 0, s * 0.008)
    k.box(x + s * (w / 2 + band + 0.03), head - 0.16, 0.035, 0.07, 0.34, 0.1, ketton)
  }
  k.box(x, head + band / 2, 0.02, w + 2 * band, band, 0.08, ketton)
  k.box(x, head + band + 0.03, 0.05, w + 2 * band + 0.13, 0.07, 0.13, ketton)
}

/** Double doors of old panelled oak below a fixed panel. */
export function oakDoors(k: Kit, { x, w, sill, head, depth = 0.24 }: Hole, tint = oak) {
  const z = -depth,
    top = Math.min(sill + 2.3, head - 0.3),
    dark = 'matte:#63564a'
  panel(k, x, (sill + head) / 2, z, w, head - sill, dark)
  for (const s of [-1, 1]) {
    const mid = x + (s * w) / 4,
      half = w / 2 - 0.03
    // Stiles and rails stand in front of the panels.
    for (const t of [-1, 1])
      k.box(mid + t * (half / 2 - 0.05), (sill + top) / 2, z + 0.03, 0.1, top - sill, 0.05, tint)
    for (const [y, h] of [
      [sill + 0.12, 0.24],
      [sill + 0.95, 0.16],
      [top - 0.07, 0.14],
    ])
      k.box(mid, y, z + 0.028, half - 0.2, h, 0.046, tint)
    for (const [y, h] of [
      [sill + 0.55, 0.5],
      [(sill + 1.03 + top - 0.14) / 2, top - sill - 1.35],
    ])
      panel(k, mid, y, z + 0.03, half - 0.34, h, tint)
    const over = head - top - 0.12
    if (over > 0.2) panel(k, mid, top + 0.12 + over / 2, z + 0.03, half - 0.12, over - 0.12, tint)
  }
  k.box(x, top + 0.06, z + 0.06, w, 0.12, 0.12, tint)
  k.box(x + 0.09, sill + 1.02, z + 0.08, 0.04, 0.12, 0.05, iron)
}

/** Straight stone steps before a door, the lowest first. They grow by a tread to each side. */
export function doorSteps(k: Kit, x: number, sill: number, n = 2, wide = 1.75) {
  const rise = sill / n
  for (let i = 0; i < n; i++) {
    const out = 0.45 + (n - 1 - i) * 0.4,
      w = wide + (n - 1 - i) * 0.62,
      top = (i + 1) * rise
    k.box(x, (top - 0.2) / 2, out / 2 - 0.02, w, top + 0.2, out + 0.04, i ? ketton : greyed)
  }
  // Boot scrapers at both ends of the upper step
  for (const s of [-1, 1])
    for (const t of [0.12, 0.42]) k.box(x + s * (wide / 2 + 0.12), rise + 0.14, t, 0.025, 0.3, 0.025, iron)
}

/** Replaced and stained blocks of ashlar, set between the openings of a wall. */
export function patches(k: Kit, w: number, [low, high]: Vec2, holes: Hole[], count: number, seed: number) {
  const course = 0.37,
    rows = Math.floor((high - low) / course)
  let n = Math.abs(seed) * 7919 + 1
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < count; i++) {
    const size = 0.7 + rand() * 0.6,
      x = size / 2 + 0.1 + rand() * (w - size - 0.2),
      y = low + (Math.floor(rand() * rows) + 0.5) * course,
      tint = [warm, greyed, greyed, warm, 'portland:#d8cbb4'][Math.floor(rand() * 5)]
    const clear = (o: Hole) =>
      Math.abs(o.x - x) > (o.w + size) / 2 + 0.34 || y > o.head + 0.5 || y < o.sill - 0.45
    if (holes.every(clear)) panel(k, x, y, 0.012, size, course - 0.01, tint)
  }
}

/** One course of a moulding along a wall, reaching past either end. */
export function course(
  k: Kit,
  w: number,
  [low, high]: Vec2,
  out: number,
  finish: string,
  [l, r]: Vec2 = [0, 0]
) {
  k.box((w + r - l) / 2, (low + high) / 2, out / 2 - 0.03, w + l + r, high - low, out + 0.06, finish)
}

/** Broad stone or brick stack with a cap and a row of clay pots. */
export function stack(
  k: Kit,
  [x, z]: Vec2,
  [low, top]: Vec2,
  [w, d]: Vec2,
  finish: string,
  { cap = finish, pots = 3, along = true, pot = '#c9b48c' } = {}
) {
  k.box(x, (low + top) / 2, z, w, top - low, d, finish)
  k.box(x, top - 0.26, z, w + 0.1, 0.09, d + 0.1, cap)
  k.box(x, top - 0.06, z, w + 0.16, 0.14, d + 0.16, cap)
  for (let i = 0; i < pots; i++) {
    const t = (i - (pots - 1) / 2) * Math.min(0.42, (along ? w : d) / pots)
    k.cyl(x + (along ? t : 0), top + 0.18, z + (along ? 0 : t), 0.1, 0.13, 0.36, pot, 6)
  }
}

/** Pitched roof between two eaves of one height. The ridge runs along X or along Z. */
export function gabled(
  k: Kit,
  [l, r]: Vec2,
  [back, front]: Vec2,
  [eaves, ridge]: Vec2,
  finish: string,
  alongX = true
) {
  const turn = alongX ? 0 : Math.PI / 2,
    x = (l + r) / 2,
    z = (back + front) / 2,
    [w, d] = alongX ? [(r - l) / 2, (front - back) / 2] : [(front - back) / 2, (r - l) / 2]
  k.at(x, 0, z, turn, () => {
    sheet(
      k,
      [
        [-w, eaves, d],
        [w, eaves, d],
        [w, ridge, 0],
        [-w, ridge, 0],
      ],
      finish
    )
    sheet(
      k,
      [
        [w, eaves, -d],
        [-w, eaves, -d],
        [-w, ridge, 0],
        [w, ridge, 0],
      ],
      finish
    )
    k.rod(-w, ridge + 0.01, 0, w, ridge + 0.01, 0, 0.08, lead, 6)
  })
}

/** Low slate slopes on all four sides of a level top, with lead along the breaks. */
export function crested(k: Kit, [l, r]: Vec2, [back, front]: Vec2, [eaves, crest]: Vec2, run: number) {
  const outer: P3[] = [
    [l, eaves, front],
    [r, eaves, front],
    [r, eaves, back],
    [l, eaves, back],
  ]
  const inner: P3[] = [
    [l + run, crest, front - run],
    [r - run, crest, front - run],
    [r - run, crest, back + run],
    [l + run, crest, back + run],
  ]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    sheet(k, [outer[i], outer[j], inner[j], inner[i]], slate)
    k.rod(...outer[i], ...inner[i], 0.07, lead, 5)
    k.rod(...inner[i], ...inner[j], 0.07, lead, 5)
  }
  return inner
}

/** Level sheet facing up. */
export function flat(k: Kit, [l, r]: Vec2, [back, front]: Vec2, y: number, finish: string) {
  sheet(
    k,
    [
      [l, y, front],
      [r, y, front],
      [r, y, back],
      [l, y, back],
    ],
    finish
  )
}

/** Solid with four sides and a top, for footings, steps and low walls seen from all round. */
export const block = (k: Kit, [l, r]: Vec2, [back, front]: Vec2, [low, high]: Vec2, finish: string) =>
  k.box((l + r) / 2, (low + high) / 2, (back + front) / 2, r - l, high - low, front - back, finish)

/**
 * Fluted Greek Ionic column. The scrolls face local +Z, so the caller turns it.
 * Each flute is a groove between two narrow fillets.
 */
export function ionic(k: Kit, x: number, z: number, [low, top]: Vec2, [foot, neck]: Vec2) {
  const flutes = 24,
    base = low + 0.36,
    head = top - 0.52
  for (const [y, h, r] of [
    [low + 0.07, 0.14, 1.36],
    [low + 0.19, 0.12, 1.16],
    [low + 0.3, 0.12, 1.26],
  ])
    k.cyl(x, y, z, foot * r, foot * r, h, greyed, 18)
  // A slight swelling keeps the shaft from looking like a cone.
  const rings: Vec2[] = [
    [base, foot],
    [base + (head - base) * 0.45, foot - (foot - neck) * 0.33],
    [head, neck],
  ]
  const profile = Array.from({ length: flutes * 3 }, (_, i): Vec2 => {
    const turn = ((Math.floor(i / 3) + [0, 0.3, 0.65][i % 3]) * 2 * Math.PI) / flutes
    return [turn, i % 3 === 2 ? 0.9 : 1]
  })
  profile.push([2 * Math.PI, 1])
  const at = ([y, r]: Vec2, [turn, share]: Vec2): P3 => [
    x + Math.sin(turn) * r * share,
    y,
    z + Math.cos(turn) * r * share,
  ]
  for (let i = 1; i < rings.length; i++)
    for (let j = 1; j < profile.length; j++) {
      const [p, q] = [profile[j - 1], profile[j]],
        [u, v] = [p[0] * foot, q[0] * foot]
      const [a, b, c, d] = [at(rings[i - 1], p), at(rings[i - 1], q), at(rings[i], q), at(rings[i], p)]
      k.tri(a, b, c, ketton, [
        [u, a[1]],
        [v, b[1]],
        [v, c[1]],
      ])
      k.tri(a, c, d, ketton, [
        [u, a[1]],
        [v, c[1]],
        [u, d[1]],
      ])
    }
  k.cyl(x, head + 0.09, z, neck * 1.03, neck, 0.18, ketton, 18)
  k.cyl(x, head + 0.22, z, neck * 1.22, neck * 1.04, 0.1, greyed, 18)
  // Cushion between the scrolls, which hang below it on both sides
  k.box(x, top - 0.19, z, 0.86, 0.2, neck * 2.05, ketton)
  k.box(x, top - 0.045, z, 1.02, 0.09, neck * 2.25, ketton)
  for (const s of [-1, 1]) {
    const u = x + s * 0.43,
      y = top - 0.31
    k.cyl(u, y, z, 0.225, 0.225, neck * 2.1, ketton, 14, Math.PI / 2)
    const face = z + neck * 1.05
    k.cyl(u, y, face + 0.005, 0.165, 0.165, 0.03, stained, 12, Math.PI / 2)
    k.cyl(u, y, face + 0.015, 0.12, 0.12, 0.04, ketton, 10, Math.PI / 2)
    k.cyl(u, y, face + 0.025, 0.045, 0.045, 0.05, stained, 6, Math.PI / 2)
  }
}

/** Leaves on a wall over a dark core, widest at the middle height. */
export function creeper(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  color: string,
  count: number,
  seed: number,
  gaps: Hole[] = []
) {
  const { tints, light = 1 } = foliage(color)
  let n = seed
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < count; i++) {
    const v = rand(),
      narrow = 0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, 0.25 + v)),
      x = (l + r) / 2 + (rand() - 0.5) * (r - l) * narrow,
      y = low + v * (high - low),
      size = 0.5 + rand() * 0.4,
      lean = (rand() - 0.5) * 2.2,
      out = 0.05 + rand() * 0.22
    if (gaps.some((o) => Math.abs(o.x - x) < o.w / 2 + 0.05 && y > o.sill - 0.3 && y < o.head)) continue
    const [c, s] = [Math.cos(lean), Math.sin(lean)]
    leafCard(
      k,
      (across, up) => [
        x + s * size * up + c * size * 0.36 * across,
        y + c * size * up - s * size * 0.36 * across,
        out + 0.34 * size * up * (1 + (i % 3)) * 0.6 + 0.05 * across,
      ],
      tints[i % tints.length],
      [0.6 * light, 1.1 * light]
    )
  }
}

const oakFrame = 'matte:#bd8e5a'
/** Large oak window or screen, framed at the edge of its opening. */
export function oakWindow(k: Kit, { x, w, sill, head, depth = 0.12 }: Hole) {
  const z = -depth,
    h = head - sill,
    y = (sill + head) / 2
  panel(k, x, y, z, w, h, 'glass:#5a6a72')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.07), y, z + 0.07, 0.14, h, 0.16, oakFrame)
    k.box(x, y + s * (h / 2 - 0.07), z + 0.07, w - 0.28, 0.14, 0.16, oakFrame)
  }
}

/** The entrances of 2016 on both sides of First Court: one big pane and an oak door. */
export function oakEntrance(k: Kit, { x, w, sill, head }: Hole) {
  const left = x - w / 2,
    door = left + w - 0.62,
    mid = (sill + head) / 2
  oakWindow(k, { x: left + (w - 1.2) / 2, w: w - 1.2, sill: sill + 0.02, head, depth: 0.42 })
  k.box(door, mid, -0.3, 1.16, head - sill - 0.03, 0.1, freshOak)
  for (const s of [-1, 1]) k.box(door + s * 0.45, mid, -0.24, 0.2, head - sill - 0.03, 0.03, oakFrame)
  k.box(door - 0.45, sill + 1.15, -0.17, 0.09, 0.42, 0.1, 'metal:#7b7f80')
  k.box(x, sill + 0.01, -0.22, w, 0.05, 0.5, 'metal:#8b8e8d')
  // Thin steel canopy, tipped slightly forward
  k.box(x - 0.1, head + 0.13, 0.12, w + 0.8, 0.05, 0.75, 'metal:#a4a9ab', 0.05)
  k.box(x - 0.1, head + 0.08, 0.47, w + 0.8, 0.09, 0.03, 'metal:#a4a9ab')
}
