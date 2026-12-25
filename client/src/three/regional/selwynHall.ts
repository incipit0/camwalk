import type { Feature, Vec2 } from '../../geo'
import { wallProfile, foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'

// Masonry shared by the Hall, its outside stair and the 1964 range at the
// south-west corner of Old Court, Selwyn College. Three separate footprints
// meet here, so all of them are drawn in the Hall's own axes.
export const brick = 'brick:#b3958a',
  dress = 'stone:#e8e2d6',
  worn = 'stone:#dcdbd6',
  shade = 'stone:#947f68',
  tile = 'slate:#a38b80',
  lead = 'metal:#7c858f',
  iron = 'metal:#252725',
  oak = 'matte:#6e4e36',
  came = 'metal:#3b3e40',
  pane = 'glass:#3d464c',
  gloom = '#17181a'

export type P3 = [number, number, number]
export const both = [-1, 1]

// The east end of the four Hall bays. X follows the front west along the
// court, positive Z points north into it. The other walls are square to
// this line within a few centimetres of the mapped outline.
export const origin: Vec2 = [-765.4, 364.8]
export const axis = yawOf(origin, [-782.4, 363.5])
export function inHall(k: Kit, paint: () => void) {
  k.at(origin[0], 0, origin[1], axis, paint)
}
export function toHall([x, z]: Vec2): Vec2 {
  const c = Math.cos(axis),
    s = Math.sin(axis)
  const u = x - origin[0],
    v = z - origin[1]
  return [u * c - v * s, u * s + v * c]
}

/** One footing below the lowest ground around the whole outline. */
export function footing(k: Kit, site: Feature) {
  if (k.scope === 'building') return -0.12
  const level = foundationLevel(site)
  return Math.min(
    ...site.points.map((a, i) => wallProfile(a, site.points[(i + 1) % site.points.length], level, -0.12).base)
  )
}

/** Wall space between two points, left to right as seen from outside. */
export function face(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

export function quad(k: Kit, a: P3, b: P3, c: P3, d: P3, tint: string) {
  const u = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    v = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])
  k.tri(a, b, c, tint, [
    [0, 0],
    [u, 0],
    [u, v],
  ])
  k.tri(a, c, d, tint, [
    [0, 0],
    [u, v],
    [0, v],
  ])
}

// Flat or sloping polygons with their courses level along the eaves.
export function roofPlane(k: Kit, points: P3[], tint: string) {
  let ring = points
  const cross = () => {
    const [a, b, c] = ring
    const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
  }
  let n = cross()
  if (n[1] < 0) {
    ring = [...points].reverse()
    n = cross()
  }
  const flat = Math.hypot(n[0], n[2])
  const size = Math.hypot(...n)
  const [x, z] = flat < 1e-6 * size ? [1, 0] : [n[2] / flat, -n[0] / flat]
  const along = flat < 1e-6 * size ? [0, 0, -1] : [-n[0] * n[1], flat * flat, -n[2] * n[1]]
  const run = Math.hypot(...along)
  const uv = (p: P3): [number, number] => [
    p[0] * x + p[2] * z,
    (p[0] * along[0] + p[1] * along[1] + p[2] * along[2]) / run,
  ]
  for (let i = 2; i < ring.length; i++) {
    const [a, b, c] = [ring[0], ring[i - 1], ring[i]]
    k.tri(a, b, c, tint, [uv(a), uv(b), uv(c)])
  }
}

export type Hole = {
  x: number
  w: number
  sill: number
  head: number
  depth?: number
  /** Height of a curved head inside the rectangular opening. */
  rise?: number
  /** Finish of the reveals, stone unless given. */
  lining?: string
}
/** Height, left edge and right edge, from the footing to the top. */
export type Outline = [number, number, number][]

// Brickwork with real openings. Horizontal courses keep the bond running
// past every sill, and the sloping edges close straight on to a coping.
export function wall(k: Kit, outline: Outline, tint: string, holes: Hole[] = [], z = 0, stone = dress) {
  const levels = [...new Set([...outline.map((o) => o[0]), ...holes.flatMap((o) => [o.sill, o.head])])]
    .filter((y) => y >= outline[0][0] && y <= outline.at(-1)![0])
    .sort((a, b) => a - b)
  const sorted = [...holes].sort((a, b) => a.x - b.x)
  for (let i = 1; i < levels.length; i++) {
    const lo = levels[i - 1],
      hi = levels[i]
    const j = outline.findIndex(
      (o, n) => n && outline[n - 1][0] <= lo && o[0] >= hi && o[0] > outline[n - 1][0]
    )
    const from = outline[j - 1],
      to = outline[j]
    const edge = (side: 1 | 2, y: number) =>
      from[side] + ((to[side] - from[side]) * (y - from[0])) / (to[0] - from[0])
    let l = [edge(1, lo), edge(1, hi)]
    const pier = (r: number[]) => {
      if (r[0] - l[0] > 1e-4) k.tri([l[0], lo, z], [r[0], lo, z], [r[1], hi, z], tint)
      if (r[1] - l[1] > 1e-4) k.tri([l[0], lo, z], [r[1], hi, z], [l[1], hi, z], tint)
    }
    for (const o of sorted) {
      if (o.sill >= hi || o.head <= lo) continue
      pier([o.x - o.w / 2, o.x - o.w / 2])
      l = [o.x + o.w / 2, o.x + o.w / 2]
    }
    pier([edge(2, lo), edge(2, hi)])
  }
  for (const { x, w, sill, head, depth = 0.2, rise = 0, lining = stone } of holes) {
    const l = x - w / 2,
      r = x + w / 2,
      f = z - depth,
      spring = head - rise
    quad(k, [l, sill, f], [l, sill, z], [l, spring, z], [l, spring, f], lining)
    quad(k, [r, sill, z], [r, sill, f], [r, spring, f], [r, spring, z], lining)
    quad(k, [l, sill, z], [l, sill, f], [r, sill, f], [r, sill, z], lining)
    if (rise) archHead(k, x, w, spring, rise, head, z, tint, depth, lining)
    else quad(k, [r, head, z], [r, head, f], [l, head, f], [l, head, z], lining)
  }
}

// Fill the square corners over a round, segmental or four-centred arch.
export function archHead(
  k: Kit,
  x: number,
  w: number,
  spring: number,
  rise: number,
  top: number,
  z: number,
  tint: string,
  depth: number,
  lining = tint,
  n = 10
) {
  let u = x - w / 2,
    v = spring
  for (let i = 1; i <= n; i++) {
    const t = (Math.PI * i) / n
    const a = x - (w / 2) * Math.cos(t),
      b = i === n ? spring : spring + rise * Math.sin(t)
    k.tri([u, v, z], [a, b, z], [a, top, z], tint)
    if (top - v > 1e-4) k.tri([u, v, z], [a, top, z], [u, top, z], tint)
    quad(k, [u, v, z], [u, v, z - depth], [a, b, z - depth], [a, b, z], lining)
    u = a
    v = b
  }
}

/** Voussoirs or a hood mould following the same curve. */
export function archRing(
  k: Kit,
  x: number,
  w: number,
  spring: number,
  rise: number,
  thick: number,
  z: number,
  depth: number,
  tint: string,
  n = 12
) {
  const point = (i: number) => {
    const t = (Math.PI * i) / n
    return [x - (w / 2 + thick / 2) * Math.cos(t), spring + (rise + thick / 2) * Math.sin(t)]
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = point(i),
      [c, d] = point(i + 1)
    k.box(
      (a + c) / 2,
      (b + d) / 2,
      z,
      Math.hypot(c - a, d - b) + thick * 0.18,
      thick,
      depth,
      tint,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
}

// Leaded lights between stone mullions and transoms. The lead follows the
// photographs: upright rectangular quarries, four or five across a light.
export function lights(
  k: Kit,
  o: Hole,
  count: number,
  transoms: number[] = [],
  z = 0,
  stone = dress,
  cols = 3,
  row = 0.215
) {
  const { x, w, sill, head, depth = 0.2, rise = 0 } = o
  const h = head - sill,
    y = (sill + head) / 2,
    back = z - depth
  k.box(x, y, back - 0.012, w + 0.02, h + 0.02, 0.024, pane)
  const pitch = w / count
  for (let i = 0; i < count; i++)
    for (let j = 1; j < cols; j++)
      k.box(x - w / 2 + (i + j / cols) * pitch, y, back + 0.009, 0.013, h, 0.012, came)
  const rows = Math.max(2, Math.round(h / row))
  for (let j = 1; j < rows; j++) k.box(x, sill + (h * j) / rows, back + 0.007, w, 0.013, 0.01, came)
  const bar = depth - 0.035
  for (let i = 1; i < count; i++) {
    const u = i / count - 0.5
    const crop = rise ? rise * (1 - Math.sqrt(1 - 4 * u * u)) : 0
    k.box(x + u * w, y - crop / 2, back + bar / 2, 0.1, h - crop, bar, stone)
    k.box(x + u * w, y - crop / 2, back + bar + 0.012, 0.045, h - crop, 0.03, stone)
  }
  for (const t of transoms) {
    k.box(x, t, back + bar / 2 - 0.004, w, 0.095, bar, stone)
    k.box(x, t + 0.012, back + bar + 0.006, w, 0.05, 0.03, stone)
  }
}

/** Long and short jamb stones, a flat head and a weathered sill. */
export function dressing(
  k: Kit,
  { x, w, sill, head }: Hole,
  { z = 0, stone = dress, top = 0.17, label = false, long = 0.32, short = 0.19 } = {}
) {
  const course = (head - sill + top) / Math.max(2, Math.round((head - sill + top) / 0.29))
  for (const s of both)
    for (let y = sill, i = 0; y < head + top - 0.02; y += course, i++) {
      const b = i % 2 ? long : short
      k.box(x + s * (w / 2 + b / 2), y + course / 2, z - 0.01, b, course - 0.011, 0.076, stone)
    }
  k.box(x, head + top / 2, z - 0.01, w + 0.02, top - 0.006, 0.076, stone)
  k.box(x, sill - 0.06, z + 0.012, w + 0.34, 0.12, 0.16, stone, 0.12)
  if (label) {
    k.box(x, head + top + 0.05, z + 0.05, w + 0.86, 0.09, 0.15, shade)
    for (const s of both) k.box(x + s * (w / 2 + 0.39), head + top - 0.07, z + 0.045, 0.1, 0.2, 0.13, dress)
  }
}

// Quoins sit almost flush with the brick. Alternate the long face so two
// walls meeting at a corner read as single blocks.
export function quoins(k: Kit, x: number, s: number, lo: number, hi: number, z = 0, odd = 0, stone = dress) {
  const n = Math.max(1, Math.round((hi - lo) / 0.3)),
    h = (hi - lo) / n
  for (let i = 0; i < n; i++) {
    const w = (i + odd) % 2 ? 0.44 : 0.25
    k.box(x + (s * w) / 2, lo + (i + 0.5) * h, z - 0.012, w, h - 0.011, 0.074, stone)
  }
}

// A saddle-backed coping covers the wall head and dies into the tiles.
export function coping(k: Kit, a: Vec2, b: Vec2, z = -0.13, depth = 0.4, stone = dress) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    run = Math.hypot(dx, dy),
    tilt = Math.atan2(dy, dx)
  k.box(
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2 + 0.03 / Math.cos(tilt),
    z,
    run + 0.08,
    0.25,
    depth,
    stone,
    0,
    0,
    tilt
  )
  k.box(
    (a[0] + b[0]) / 2 - Math.sin(tilt) * 0.17,
    (a[1] + b[1]) / 2 + 0.03 / Math.cos(tilt) + Math.cos(tilt) * 0.15,
    z,
    run + 0.05,
    0.07,
    depth - 0.17,
    stone,
    0,
    0,
    tilt
  )
}

/** Kneeler blocks and the short stones tied into the brick up each slope. */
export function gable(k: Kit, a: Vec2, apex: Vec2, b: Vec2, z = 0, stone = dress) {
  for (const p of [a, b]) {
    coping(k, p, apex, z - 0.13, 0.42, stone)
    const s = Math.sign(apex[0] - p[0])
    k.box(p[0] + s * 0.12, p[1] - 0.02, z - 0.12, 0.42, 0.24, 0.46, stone)
    k.box(p[0] + s * 0.2, p[1] - 0.2, z - 0.02, 0.4, 0.16, 0.09, stone)
    for (const t of [0.34, 0.68]) {
      const x = p[0] + (apex[0] - p[0]) * t,
        y = p[1] + (apex[1] - p[1]) * t
      k.box(x + s * 0.3, y - 0.12, z - 0.012, 0.46, 0.25, 0.07, stone)
    }
  }
}

export function ballFinial(k: Kit, x: number, y: number, z: number, h: number, stone = dress) {
  k.box(x, y + h * 0.11, z, h * 0.34, h * 0.24, h * 0.34, stone)
  k.box(x, y + h * 0.26, z, h * 0.42, h * 0.07, h * 0.42, stone)
  k.cyl(x, y + h * 0.36, z, h * 0.09, h * 0.15, h * 0.16, stone, 8)
  k.ball(x, y + h * 0.52, z, h * 0.15, h * 0.13, h * 0.15, stone)
  k.cyl(x, y + h * 0.7, z, h * 0.055, h * 0.12, h * 0.22, stone, 8)
  k.ball(x, y + h * 0.89, z, h * 0.11, h * 0.11, h * 0.11, stone)
}

export function obelisk(k: Kit, x: number, y: number, z: number, h: number, w: number, stone = worn) {
  k.box(x, y + 0.05, z, w * 1.25, 0.1, w * 1.25, stone)
  k.box(x, y + 0.17, z, w * 0.84, 0.16, w * 0.84, stone)
  for (const s of both)
    for (const t of both) k.ball(x + s * w * 0.42, y + 0.21, z + t * w * 0.42, 0.055, 0.08, 0.055, stone)
  k.cyl(x, y + 0.25 + (h - 0.4) / 2, z, w * 0.13, w * 0.49, h - 0.4, stone, 4, 0, Math.PI / 4)
  k.ball(x, y + h - 0.08, z, 0.065, 0.08, 0.065, stone)
}

/** A vertical-sided solid. Rings run in either direction. */
export function prism(k: Kit, low: Vec2[], y0: number, high: Vec2[], y1: number, tint: string, cap = true) {
  const area = low.reduce((s, [x, z], i) => {
    const [u, v] = low[(i + 1) % low.length]
    return s + x * v - z * u
  }, 0)
  const a = area < 0 ? low : [...low].reverse(),
    b = area < 0 ? high : [...high].reverse()
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length
    const w = Math.hypot(a[j][0] - a[i][0], a[j][1] - a[i][1]),
      h = Math.hypot(b[i][0] - a[i][0], y1 - y0, b[i][1] - a[i][1])
    const p: P3 = [a[i][0], y0, a[i][1]],
      q: P3 = [a[j][0], y0, a[j][1]],
      r: P3 = [b[j][0], y1, b[j][1]],
      s: P3 = [b[i][0], y1, b[i][1]]
    k.tri(p, q, r, tint, [
      [0, y0],
      [w, y0],
      [w, y0 + h],
    ])
    k.tri(p, r, s, tint, [
      [0, y0],
      [w, y0 + h],
      [0, y0 + h],
    ])
  }
  if (cap)
    for (let i = 2; i < b.length; i++)
      k.tri([b[0][0], y1, b[0][1]], [b[i - 1][0], y1, b[i - 1][1]], [b[i][0], y1, b[i][1]], tint)
}

export function downpipe(k: Kit, x: number, lo: number, hi: number, z = 0) {
  k.cyl(x, (lo + hi) / 2, z + 0.1, 0.05, 0.05, hi - lo, iron, 8)
  for (let y = hi - 0.9; y > lo + 0.4; y -= 1.75) {
    k.cyl(x, y, z + 0.1, 0.073, 0.073, 0.1, iron, 8)
    k.box(x, y, z + 0.05, 0.27, 0.05, 0.05, iron)
  }
  k.box(x, hi - 0.03, z + 0.13, 0.36, 0.26, 0.26, iron)
  k.box(x, hi - 0.24, z + 0.12, 0.2, 0.18, 0.18, iron)
  for (const s of both) k.box(x + s * 0.24, hi + 0.02, z + 0.07, 0.17, 0.09, 0.09, iron)
}

/** A square lantern on a bracket. */
export function lantern(k: Kit, x: number, y: number, z: number, out: number) {
  k.rod(x, y + 0.42, z, x, y + 0.42, z + out, 0.017, iron, 6)
  k.box(x, y + 0.3, z + 0.02, 0.1, 0.34, 0.04, iron)
  k.rod(x, y + 0.16, z, x, y + 0.42, z + out * 0.72, 0.012, iron, 6)
  const c = z + out
  k.cyl(x, y, c, 0.125, 0.075, 0.34, 'glass:#c9bd96', 4, 0, Math.PI / 4)
  for (const s of both)
    for (const t of both)
      k.rod(x + s * 0.054, y - 0.17, c + t * 0.054, x + s * 0.09, y + 0.17, c + t * 0.09, 0.009, iron, 4)
  k.cyl(x, y + 0.24, c, 0.025, 0.155, 0.15, iron, 4, 0, Math.PI / 4)
  k.cyl(x, y + 0.36, c, 0.012, 0.03, 0.1, iron, 6)
  k.box(x, y - 0.18, c, 0.12, 0.025, 0.12, iron)
}

/** A brick shaft with a weathered base, projecting courses and pots. */
export function stack(
  k: Kit,
  x: number,
  z: number,
  [w, d]: Vec2,
  base: number,
  shoulder: number,
  top: number,
  [pw, pd]: Vec2,
  pots: Vec2[],
  tint = 'brick:#a3857a'
) {
  k.box(x, (base + shoulder) / 2, z, w, shoulder - base, d, brick)
  k.box(x, shoulder + 0.03, z, w + 0.1, 0.1, d + 0.1, worn)
  const ring = (a: number, b: number): Vec2[] => [
    [x - a / 2, z - b / 2],
    [x + a / 2, z - b / 2],
    [x + a / 2, z + b / 2],
    [x - a / 2, z + b / 2],
  ]
  prism(k, ring(w, d), shoulder + 0.07, ring(pw, pd), shoulder + 0.42, worn, false)
  k.box(x, (shoulder + top) / 2 + 0.1, z, pw, top - shoulder - 0.2, pd, tint)
  k.box(x, top - 0.86, z, pw + 0.13, 0.08, pd + 0.13, worn)
  k.box(x, top - 0.42, z, pw + 0.09, 0.12, pd + 0.09, tint)
  k.box(x, top - 0.28, z, pw + 0.17, 0.16, pd + 0.17, tint)
  prism(k, ring(pw + 0.14, pd + 0.14), top - 0.2, ring(pw * 0.72, pd * 0.72), top, worn)
  for (const [u, v] of pots) {
    k.cyl(x + u, top + 0.24, z + v, 0.12, 0.15, 0.54, '#a25a40', 8)
    k.cyl(x + u, top + 0.48, z + v, 0.15, 0.15, 0.07, '#b56a4b', 8)
    k.cyl(x + u, top + 0.52, z + v, 0.095, 0.095, 0.02, '#33251f', 8)
  }
}
