import type { Feature, Vec2 } from '../../geo'
import { elevation, masonry, opening, panel, sheet, type Opening, type Point } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { rng } from '../../art/pixel'

// Walls, tiled roofs and joinery shared by Magdalene's courts west of
// Magdalene Street. Footprint edges run left to right as seen from
// outdoors, so +Z always faces the lawn, the passage or the path.
export const iron = 'metal:#25272a'
export const white = '#ece9df'
const pane = 'glass:#4d5a60'

export const along = ([x, z]: Vec2, [u, v]: Vec2, d: number): Vec2 => {
  const t = d / Math.hypot(u - x, v - z)
  return [x + t * (u - x), z + t * (v - z)]
}

// Move each edge of a ring outdoors by its own distance and mitre the
// corners. Eaves and verges both start from the surveyed wall line.
export function outset(ring: Vec2[], by: number[]): Vec2[] {
  const n = ring.length
  const normal = (i: number) => {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % n]
    const w = Math.hypot(u - x, v - z)
    return [(z - v) / w, (u - x) / w]
  }
  return ring.map(([x, z], i) => {
    const j = (i + n - 1) % n
    const [a, b] = normal(j),
      [c, d] = normal(i)
    const det = a * d - b * c
    if (Math.abs(det) < 0.05) return [x + c * by[i], z + d * by[i]]
    return [x + (by[j] * d - b * by[i]) / det, z + (a * by[i] - c * by[j]) / det]
  })
}

// One slope of a roof, from any convex outline. Courses run level and
// the grain climbs the slope. The underside closes the eaves from below.
export function pitch(k: Kit, outline: Point[], tint: string, under?: string) {
  let nx = 0,
    ny = 0,
    nz = 0
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length]
    nx += (p[1] - q[1]) * (p[2] + q[2])
    ny += (p[2] - q[2]) * (p[0] + q[0])
    nz += (p[0] - q[0]) * (p[1] + q[1])
  })
  const points = ny < 0 ? outline.slice().reverse() : outline
  if (ny < 0) [nx, ny, nz] = [-nx, -ny, -nz]
  const run = Math.hypot(nx, nz),
    size = Math.hypot(run, ny)
  const e = run < 1e-5 ? [1, 0] : [nz / run, -nx / run]
  const lift = size / Math.max(run, 1e-5)
  const uv = ([x, y, z]: Point): Vec2 => [x * e[0] + z * e[1], run / size < 0.02 ? -z : y * lift]
  for (let i = 2; i < points.length; i++) {
    const t = [points[0], points[i - 1], points[i]]
    k.tri(t[0], t[1], t[2], tint, t.map(uv))
    if (under) {
      const [a, b, c] = t.map(([x, y, z]): Point => [x, y - 0.045, z])
      k.tri(a, c, b, under)
    }
  }
}

export const edge = (k: Kit, a: Point, b: Point, r: number, tint = iron, sides = 6) =>
  k.rod(...a, ...b, r, tint, sides)

// A pitched roof over four walls. The first edge carries the front eaves.
// Give an end a positive hip to slope it back, or leave a flush gable.
export function saddle(
  k: Kit,
  corners: Vec2[],
  eaves: number,
  ridge: number,
  {
    tint,
    wall,
    over = 0.24,
    verge = 0.1,
    hips = [0, 0],
    crest = 'slate:#8d5a46',
    under = '#4a443d',
    gutter = iron,
  }: {
    tint: string
    wall: string
    over?: number
    verge?: number
    hips?: [number, number]
    crest?: string
    under?: string
    gutter?: string
  }
) {
  const [a, b, c, d] = corners
  const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const left = mid(a, d),
    right = mid(b, c)
  const span = Math.hypot(a[0] - d[0], a[1] - d[1])
  const slope = (ridge - eaves) / (span / 2)
  const [A, B, C, D] = outset(corners, [over, hips[1] ? over : verge, over, hips[0] ? over : verge])
  const y = eaves - over * slope
  const at = (p: Vec2, h: number): Point => [p[0], h, p[1]]
  const L = at(along(left, right, hips[0] || -verge), ridge),
    R = at(along(right, left, hips[1] || -verge), ridge)
  const [e, f, g, h] = [A, B, C, D].map((p) => at(p, y))
  pitch(k, [e, f, R, L], tint, under)
  pitch(k, [g, h, L, R], tint, under)
  for (const [i, p, q, v] of [
    [0, d, a, [h, e, L]],
    [1, b, c, [f, g, R]],
  ] as [number, Vec2, Vec2, Point[]][]) {
    if (hips[i]) {
      pitch(k, v, tint, under)
      for (const u of v.slice(0, 2)) edge(k, u, v[2], 0.085, crest)
    } else gable(k, p, q, eaves, ridge, wall)
  }
  edge(k, L, R, 0.1, crest)
  if (gutter) {
    edge(k, [e[0], y - 0.02, e[2]], [f[0], y - 0.02, f[2]], 0.058, gutter)
    edge(k, [g[0], y - 0.02, g[2]], [h[0], y - 0.02, h[2]], 0.058, gutter)
    if (hips[0]) edge(k, [h[0], y - 0.02, h[2]], [e[0], y - 0.02, e[2]], 0.058, gutter)
    if (hips[1]) edge(k, [f[0], y - 0.02, f[2]], [g[0], y - 0.02, g[2]], 0.058, gutter)
  }
}

/** The triangle above the eaves, in the same plane as the wall from p to q. */
export function gable(k: Kit, p: Vec2, q: Vec2, eaves: number, ridge: number, tint: string) {
  const w = Math.hypot(q[0] - p[0], q[1] - p[1])
  k.tri([p[0], eaves, p[1]], [q[0], eaves, q[1]], [(p[0] + q[0]) / 2, ridge, (p[1] + q[1]) / 2], tint, [
    [-w / 2, eaves],
    [w / 2, eaves],
    [0, ridge],
  ])
}

type Paint = (w: number, base: number, grade: (x: number) => number) => void

// A complete storey-height wall with real openings. Openings are given
// from the left-hand end. A raised wall starts at `from` above a lower roof.
export function wall(
  k: Kit,
  site: Feature,
  a: Vec2,
  b: Vec2,
  top: number,
  tint: string,
  holes: Opening[] = [],
  paint?: (holes: Opening[], ...rest: Parameters<Paint>) => void,
  from?: number
) {
  elevation(k, site, a, b, (w, footing, grade) => {
    const base = from ?? footing
    const list = holes.map((o) => ({ ...o, x: o.x - w / 2 }))
    masonry(k, w, base, top, tint, list, tint)
    paint?.(list, w, base, grade)
  })
}

// An outline above a level base, in wall space. The crest runs from left to
// right. Turn it round for the back of a parapet seen from the roof side.
export function crested(k: Kit, crest: Vec2[], base: number, z: number, tint: string, back = false) {
  for (let i = 1; i < crest.length; i++) {
    const [x, y] = crest[i - 1],
      [u, v] = crest[i]
    if (u - x < 0.001) continue
    const p: Point[] = [
      [x, base, z],
      [u, base, z],
      [u, v, z],
      [x, y, z],
    ]
    if (back) p.reverse()
    k.tri(p[0], p[1], p[2], tint)
    k.tri(p[0], p[2], p[3], tint)
  }
}

export function coping(k: Kit, crest: Vec2[], z: number, depth: number, tint: string, thick = 0.1) {
  for (let i = 1; i < crest.length; i++) {
    const [x, y] = crest[i - 1],
      [u, v] = crest[i]
    k.box(
      (x + u) / 2,
      (y + v) / 2 + 0.02,
      z,
      Math.hypot(u - x, v - y) + thick * 0.72,
      thick,
      depth,
      tint,
      0,
      0,
      Math.atan2(v - y, u - x)
    )
  }
}

// Painted timber or metal casements at the back of an opening. `bars`
// counts the panes across and down one light. A thin dark bar reads as lead.
export function casement(
  k: Kit,
  o: Opening,
  lights: number,
  {
    bars = [1, 1],
    paint = white,
    bar = paint,
    glass = pane,
    sill,
    curtain,
  }: {
    bars?: [number, number]
    paint?: string
    bar?: string
    glass?: string
    sill?: string
    curtain?: string
  } = {}
) {
  const { x, w, sill: lo, head, depth } = o
  const h = head - lo,
    y = (lo + head) / 2,
    z = -depth
  panel(k, x, y, z, w, h, glass)
  if (curtain) {
    for (const s of [-1, 1]) panel(k, x + s * w * 0.39, y, z + 0.004, w * 0.17, h, curtain)
  }
  for (const s of [-1, 1]) k.box(x, y + s * (h / 2 - 0.03), z + 0.034, w, 0.06, 0.068, paint)
  const pitch = (w - 0.05) / lights
  for (let i = 0; i <= lights; i++)
    k.box(x + (i / lights - 0.5) * (w - 0.05), y, z + 0.036, i && i < lights ? 0.074 : 0.05, h, 0.072, paint)
  const [across, down] = bars
  for (let i = 0; i < lights; i++)
    for (let j = 1; j < across; j++)
      k.box(x + (i + j / across) * pitch - (w - 0.05) / 2, y, z + 0.014, 0.019, h - 0.1, 0.018, bar)
  for (let j = 1; j < down; j++) k.box(x, lo + (h * j) / down, z + 0.014, w - 0.1, 0.019, 0.018, bar)
  if (sill) k.box(x, lo - 0.035, 0.03 - depth / 2, w + 0.1, 0.07, depth + 0.1, sill)
}

// Close the corners above an arched head inside a square opening, with a
// soffit and one ring of gauged brick around it. The light or a blind
// tympanum stands behind, so its square corners never show.
export function archedHead(k: Kit, o: Opening, rise: number, tint: string, ring?: string, band = 0.22) {
  const { x, w, head, depth } = o
  const r = w / 2,
    n = rise > w * 0.3 ? 12 : 8
  const spring = head - rise
  const radius = (r * r + rise * rise) / (2 * rise),
    half = Math.asin(Math.min(1, r / radius)),
    reach = rise > radius ? Math.PI - half : half
  const point = (i: number, extra = 0): Vec2 => {
    const t = (i / n) * 2 * reach - reach
    return [x + (radius + extra) * Math.sin(t), head - radius + (radius + extra) * Math.cos(t)]
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = point(i),
      [c, d] = point(i + 1)
    k.tri([a, b, 0], [c, d, 0], [c, head, 0], tint)
    k.tri([a, b, 0], [c, head, 0], [a, head, 0], tint)
    sheet(k, [c, d, 0], [a, b, 0], [a, b, -depth], [c, d, -depth], tint, 0.8, 0.45)
    if (ring) {
      const [e, f] = point(i, band),
        [g, h] = point(i + 1, band)
      k.tri([a, b, 0.012], [c, d, 0.012], [g, h, 0.012], ring)
      k.tri([a, b, 0.012], [g, h, 0.012], [e, f, 0.012], ring)
    }
  }
  return spring
}

/** Fill the recess between the head of a level frame and the arch above it. */
export function tympanum(k: Kit, o: Opening, spring: number, tint: string) {
  panel(k, o.x, (spring + o.head) / 2, -o.depth * 0.6, o.w, o.head - spring, tint, 0.8, 0.6)
  k.box(o.x, spring, -o.depth * 0.8, o.w, 0.03, o.depth * 0.4, tint)
}

// A square brick stack with two oversailing courses and clay pots.
export function stack(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  base: number,
  top: number,
  tint: string,
  {
    pots = 0,
    pot = '#9b5b41',
    yaw = 0,
    cap = tint,
  }: { pots?: number; pot?: string; yaw?: number; cap?: string } = {}
) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, (base + top) / 2, 0, w, top - base, d, tint)
    k.box(0, top - 0.17, 0, w + 0.08, 0.1, d + 0.08, cap)
    k.box(0, top - 0.045, 0, w + 0.15, 0.13, d + 0.15, cap)
    k.box(0, top + 0.03, 0, w + 0.02, 0.05, d + 0.02, 'stone:#8d867a')
    for (let i = 0; i < pots; i++) {
      const u = w >= d ? ((i + 0.5) / pots - 0.5) * w : 0,
        v = w >= d ? 0 : ((i + 0.5) / pots - 0.5) * d
      k.cyl(u, top + 0.24, v, 0.092, 0.12, 0.4, pot, 8)
      k.cyl(u, top + 0.43, v, 0.112, 0.112, 0.06, pot, 8)
    }
  })
}

// A painted or brick plinth that keeps its height as the ground falls.
export function plinth(
  k: Kit,
  w: number,
  base: number,
  grade: (x: number) => number,
  h: number,
  tint: string,
  z = 0.012
) {
  const n = Math.max(1, Math.round(w / 2.5))
  for (let i = 0; i < n; i++) {
    const l = (i / n - 0.5) * w,
      r = ((i + 1) / n - 0.5) * w
    const a = grade(l) + h,
      b = grade(r) + h
    k.tri([l, base, z], [r, base, z], [r, b, z], tint)
    k.tri([l, base, z], [r, b, z], [l, a, z], tint)
    k.tri([l, a, z], [r, b, z], [r, b, 0], tint)
    k.tri([l, a, z], [r, b, 0], [l, a, 0], tint)
  }
}

export function downpipe(k: Kit, x: number, top: number, base: number, tint = iron, z = 0.085, hopper = false) {
  k.cyl(x, (top + base) / 2, z, 0.043, 0.043, top - base, tint, 8)
  if (hopper) k.box(x, top - 0.05, z, 0.24, 0.2, 0.17, tint)
  for (let y = base + 0.5; y < top - 0.3; y += 1.8) k.box(x, y, z - 0.03, 0.13, 0.05, 0.07, tint)
}

// Wall shrubs trained on wires. Cut-out sprays lie nearly flat against the
// brick, from a few woody stems. Positions are illustrative.
export function climber(
  k: Kit,
  x: number,
  w: number,
  lo: number,
  hi: number,
  seed: number,
  count: number,
  bloom?: string
) {
  const r = rng(seed)
  const greens = ['#8fa267', '#74905a', '#a3ad72', '#66824f']
  for (let i = 0; i < 3; i++) {
    const u = x + (r() - 0.5) * w * 0.7
    k.rod(x + (r() - 0.5) * 0.3, lo, 0.06, u, lo + (hi - lo) * 0.6, 0.05, 0.018, '#5a4a3a', 5)
    k.rod(u, lo + (hi - lo) * 0.6, 0.05, u + (r() - 0.5) * w * 0.5, hi - 0.1, 0.05, 0.012, '#5a4a3a', 5)
  }
  for (let i = 0; i < count; i++) {
    const v = Math.sqrt(r())
    const cx = x + (r() - 0.5) * w * (0.45 + 0.55 * v),
      cy = lo + v * (hi - lo),
      a = r(Math.PI * 2),
      size = 0.26 + r(0.24),
      z = 0.07 + r(0.15)
    const at = (u: number, t: number): Point => [
      cx + size * (u * Math.cos(a) - t * Math.sin(a)),
      cy + size * (u * Math.sin(a) + t * Math.cos(a)),
      z + 0.09 * u * size,
    ]
    const p = [at(-1, -0.7), at(1, -0.7), at(1, 0.7), at(-1, 0.7)]
    const tint = 'xuLeaves:' + greens[i % 4]
    k.tri(p[0], p[1], p[2], tint, [
      [0, 0],
      [1, 0],
      [1, 1],
    ])
    k.tri(p[0], p[2], p[3], tint, [
      [0, 0],
      [1, 1],
      [0, 1],
    ])
    if (bloom && i % 3 === 0) k.cyl(cx, cy, z + 0.06, 0.045, 0.055, 0.04, bloom, 6, Math.PI / 2)
  }
}

export { opening, panel, sheet }
export type { Opening, Point }
