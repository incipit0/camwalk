import type { Kit } from '../kit'
import { panel, sheet, stroke, type Opening, type Point } from '../blocks/botolphMasonry'
import { slope } from './wesleyCourt'

// Openings, dressings and roof parts for the three-storey houses at 31 to 34
// Jesus Lane. Each house keeps its own table of openings, brick and paint.
export const paint = '#ece7da',
  iron = 'metal:#292829',
  slate = 'slate:#8b8c90',
  leadwork = 'metal:#8a8d8f',
  brass = 'metal:#cbab66'
const both = [-1, 1]

type Sash = { columns?: number; rows?: number; glass?: string; trim?: string; sill?: string }

/** A hung sash behind its reveal. The upper half slides in front of the lower one. */
export function houseSash(
  k: Kit,
  o: Opening,
  { columns = 3, rows = 2, glass = 'glass:#39434b', trim = paint, sill = trim }: Sash = {}
) {
  const { x, w, sill: low, head, depth } = o
  const z = -depth,
    y = (low + head) / 2,
    h = head - low
  for (const s of both) {
    k.box(x + s * (w / 2 - 0.04), y, z + 0.045, 0.08, h, 0.09, trim)
    k.box(x, y + s * (h / 2 - 0.04), z + 0.04, w - 0.1, s < 0 ? 0.1 : 0.08, 0.08, trim)
    const upper = s > 0
    const face = z + (upper ? 0.036 : 0.014),
      mid = y + (s * (h / 2 - 0.05)) / 2
    panel(k, x, mid, face, w - 0.13, h / 2 - 0.05, glass, upper ? 0.92 : 1, upper ? 0.6 : 0.92)
    for (let i = 1; i < columns; i++)
      panel(k, x + (i / columns - 0.5) * (w - 0.15), mid, face + 0.012, 0.026, h / 2 - 0.06, trim)
    for (let j = 1; j < rows; j++)
      panel(k, x, mid + (j / rows - 0.5) * (h / 2), face + 0.011, w - 0.14, 0.024, trim)
  }
  k.box(x, y, z + 0.05, w - 0.12, 0.055, 0.07, trim)
  k.box(x, low - 0.055, 0.045 - depth / 2, w + 0.2, 0.13, 0.17 + depth, sill)
}

/** One wide window: a full sash between two narrow ones, divided by stout mullions. */
export function tripartite(k: Kit, o: Opening, style: Sash = {}) {
  const side = o.w * 0.225,
    centre = o.w - 2 * side - 0.14
  const at = (x: number, w: number): Opening => ({ ...o, x, w })
  houseSash(k, at(o.x, centre), { ...style, columns: 3 })
  for (const s of both) {
    houseSash(k, at(o.x + s * (o.w / 2 - side / 2), side), { ...style, columns: 1 })
    k.box(
      o.x + s * (centre / 2 + 0.035),
      (o.sill + o.head) / 2,
      0.06 - o.depth,
      0.1,
      o.head - o.sill,
      0.13,
      paint
    )
  }
}

/** A flat arch of rubbed bricks on edge, cut to the splay of its end joints. */
export function flatArch(k: Kit, o: Opening, high: number, splay: number, tint: string, z = 0.006) {
  const { x, w, head } = o,
    l = x - w / 2,
    r = x + w / 2,
    top = head + high
  const p: Point[] = [
    [l, head, z],
    [r, head, z],
    [r + splay, top, z],
    [l - splay, top, z],
  ]
  // Turn the bond so that each brick stands upright in the arch.
  const uv = ([a, b]: Point): [number, number] => [b, a]
  k.tri(p[0], p[1], p[2], tint, [uv(p[0]), uv(p[1]), uv(p[2])])
  k.tri(p[0], p[2], p[3], tint, [uv(p[0]), uv(p[2]), uv(p[3])])
}

/** Round or elliptical head over a square hole. Fills the corners flush with the
 * wall, so the brick courses run through, then lines the curve back to the door. */
export function roundHead(
  k: Kit,
  x: number,
  spring: number,
  a: number,
  b: number,
  depth: number,
  tint: string,
  lining: string,
  z = 0
) {
  const n = 9
  const at = (i: number): [number, number] => [
    a * Math.cos((i * Math.PI) / 2 / n),
    b * Math.sin((i * Math.PI) / 2 / n),
  ]
  for (const s of both)
    for (let i = 1; i <= n; i++) {
      const [u, v] = at(i - 1),
        [U, V] = at(i)
      const p: Point[] = [
        [x + s * u, spring + v, z],
        [x + s * u, spring + b, z],
        [x + s * U, spring + b, z],
        [x + s * U, spring + V, z],
      ]
      const q: Point[] = [p[3], p[0], [p[0][0], p[0][1], z - depth], [p[3][0], p[3][1], z - depth]]
      if (s < 0) {
        p.reverse()
        q.reverse()
      }
      k.tri(p[0], p[1], p[2], tint)
      k.tri(p[0], p[2], p[3], tint)
      sheet(k, q[0], q[1], q[2], q[3], lining, 0.9, 0.6)
    }
}

/** A ring of voussoirs or painted stone, laid just in front of the wall. */
export function archRing(
  k: Kit,
  x: number,
  spring: number,
  a: number,
  b: number,
  wide: number,
  z: number,
  tint: string
) {
  const n = 18
  for (let i = 0; i < n; i++) {
    const t = (i * Math.PI) / n,
      u = ((i + 1) * Math.PI) / n
    const at = (r: number, e: number): Point => [x + (a + r) * Math.cos(e), spring + (b + r) * Math.sin(e), z]
    const p = [at(0, t), at(wide, t), at(wide, u), at(0, u)]
    const run = (e: number) => e * (a + wide / 2)
    k.tri(p[0], p[1], p[2], tint, [
      [0, run(t)],
      [wide, run(t)],
      [wide, run(u)],
    ])
    k.tri(p[0], p[2], p[3], tint, [
      [0, run(t)],
      [wide, run(u)],
      [0, run(u)],
    ])
  }
}

/** Half an ellipse of dark glass with an optional iron or painted fan. */
export function fanlight(k: Kit, x: number, spring: number, a: number, b: number, z: number, ribs: number) {
  const n = 14
  const at = (i: number, r = 1): Point => [
    x + r * a * Math.cos((i * Math.PI) / n),
    spring + r * b * Math.sin((i * Math.PI) / n),
    z,
  ]
  for (let i = 0; i < n; i++) {
    k.tri([x, spring, z], at(i), at(i + 1), 'glass:#2c3337')
    const [p, q] = [at(i, 0.95), at(i + 1, 0.95)]
    stroke(k, p[0], p[1], q[0], q[1], z + 0.02, 0.06, paint)
  }
  if (!ribs) return
  for (let i = 1; i < ribs; i++) {
    const t = (i * Math.PI) / ribs
    stroke(
      k,
      x + 0.24 * a * Math.cos(t),
      spring + 0.24 * b * Math.sin(t),
      x + 0.93 * a * Math.cos(t),
      spring + 0.93 * b * Math.sin(t),
      z + 0.015,
      0.022,
      paint
    )
  }
  // Small scallops link the ends of the ribs, as on the metal fans in the terrace.
  for (let i = 0; i < ribs; i++) {
    const [t, m, u] = [i, i + 0.5, i + 1].map((j) => (j * Math.PI) / ribs)
    for (const [e, f, r, s] of [
      [t, m, 0.88, 0.68],
      [m, u, 0.68, 0.88],
    ])
      stroke(
        k,
        x + r * a * Math.cos(e),
        spring + r * b * Math.sin(e),
        x + s * a * Math.cos(f),
        spring + s * b * Math.sin(f),
        z + 0.013,
        0.018,
        paint
      )
  }
  for (let i = 0; i < 6; i++) {
    const [t, u] = [i, i + 1].map((j) => (j * Math.PI) / 6)
    stroke(
      k,
      x + 0.24 * a * Math.cos(t),
      spring + 0.24 * b * Math.sin(t),
      x + 0.24 * a * Math.cos(u),
      spring + 0.24 * b * Math.sin(u),
      z + 0.014,
      0.03,
      paint
    )
  }
}

/** Raised panels, given as rows of heights from the foot, two abreast. */
export function panelledDoor(
  k: Kit,
  x: number,
  floor: number,
  w: number,
  h: number,
  z: number,
  tint: string,
  rows: [number, number][],
  groove = 'enamel:#101114'
) {
  k.box(x, floor + h / 2, z, w, h, 0.06, tint)
  for (const s of both)
    for (const [a, b] of rows) {
      const y = floor + (h * (a + b)) / 2,
        high = h * (b - a)
      k.box(x + s * w * 0.23, y, z + 0.032, w * 0.34, high, 0.012, groove)
      k.box(x + s * w * 0.23, y, z + 0.04, w * 0.34 - 0.05, high - 0.05, 0.016, tint)
    }
  k.box(x, floor + h * 0.44, z + 0.045, 0.24, 0.06, 0.03, brass)
  k.ball(x - w * 0.42, floor + h * 0.46, z + 0.07, 0.034, 0.034, 0.034, brass)
}

/** Low iron guard standing on a sill. */
export function guard(k: Kit, o: Opening) {
  const y = o.sill + 0.02,
    h = 0.44,
    z = 0.12
  for (const d of [0.05, h]) k.box(o.x, y + d, z, o.w + 0.16, 0.022, 0.022, iron)
  const n = 11
  for (let i = 0; i <= n; i++)
    k.box(o.x + (i / n - 0.5) * (o.w + 0.12), y + h / 2 + 0.03, z, 0.014, h + 0.06, 0.014, iron)
  for (const s of both) k.box(o.x + s * (o.w / 2 + 0.07), y + h / 2, z / 2, 0.02, 0.022, z, iron)
}

export function pots(k: Kit, row: [number, number][], base: number, tint: string, tall = 0.62) {
  row.forEach(([x, z], i) => {
    const h = tall * (i % 3 === 1 ? 1.12 : 1)
    k.cyl(x, base + h / 2, z, 0.115, 0.15, h, tint, 8)
    k.cyl(x, base + h - 0.04, z, 0.15, 0.15, 0.08, tint, 8)
    k.cyl(x, base + h + 0.004, z, 0.1, 0.1, 0.012, '#2d2825', 8)
  })
}

/** Brick shaft with two oversailing courses at the top. */
export function shaft(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  low: number,
  high: number,
  tint: string
) {
  k.box(x, (low + high) / 2, z, w, high - low, d, tint)
  k.box(x, high - 0.26, z, w + 0.1, 0.09, d + 0.1, tint)
  k.box(x, high - 0.05, z, w + 0.12, 0.12, d + 0.12, tint)
}

/** Flat-topped dormer. Its cheeks run back into the slates behind. */
export function boxDormer(
  k: Kit,
  x: number,
  z: number,
  w: number,
  low: number,
  high: number,
  deep: number,
  lights: number
) {
  const y = (low + high) / 2,
    h = high - low
  k.box(x, y, z - deep / 2, w, h, deep, leadwork)
  k.box(x, high + 0.04, z - deep / 2 + 0.06, w + 0.18, 0.08, deep + 0.2, leadwork)
  k.box(x, high - 0.03, z + 0.03, w + 0.12, 0.1, 0.14, paint)
  k.box(x, y - 0.04, z + 0.01, w, h, 0.05, paint)
  const pitch = (w - 0.12) / lights
  for (let i = 0; i < lights; i++) {
    const u = x + (i + 0.5 - lights / 2) * pitch
    panel(k, u, y - 0.03, z + 0.04, pitch - 0.1, h - 0.24, 'glass:#4d5a63', 1, 0.8)
    for (const t of [-1, 1]) panel(k, u + (t * pitch) / 6.6, y - 0.03, z + 0.046, 0.022, h - 0.24, paint)
    panel(k, u, y - 0.03, z + 0.047, pitch - 0.1, 0.03, paint)
  }
}

/** A gable or party wall whose top follows a list of [distance, height] points. */
export function outline(k: Kit, w: number, base: number, top: [number, number][], tint: string, cap?: string) {
  for (let i = 1; i < top.length; i++) {
    const [a, h] = top[i - 1],
      [b, H] = top[i]
    if (b - a > 0.001)
      sheet(k, [a - w / 2, base, 0], [b - w / 2, base, 0], [b - w / 2, H, 0], [a - w / 2, h, 0], tint)
    if (cap)
      k.box(
        (a + b) / 2 - w / 2,
        (h + H) / 2 + 0.03,
        -0.12,
        Math.hypot(b - a, H - h) + 0.06,
        0.09,
        0.36,
        cap,
        0,
        0,
        Math.atan2(H - h, b - a)
      )
  }
}

/** One slope across the full width of a house, front or back. */
export function pitch(
  k: Kit,
  l: number,
  r: number,
  near: [number, number],
  far: [number, number],
  tint = slate
) {
  slope(k, tint, [l, near[1], near[0]], [r, near[1], near[0]], [r, far[1], far[0]], [l, far[1], far[0]])
}
