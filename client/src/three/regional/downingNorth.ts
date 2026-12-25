import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Masonry of the chapel, the ranges beside it and the library of Downing College.
// Unless noted, parts are in wall space with +Z outdoors and y above the floor of
// the range. The bay design follows two photographs of the chapel front:
// ECetc Church Photos, 29 July 2026, CC BY 4.0, and The wub, 14 March 2024,
// CC BY-SA 4.0, both on Wikimedia Commons. Its heights are scaled to the parapet
// in the Environment Agency 1 m lidar.
export const ashlar = 'portland:#d6c9b8',
  warm = 'portland:#d9c5a6',
  pink = 'portland:#dac6b8',
  terry = 'portland:#dfdad1',
  pale = 'portland:#bcb8b3',
  weathered = 'portland:#a5a19a',
  grey = 'portland:#aca8a3',
  slate = 'slate:#7f8692',
  lead = 'metal:#b4b8bb',
  joinery = '#efece4',
  pipe = 'metal:#77736b',
  gravel = 'aggregate:#cdb998',
  iron = 'metal:#1d1f20'
const flashing = 'portland:#79766f',
  vent = 'matte:#4b4338',
  oak = 'matte:#5d4636'
const glass = ['glass:#354153', 'glass:#2e3643', 'glass:#3d4958', 'glass:#354153', 'glass:#7f898b']

const area = ([a, b, c]: Vec2[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** Fill an outline and its holes in the plane at z, facing +Z. */
export function fill(k: Kit, outline: Vec2[], z: number, finish: string, holes: Vec2[][] = []) {
  const [ring, ...cuts] = [outline, ...holes].map((r) => r.map(([x, y]) => new Vector2(x, y)))
  const points = [outline, ...holes].flat()
  for (const face of ShapeUtils.triangulateShape(ring, cuts)) {
    const t = face.map((i) => points[i]),
      size = area(t)
    if (Math.abs(size) < 1e-6) continue
    const [a, b, c] = (size > 0 ? t : [t[0], t[2], t[1]]).map(([x, y]): P3 => [x, y, z])
    k.tri(a, b, c, finish)
  }
}

/** The faces along an outline between two depths. They look outwards, or into an opening. */
function edges(k: Kit, outline: Vec2[], back: number, front: number, finish: string, inwards = false) {
  let run = 0
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length],
      next = run + length(p, q)
    const [a, b] = inwards ? [q, p] : [p, q],
      [s, t] = inwards ? [next, run] : [run, next]
    const corner = ([x, y]: Vec2, z: number): P3 => [x, y, z]
    const uv = [
      [s, front],
      [s, back],
      [t, back],
      [t, front],
    ] as Vec2[]
    k.tri(corner(a, front), corner(a, back), corner(b, back), finish, [uv[0], uv[1], uv[2]])
    k.tri(corner(a, front), corner(b, back), corner(b, front), finish, [uv[0], uv[2], uv[3]])
    run = next
  })
}

/** A solid with one outline from back to front. List the outline anticlockwise as seen from +Z. */
export function prism(k: Kit, outline: Vec2[], back: number, front: number, finish: string) {
  fill(k, outline, front, finish)
  edges(k, outline, back, front, finish)
}

export const circle = (x: number, y: number, r: number, n = 12): Vec2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n
    return [x + r * Math.cos(a), y + r * Math.sin(a)]
  })
const rect = (x: number, y: number, w: number, h: number): Vec2[] => [
  [x - w / 2, y],
  [x + w / 2, y],
  [x + w / 2, y + h],
  [x - w / 2, y + h],
]

/** An opening by its middle, its sill, its width and its height. */
export type Hole = { x: number; y: number; w: number; h: number; arch?: boolean }
function outlineOf({ x, y, w, h, arch }: Hole, n = 10): Vec2[] {
  if (!arch) return rect(x, y, w, h)
  const spring = y + h - w / 2
  return [
    [x - w / 2, y],
    [x + w / 2, y],
    ...Array.from({ length: n + 1 }, (_, i): Vec2 => {
      const a = (i * Math.PI) / n
      return [x + (w / 2) * Math.cos(a), spring + (w / 2) * Math.sin(a)]
    }),
  ]
}

type Masonry = { depth?: number; seed?: number; blocks?: number; tints?: string[] }
/** Ashlar in the plane z = 0 with openings, their reveals and some blocks of another colour. */
export function pierced(
  k: Kit,
  [left, right]: Vec2,
  [base, top]: Vec2,
  finish: string,
  holes: Hole[] = [],
  { depth = 0.14, seed = 1, blocks = 0, tints = [warm, pink, pink] }: Masonry = {}
) {
  const rand = rng(seed * 7919 + 13),
    single: Hole[] = []
  // Blocks keep to courses, clear of each other. Each fills its own hole, so nothing flickers.
  for (let i = 0; i < blocks; i++) {
    const w = 0.5 + rand(0.55),
      h = 0.34
    const x = left + 0.1 + w / 2 + rand(right - left - w - 0.2),
      y = Math.floor((base + 0.9 + rand(top - base - 1.4)) / h) * h + 0.02
    const block = { x, y, w, h: h - 0.01 }
    const meets = (b: Hole) =>
      Math.abs(b.x - x) < (b.w + w) / 2 + 0.06 && y < b.y + b.h + 0.05 && b.y < y + h + 0.05
    if (![...holes, ...single].some(meets)) single.push(block)
  }
  const cuts = holes.map((hole) => outlineOf(hole))
  fill(
    k,
    [
      [left, base],
      [right, base],
      [right, top],
      [left, top],
    ],
    0,
    finish,
    [...cuts, ...single.map((b) => outlineOf(b))]
  )
  for (const ring of cuts) edges(k, ring, -depth, 0, finish, true)
  for (const b of single) fill(k, outlineOf(b), 0, tints[Math.floor(rand(tints.length))])
}

/** A level moulding across a wall. `ends` lengthens it round outer corners, by the share of `out`. */
export function course(
  k: Kit,
  w: number,
  [y, top]: Vec2,
  out: number,
  finish: string,
  [l, r]: Vec2 = [0, 0],
  back = 0.05
) {
  k.box((r - l) * (out / 2), (y + top) / 2, (out - back) / 2, w + (l + r) * out, top - y, out + back, finish)
}

/** A course along the foot of a wall that leaves the width of a doorway open. */
export function plinth(
  k: Kit,
  w: number,
  y: Vec2,
  out: number,
  finish: string,
  [l, r]: Vec2,
  ends: Vec2 = [0, 0]
) {
  const parts: [number, number, Vec2][] = [
    [-w / 2, l, [ends[0], l < w / 2 ? 0 : ends[1]]],
    [r, w / 2, [0, ends[1]]],
  ]
  for (const [a, b, turn] of parts)
    if (b - a > 0.05) k.at((a + b) / 2, 0, 0, 0, () => course(k, b - a, y, out, finish, turn))
}

/** Painted frame, glass and thin glazing bars, set back in an opening. */
export function panes(
  k: Kit,
  { x, y, w, h }: Hole,
  cols: number,
  rows: number,
  kind: 'sash' | 'casement' | 'fixed' = 'sash',
  seed = Math.floor(Math.abs(x * 13 + y * 7)),
  back = -0.13
) {
  const edge = 0.055,
    wide = w - 2 * edge,
    high = h - 2 * edge,
    mid = y + h / 2
  for (const s of [-1, 1]) {
    k.box(x + (s * (w - edge)) / 2, mid, back + 0.035, edge, h, 0.07, joinery)
    k.box(x, mid + (s * (h - edge)) / 2, back + 0.035, wide, edge, 0.07, joinery)
  }
  fill(k, rect(x, y + edge, wide, high), back + 0.02, glass[seed % glass.length])
  if (kind === 'sash') k.box(x, mid, back + 0.036, wide, 0.055, 0.06, joinery)
  if (kind === 'casement') k.box(x, mid, back + 0.036, 0.08, high, 0.06, joinery)
  for (let i = 1; i < cols; i++)
    if (kind !== 'casement' || i * 2 !== cols)
      fill(k, rect(x + (i / cols - 0.5) * wide, y + edge, 0.026, high), back + 0.034, joinery)
  for (let i = 1; i < rows; i++)
    if (kind !== 'sash' || i * 2 !== rows)
      fill(k, rect(x, y + edge + (i / rows) * high - 0.013, wide, 0.026), back + 0.034, joinery)
}

/** A pair of panelled leaves whose face lies at z. */
export function doubleDoor(
  k: Kit,
  { x, y, w, h }: Hole,
  finish: string,
  rows: number[] = [0.24, 0.42, 0.24],
  z = -0.24
) {
  for (const s of [-1, 1]) {
    const mid = x + (s * w) / 4
    k.box(mid, y + h / 2, z - 0.03, w / 2 - 0.012, h, 0.06, finish)
    let up = 0.07
    for (const share of rows) {
      const high = share * (h - 0.07 * (rows.length + 1)) * (1 / rows.reduce((a, b) => a + b))
      k.box(mid, y + up + high / 2, z + 0.012, w / 2 - 0.2, high, 0.03, finish)
      up += high + 0.07
    }
    k.box(x + s * 0.07, y + h * 0.42, z + 0.035, 0.05, 0.05, 0.07, 'metal:#b59a5b')
  }
}

/** Solid stone steps against a wall, wider at the bottom. */
export function flight(k: Kit, x: number, w: number, n: number, finish = grey, tread = 0.3, rise = 0.15) {
  for (let i = 0; i < n; i++) {
    const out = (n - i) * tread,
      top = (i + 1) * rise
    k.box(x, (top - 0.3) / 2, out / 2, w + (n - 1 - i) * 0.24, top + 0.3, out, finish)
  }
}

/** Square stone chimney with a moulded cap and clay pots. */
export function chimney(k: Kit, x: number, z: number, from: number, top: number, w = 1.3, d = 0.8, pots = 3) {
  k.box(x, (from + top) / 2, z, w, top - from, d, pale)
  k.box(x, top - 0.52, z, w + 0.1, 0.09, d + 0.1, weathered)
  k.box(x, top - 0.15, z, w + 0.16, 0.12, d + 0.16, weathered)
  k.box(x, top - 0.05, z, w + 0.28, 0.1, d + 0.28, pale)
  for (let i = 0; i < pots; i++)
    k.cyl(x + (i - (pots - 1) / 2) * 0.36, top + 0.13, z, 0.1, 0.13, 0.26, '#b58a64', 8)
}

/** Cast-iron pipe with a square head and collars. */
export function downpipe(k: Kit, x: number, top = 8.86, finish = pipe) {
  k.rod(x, 0.2, 0.15, x, top - 0.4, 0.15, 0.055, finish, 6)
  k.box(x, top - 0.16, 0.18, 0.36, 0.32, 0.3, finish)
  k.box(x, top + 0.02, 0.18, 0.42, 0.05, 0.36, finish)
  k.cyl(x, top - 0.42, 0.16, 0.16, 0.06, 0.2, finish, 4, 0, Math.PI / 4)
  for (const y of [1.05, 3.5, 5.3, 7.1]) k.box(x, y, 0.1, 0.22, 0.07, 0.2, finish)
  k.box(x, 0.12, 0.2, 0.24, 0.18, 0.28, finish)
}

/** Slate roof behind a parapet, with lead along the ridge and hips. A hip of zero leaves that end open. */
export function slates(
  k: Kit,
  [left, right]: Vec2,
  [back, front]: Vec2,
  [eaves, ridge]: Vec2,
  [l, r]: Vec2 = [0, 0]
) {
  const z = (back + front) / 2
  const a: P3 = [left, eaves, front],
    b: P3 = [right, eaves, front],
    c: P3 = [right, eaves, back],
    d: P3 = [left, eaves, back],
    p: P3 = [left + l, ridge, z],
    q: P3 = [right - r, ridge, z]
  sheet(k, [a, b, q, p], slate)
  sheet(k, [c, d, p, q], slate)
  if (r) sheet(k, [b, c, q], slate)
  if (l) sheet(k, [d, a, p], slate)
  const roll = (u: P3, v: P3) => k.rod(...u, ...v, 0.075, lead, 6)
  roll(p, q)
  if (r) [b, c].forEach((corner) => roll(corner, q))
  if (l) [a, d].forEach((corner) => roll(corner, p))
}

/** Whether each end of a wall is an outer corner of its ring, as 1 or 0. */
export function corners(ring: Vec2[], i: number): Vec2 {
  const n = ring.length,
    turn = (j: number) => area([ring[(j + n - 1) % n], ring[j % n], ring[(j + 1) % n]])
  // The rings run so that an outer corner turns to the left on the map, with z south.
  return [turn(i) < 0 ? 1 : 0, turn(i + 1) < 0 ? 1 : 0]
}

type Front = {
  w: number
  /** Foot of the wall below the floor. */
  base: number
  /** Middle of each bay from the left end. */
  bays?: number[]
  door?: number
  pipes?: number[]
  /** A back wall has the same storeys with plain openings. */
  rear?: boolean
  /** A bay with a blank wall on the top floor. */
  blank?: number
  /** Leaves out the ground floor, above a lower building. */
  above?: number
  ends?: Vec2
  seed?: number
}
/** One front of the three-storey ranges, up to the top of the blocking course. */
export function range(k: Kit, front: Front) {
  const { w, base, bays = [], door, pipes = [], rear, blank, above, ends = [0, 0], seed = 1 } = front
  const at = (u: number) => u - w / 2
  const low: Hole[] =
      above === undefined
        ? bays.filter((u) => u !== door).map((u) => ({ x: at(u), y: 1.3, w: 1.27, h: 1.95 }))
        : [],
    first: Hole[] = bays.map((u) => ({ x: at(u), y: 4.4, w: 1.1, h: 2.2 })),
    attic: Hole[] = bays
      .filter((u) => u !== blank)
      .flatMap((u) => [-0.95, 0.95].map((s) => ({ x: at(u + s), y: 7.7, w: 1, h: 1.1 })))
  const entry: Hole | undefined = door === undefined ? undefined : { x: at(door), y: 0.3, w: 1.3, h: 2.6 }
  pierced(
    k,
    [-w / 2, w / 2],
    [above ?? base, 9.02],
    ashlar,
    [...low, ...first, ...attic, ...(entry ? [entry] : [])],
    { depth: 0.24, seed, blocks: Math.round(w * (rear ? 0.8 : 2.2)) }
  )
  for (const hole of low) panes(k, hole, 5, 5, 'sash')
  for (const hole of first) panes(k, hole, 4, 6, 'sash')
  for (const hole of attic) panes(k, hole, 4, 3, 'casement')

  if (above === undefined) {
    // The plinth stops at the stone frame of the door.
    const gap: Vec2 = entry ? [entry.x - 0.95, entry.x + 0.95] : [w / 2, w / 2]
    plinth(k, w, [base, 0.28], 0.1, ashlar, gap, ends)
    plinth(k, w, [0.28, 0.8], 0.06, ashlar, gap, ends)
    plinth(k, w, [0.8, 0.88], 0.09, weathered, gap, ends)
    course(k, w, [3.66, 3.86], 0.08, ashlar, ends)
    course(k, w, [3.86, 3.9], 0.1, weathered, ends)
  }
  course(k, w, [7.42, 7.53], 0.06, ashlar, ends)
  course(k, w, [8.9, 9.02], 0.14, ashlar, ends)
  course(k, w, [9.02, 9.2], 0.36, ashlar, ends)
  course(k, w, [9.2, 9.235], 0.39, flashing, ends)
  course(k, w, [9.235, 9.6], 0.02, pale, ends, 0.32)
  course(k, w, [9.6, 9.96], -0.02, pale, ends, 0.32)
  course(k, w, [9.96, 10.04], 0.05, weathered, ends, 0.37)

  const grille = (x: number, y: number, wide: number) => fill(k, rect(x, y, wide, 0.13), 0.004, vent)
  for (const { x } of first) {
    if (!rear) {
      // A flat architrave with small ears, a lip along its head and a sill.
      for (const s of [-1, 1]) {
        k.box(x + s * 0.65, 5.47, 0.02, 0.2, 2.26, 0.07, ashlar)
        k.box(x + s * 0.79, 6.6, 0.02, 0.09, 0.34, 0.07, ashlar)
      }
      k.box(x, 6.69, 0.02, 1.5, 0.18, 0.07, ashlar)
      k.box(x, 6.8, 0.04, 1.74, 0.05, 0.14, weathered)
      grille(x, 7.18, 0.42)
    }
    k.box(x, 4.33, 0.05, rear ? 1.34 : 1.68, 0.12, 0.22, weathered)
    grille(x, 4.02, 0.5)
  }
  for (const { x } of low) {
    k.box(x, 1.26, 0, 1.33, 0.08, 0.16, weathered)
    k.at(x, 0, 0.06, 0, () => grille(0, 0.42, 0.5))
  }
  for (const u of pipes) downpipe(k, at(u))
  if (!entry) return
  doubleDoor(k, entry, oak)
  for (const s of [-1, 1]) {
    k.box(entry.x + s * 0.8, 1.57, 0.03, 0.3, 3.2, 0.1, ashlar)
    k.box(entry.x + s * 0.8, 3.24, 0.09, 0.22, 0.18, 0.2, ashlar)
  }
  k.box(entry.x, 3.03, 0.03, 1.3, 0.28, 0.1, ashlar)
  k.box(entry.x, 3.4, 0.14, 2.3, 0.14, 0.34, weathered)
  flight(k, entry.x, 2.1, 2, grey)
}

/** Fluted shaft between two heights, with sharp edges as on a Doric column. */
export function fluted(k: Kit, x: number, z: number, [y, top]: Vec2, [r, R]: Vec2, finish: string, n = 20) {
  const ring = (radius: number, level: number) =>
    Array.from({ length: 2 * n }, (_, i): P3 => {
      const a = (i * Math.PI) / n,
        s = radius * (i % 2 ? 0.915 : 1)
      return [x + s * Math.sin(a), level, z + s * Math.cos(a)]
    })
  const low = ring(r, y),
    high = ring(R, top),
    step = (r * Math.PI) / n
  low.forEach((a, i) => {
    const j = (i + 1) % low.length,
      uv: Vec2[] = [
        [i * step, y],
        [(i + 1) * step, y],
        [(i + 1) * step, top],
        [i * step, top],
      ]
    k.tri(a, low[j], high[j], finish, [uv[0], uv[1], uv[2]])
    k.tri(a, high[j], high[i], finish, [uv[0], uv[2], uv[3]])
  })
}

/** Low gable in stone: a plain field and a sloping cornice in two layers. Its foot is at y. */
export function gable(k: Kit, half: number, y: number, rise: number, z: number, out: number, finish: string) {
  const thick = 0.24,
    slope = Math.hypot(half, rise) / half
  fill(
    k,
    [
      [-half, y],
      [half, y],
      [0, y + rise],
    ],
    z,
    finish
  )
  const band = (from: number, to: number): Vec2[] => {
    const run = (n: number) => (n * slope * half) / rise
    return [
      [-half - run(to), y],
      [-half - run(from), y],
      [0, y + rise + from * slope],
      [half + run(from), y],
      [half + run(to), y],
      [0, y + rise + to * slope],
    ]
  }
  prism(k, band(-thick, 0), z, z + out, finish)
  prism(k, band(0, 0.07), z, z + out + 0.07, weathered)
}

/** Palmette ornament on a small base, seen from both sides. */
export function palmette(k: Kit, x: number, y: number, z: number, h: number, finish: string) {
  k.box(x, y + 0.05, z, h * 0.55, 0.1, 0.16, finish)
  for (const turn of [0, Math.PI])
    k.at(x, y + 0.1, z, turn, () => {
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.38,
          tall = h * (0.9 - 0.09 * Math.abs(i)),
          [s, c] = [Math.sin(a), Math.cos(a)]
        const point = (u: number, v: number): Vec2 => [u * c + v * s, v * c - u * s]
        fill(
          k,
          [point(0, 0), point(h * 0.09, tall * 0.7), point(0, tall), point(-h * 0.09, tall * 0.7)],
          0.03,
          finish
        )
      }
    })
}
