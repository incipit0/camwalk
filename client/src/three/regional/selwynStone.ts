import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'

// Shared masonry for Blomfield’s Chapel and Lodge at Selwyn College. The
// walls are single sheets with real openings, so brick courses run on past
// the reveals. Tints were sampled beside photographs of Old Court.
export const chapelBrick = 'brick:#c9a190'
export const lodgeBrick = 'brick:#dabaa3'
export const darkBrick = 'brick:#85736c'
export const stone = 'stone:#e8e2d6'
export const weathered = 'stone:#c4bdb0'
export const shade = 'stone:#947f68'
// Copings and drips blackened by lichen.
export const lichen = 'stone:#938d81'
export const chapelTile = 'slate:#a59a95'
export const lodgeTile = 'slate:#9d8a84'
export const pane = 'leaded:#777378'
export const cames = 'metal:#3b3e40'
export const iron = 'metal:#252725'
export const lead = 'metal:#566069'
// Flat lead seen from above. A metal finish would mirror the sky.
export const sheet = 'matte:#4b4f50'
export const railing = 'enamel:#1f2322'
export const oak = 'matte:#96714c'
export const dark = 'matte:#2b2826'

export type Point = [number, number, number]
export type UV = [number, number]
export const both = [-1, 1]

/** Counter-clockwise from outside. Coordinates default to local X and Y in metres. */
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string, uv?: UV[], light?: UV) {
  const [near, far] = light ?? [1, 1]
  const shaded = light !== undefined
  k.tri(a, b, c, tint, uv && [uv[0], uv[1], uv[2]], shaded ? [near, far, far] : undefined)
  k.tri(a, c, d, tint, uv && [uv[0], uv[2], uv[3]], shaded ? [near, far, near] : undefined)
}

export function panel(k: Kit, l: number, r: number, low: number, high: number, z: number, tint: string) {
  quad(k, [l, low, z], [r, low, z], [r, high, z], [l, high, z], tint)
}

// Two arcs meet in a point when the head is at least as tall as half its
// width. A flatter Perpendicular head is close to a four-centred arch.
export function headAt(t: number, reach: number, rise: number) {
  const f = Math.min(1, Math.abs(t))
  if (rise < reach) return rise * (0.76 * Math.sqrt(1 - f * f) + 0.24 * (1 - f))
  const radius = (reach * reach + rise * rise) / (2 * reach)
  const x = f * reach + radius - reach
  return Math.sqrt(Math.max(0, radius * radius - x * x))
}

type Arch = { x: number; w: number; spring: number; rise: number }

/** The same arch moved out by a distance all round, or in when it is negative. */
export function parallel<T extends Arch>(o: T, by: number): T {
  const reach = o.w / 2
  if (o.rise < reach) return { ...o, w: o.w + 2 * by, rise: o.rise + by }
  const radius = (reach * reach + o.rise * o.rise) / (2 * reach),
    middle = reach - radius
  return { ...o, w: o.w + 2 * by, rise: Math.sqrt((radius + by) ** 2 - middle * middle) }
}

export type Light = {
  x: number
  w: number
  sill: number
  spring: number
  rise: number
  depth: number
  lining?: string
}
export const light = (
  x: number,
  w: number,
  sill: number,
  spring: number,
  rise = 0,
  depth = 0.3,
  lining = stone
): Light => ({ x, w, sill, spring, rise, depth, lining })

/** The head of an opening from left to right, closely spaced where the arc is steep. */
export function headLine(
  { x, w, spring, rise }: Pick<Light, 'x' | 'w' | 'spring' | 'rise'>,
  steps = 7
): Vec2[] {
  const r = w / 2
  if (!rise)
    return [
      [x - r, spring],
      [x + r, spring],
    ]
  const points: Vec2[] = []
  for (let i = -steps; i <= steps; i++) {
    const t = Math.sin((Math.PI * i) / (2 * steps))
    points.push([x + t * r, spring + headAt(t, r, rise)])
  }
  return points
}

const between = (line: Vec2[], x: number) => {
  for (let i = 1; i < line.length; i++) {
    const [a, p] = line[i - 1],
      [b, q] = line[i]
    if (x <= b + 1e-7) return b === a ? q : p + ((q - p) * (x - a)) / (b - a)
  }
  return line[line.length - 1][1]
}

export type Line = number | Vec2[]
const level = (line: Line, x: number) => (typeof line === 'number' ? line : between(line, x))

// Split the sheet at every corner in its outline and every point of an
// arch. Several openings may stand above one another in the same bay.
export function pierced(
  k: Kit,
  left: number,
  right: number,
  bottom: Line,
  top: Line,
  tint: string,
  lights: Light[] = [],
  z = 0
) {
  const heads = lights.map((o) => headLine(o))
  const cuts = [left, right]
  for (const line of [bottom, top, ...heads]) if (typeof line !== 'number') for (const [x] of line) cuts.push(x)
  const xs = cuts.filter((x) => x >= left - 1e-6 && x <= right + 1e-6).sort((a, b) => a - b)
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      b = xs[i],
      mid = (a + b) / 2
    if (b - a < 1e-5) continue
    let p = level(bottom, a),
      q = level(bottom, b)
    const strip = (r: number, s: number) => {
      const u = Math.min(r, level(top, a)),
        v = Math.min(s, level(top, b))
      if (u - p > 1e-4 || v - q > 1e-4) quad(k, [a, p, z], [b, q, z], [b, v, z], [a, u, z], tint)
    }
    const column = lights
      .map((o, j) => ({ o, head: heads[j] }))
      .filter(({ o }) => Math.abs(mid - o.x) < o.w / 2)
      .sort((c, d) => c.o.sill - d.o.sill)
    for (const { o, head } of column) {
      strip(o.sill, o.sill)
      p = between(head, a)
      q = between(head, b)
    }
    strip(Infinity, Infinity)
  }
  // An arch cut from its springing has no sill to stand on.
  lights.forEach((o, j) => reveal(k, o, heads[j], z, o.spring > o.sill))
}

// Dressed or brick sides to an opening, darker towards the glass.
export function reveal(k: Kit, o: Light, head = headLine(o), z = 0, sill = true) {
  const { x, w, depth } = o,
    lining = o.lining ?? stone
  if (!depth) return
  const l = x - w / 2,
    r = x + w / 2,
    back = z - depth
  const side: UV[] = [
    [0, o.sill],
    [depth, o.sill],
    [depth, o.spring],
    [0, o.spring],
  ]
  if (o.spring > o.sill) {
    quad(k, [l, o.sill, z], [l, o.sill, back], [l, o.spring, back], [l, o.spring, z], lining, side, [1, 0.62])
    quad(k, [r, o.sill, back], [r, o.sill, z], [r, o.spring, z], [r, o.spring, back], lining, side, [0.62, 1])
  }
  if (sill) {
    const flat: UV[] = [
      [l, 0],
      [r, 0],
      [r, depth],
      [l, depth],
    ]
    quad(k, [l, o.sill, z], [r, o.sill, z], [r, o.sill, back], [l, o.sill, back], lining, flat)
  }
  let run = 0
  for (let i = 1; i < head.length; i++) {
    const [a, p] = head[i - 1],
      [b, q] = head[i],
      d = Math.hypot(b - a, q - p)
    if (d < 1e-5) continue
    const uv: UV[] = [
      [run + d, 0],
      [run, 0],
      [run, depth],
      [run + d, depth],
    ]
    quad(k, [b, q, z], [a, p, z], [a, p, back], [b, q, back], lining, uv, [0.86, 0.5])
    run += d
  }
}

/** A flat fill behind an opening, cut to the same head. */
export function fill(k: Kit, o: Pick<Light, 'x' | 'w' | 'sill' | 'spring' | 'rise'>, z: number, tint: string) {
  const head = headLine(o),
    l = o.x - o.w / 2,
    r = o.x + o.w / 2
  if (o.spring > o.sill) panel(k, l, r, o.sill, o.spring, z, tint)
  if (o.rise)
    for (let i = 1; i < head.length; i++)
      k.tri([o.x, o.spring, z], [head[i][0], head[i][1], z], [head[i - 1][0], head[i - 1][1], z], tint)
}

/** Short stones laid end to end around a head. */
export function hood(
  k: Kit,
  o: Pick<Light, 'x' | 'w' | 'spring' | 'rise'>,
  z: number,
  width: number,
  depth: number,
  tint: string,
  steps = 6
) {
  const head = headLine(parallel(o, width / 2), steps)
  for (let i = 1; i < head.length; i++) {
    const [a, p] = head[i - 1],
      [b, q] = head[i],
      d = Math.hypot(b - a, q - p)
    k.box((a + b) / 2, (p + q) / 2, z, d + width * 0.3, width, depth, tint, 0, 0, Math.atan2(q - p, b - a))
  }
}

/** A moulded bar of stone along a line, with a flat front and splayed sides. */
export function bar(k: Kit, line: Vec2[], z: number, w: number, d: number, tint = stone) {
  const n = line.length
  const side = (i: number, reach: number): Vec2 => {
    const [a, b] = line[Math.max(0, i - 1)],
      [c, e] = line[Math.min(n - 1, i + 1)],
      l = Math.hypot(c - a, e - b)
    return [line[i][0] - (reach * (e - b)) / l, line[i][1] + (reach * (c - a)) / l]
  }
  const at = (i: number, s: number, back = false): Point => [
    ...side(i, s * (w / 2 + (back ? 0.3 * w : 0))),
    back ? z - d : z,
  ]
  for (let i = 1; i < n; i++) {
    const j = i - 1
    quad(k, at(j, -1), at(i, -1), at(i, 1), at(j, 1), tint)
    quad(k, at(i, 1), at(i, 1, true), at(j, 1, true), at(j, 1), tint, undefined, [0.94, 0.55])
    quad(k, at(j, -1), at(j, -1, true), at(i, -1, true), at(i, -1), tint, undefined, [0.94, 0.55])
  }
}

/** A curve between two points, pulled towards two others. */
export const sweep = (a: Vec2, p: Vec2, q: Vec2, b: Vec2, n = 5): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      s = 1 - t
    return [0, 1].map(
      (j) => s * s * s * a[j] + 3 * s * s * t * p[j] + 3 * s * t * t * q[j] + t * t * t * b[j]
    ) as Vec2
  })

/** A stone thorn on the inside of a curve, from the bar towards its tip. */
export function cusp(k: Kit, [x, y]: Vec2, [u, v]: Vec2, wide: number, z: number, tint = stone) {
  const l = Math.hypot(u - x, v - y),
    p = (-(v - y) / l) * wide * 0.5,
    q = ((u - x) / l) * wide * 0.5
  k.tri([x - p, y - q, z], [u, v, z - 0.01], [x + p, y + q, z], tint)
  k.tri([x + p, y + q, z], [u, v, z - 0.01], [x + p, y + q, z - 0.08], tint, undefined, [0.9, 0.7, 0.55])
  k.tri([x - p, y - q, z - 0.08], [u, v, z - 0.01], [x - p, y - q, z], tint, undefined, [0.55, 0.7, 0.9])
}

// Half of a cusped light. The small points turn inwards below the ogee.
const cusps: Vec2[] = [
  [1, 0],
  [0.95, 0.27],
  [0.8, 0.45],
  [0.5, 0.42],
  [0.62, 0.68],
  [0.46, 0.93],
  [0.2, 1.1],
  [0, 1.34],
]

/** A slab of pierced stone. Its lower edge is a cusped arch, its top is square. */
export function cusped(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  tint: string,
  recess = 0.05,
  back = shade
) {
  const r = w / 2,
    sy = Math.min(r, (h * 0.93) / 1.34)
  const cut = (inset: number, d: number, finish: string) => {
    for (const s of both) {
      const corner: Point = [x + s * r, y + h, d]
      const at = ([u, v]: Vec2): Point => [x + s * u * r * inset, y + v * sy * inset, d]
      const line: Point[] = [...cusps.map(at), [x, y + h, d]]
      for (let i = 1; i < line.length; i++) {
        if (s > 0) k.tri(corner, line[i], line[i - 1], finish)
        else k.tri(corner, line[i - 1], line[i], finish)
      }
      // Fill the sliver between the inset cut and the edge of the light.
      if (inset < 1) {
        const foot: Point = [x + s * r, y, d]
        if (s > 0) k.tri(corner, line[0], foot, finish)
        else k.tri(corner, foot, line[0], finish)
      }
    }
  }
  if (recess) cut(0.9, z - recess, back)
  cut(1, z, tint)
}

/** Flat faces between two regular outlines, sized to the middle of each side. */
export function prism(
  k: Kit,
  sides: number,
  x: number,
  z: number,
  low: number,
  high: number,
  a: number,
  b: number,
  tint: string,
  cap = false
) {
  const turn = Math.PI / sides,
    corner = (r: number, y: number, i: number): Point => {
      const t = 2 * turn * i + turn
      return [x + (r * Math.sin(t)) / Math.cos(turn), y, z + (r * Math.cos(t)) / Math.cos(turn)]
    }
  const slope = Math.hypot(high - low, b - a)
  for (let i = 0; i < sides; i++) {
    const p = a * Math.tan(turn),
      q = b * Math.tan(turn),
      foot = Math.abs(b - a) > high - low ? 0 : low
    quad(k, corner(a, low, i - 1), corner(a, low, i), corner(b, high, i), corner(b, high, i - 1), tint, [
      [-p, foot],
      [p, foot],
      [q, foot + slope],
      [-q, foot + slope],
    ])
    if (cap) k.tri([x, high, z], corner(b, high, i - 1), corner(b, high, i), tint)
  }
}

/** Paint each side of a regular shaft with its middle at the origin and +Z facing out. */
export function eachSide(
  k: Kit,
  sides: number,
  x: number,
  z: number,
  a: number,
  paint: (i: number, width: number) => void
) {
  for (let i = 0; i < sides; i++) {
    const t = (2 * Math.PI * i) / sides
    k.at(x + a * Math.sin(t), 0, z + a * Math.cos(t), t, () => paint(i, 2 * a * Math.tan(Math.PI / sides)))
  }
}

/** A sloping top to a buttress or string, closed at both ends. */
export function weathering(
  k: Kit,
  x: number,
  w: number,
  low: number,
  high: number,
  front: number,
  back: number,
  tint: string
) {
  const l = x - w / 2,
    r = x + w / 2,
    run = Math.hypot(high - low, front - back)
  quad(k, [l, low, front], [r, low, front], [r, high, back], [l, high, back], tint, [
    [l, 0],
    [r, 0],
    [r, run],
    [l, run],
  ])
  for (const s of both) {
    const u = x + (s * w) / 2
    const p: Point = [u, low, front],
      q: Point = [u, high, back],
      o: Point = [u, low, back]
    const uv: UV[] = [
      [front, low],
      [back, high],
      [back, low],
    ]
    if (s > 0) k.tri(p, o, q, tint, [uv[0], uv[2], uv[1]])
    else k.tri(p, q, o, tint, uv)
  }
}

/** A roof slope from its eave A–B up to the ridge at C–D. The courses follow the pitch. */
export function pitch(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  const w = Math.hypot(b[0] - a[0], b[2] - a[2])
  const along = (p: Point) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / w
  const up = (p: Point) => {
    const t = along(p) / w,
      x = a[0] + t * (b[0] - a[0]),
      z = a[2] + t * (b[2] - a[2])
    return Math.hypot(p[0] - x, p[1] - a[1], p[2] - z)
  }
  const uv = ([a, b, c, d] as Point[]).map((p): UV => [along(p), up(p)])
  k.tri(a, b, c, tint, [uv[0], uv[1], uv[2]])
  if (Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2]) > 1e-4) k.tri(a, c, d, tint, [uv[0], uv[2], uv[3]])
}

/** Stone laid along the slope of a gable, from the kneeler to the apex. */
export function rake(
  k: Kit,
  x: number,
  low: number,
  apex: number,
  top: number,
  thick: number,
  z: number,
  depth: number,
  tint: string
) {
  const dx = apex - x,
    dy = top - low
  k.box(
    (x + apex) / 2,
    (low + top) / 2,
    z,
    Math.hypot(dx, dy) + thick * 0.8,
    thick,
    depth,
    tint,
    0,
    0,
    Math.atan2(dy * Math.sign(dx), Math.abs(dx))
  )
}

/** Alternate long and short jamb stones beside an opening, level with the brickwork. */
export function toothing(k: Kit, x: number, side: number, low: number, high: number, z: number, tint = stone) {
  const n = Math.max(2, Math.round((high - low) / 0.3)),
    h = (high - low) / n
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.1 : 0.2
    k.box(x + (side * w) / 2, low + (i + 0.5) * h, z, w, h - 0.008, 0.05, tint)
  }
}

/** A blind panel with side posts and a shadowed bed under a cusped head. */
export function niche(
  k: Kit,
  x: number,
  low: number,
  high: number,
  w: number,
  z: number,
  d = 0.07,
  tint = stone
) {
  const head = Math.min(w * 0.8, (high - low) * 0.6)
  panel(k, x - w / 2, x + w / 2, low, high, z + 0.008, 'stone:#a99e8b')
  cusped(k, x, high - head, w - 0.02, head, z + d, tint, 0)
  for (const s of both)
    k.box(x + s * (w / 2 - 0.018), (low + high) / 2, z + d / 2, 0.036, high - low, d + 0.02, tint)
}

/** Four round leaves cut through a square stone, with a moulded edge. */
export function quatrefoil(k: Kit, x: number, y: number, r: number, z: number, tint = stone) {
  const n = 32
  const inner = (i: number): Point => {
    const a = (2 * Math.PI * i) / n,
      // Each lobe is an arc about a centre part way out along the axes.
      t = ((a + Math.PI / 4) % (Math.PI / 2)) - Math.PI / 4,
      c = 0.44 * r,
      f = c * Math.cos(t) + Math.sqrt(Math.max(0, (0.43 * r) ** 2 - (c * Math.sin(t)) ** 2))
    return [x + f * Math.cos(a), y + f * Math.sin(a), z]
  }
  const outer = (i: number): Point => {
    const a = (2 * Math.PI * i) / n,
      f = r / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))
    return [x + f * Math.cos(a), y + f * Math.sin(a), z]
  }
  for (let i = 0; i < n; i++) {
    const a = inner(i),
      b = outer(i),
      c = outer(i + 1),
      d = inner(i + 1)
    quad(k, a, b, c, d, tint)
    quad(k, [d[0], d[1], z], [d[0], d[1], z - 0.1], [a[0], a[1], z - 0.1], [a[0], a[1], z], shade, [
      [0, 0],
      [0.1, 0],
      [0.1, 0.1],
      [0, 0.1],
    ])
  }
}

/** Two curled leaves on a moulding, pointing up and out. */
export function leaf(k: Kit, x: number, y: number, z: number, size: number, tint = weathered, lean = 0) {
  k.box(x, y, z, 0.62 * size, 0.42 * size, 0.6 * size, tint, 0, 0, lean + 0.5)
  k.box(
    x - 0.2 * size * Math.sin(lean),
    y + 0.36 * size,
    z + 0.16 * size,
    0.46 * size,
    0.34 * size,
    0.5 * size,
    tint,
    0.4,
    0,
    lean - 0.35
  )
}
