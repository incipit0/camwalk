import { ShapeUtils, Vector2 } from 'three'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'

// Pierced walls, arches and glazing for the church, The Hobson and Stone Yard.
// Everything is in wall space: X to the right, Y up and +Z towards the viewer.
export type V2 = [x: number, y: number]

/** Height of an arch above its springing. Low arches are four-centred, tall ones two-centred. */
export function crown(u: number, r: number, rise: number) {
  const t = Math.min(1, Math.abs(u) / r)
  if (rise < r * 1.15) return rise * (0.88 * Math.sqrt(1 - t * t) + 0.12 * (1 - t))
  const radius = (r * r + rise * rise) / (2 * r)
  return Math.sqrt(Math.max(0, radius ** 2 - (t * r + radius - r) ** 2))
}

/** Arch from its left springing to its right one. A round arch has no point. */
export function arch(x: number, y: number, r: number, rise: number, n = 5, round = false): V2[] {
  return Array.from({ length: 2 * n + 1 }, (_, i): V2 => {
    const u = -Math.cos((Math.PI * i) / (2 * n)) * r
    return [x + u, y + (round ? rise * Math.sin((Math.PI * i) / (2 * n)) : crown(u, r, rise))]
  })
}

/** Outline of an arched opening, anticlockwise from its lower left corner. */
export function opening(
  x: number,
  foot: number,
  w: number,
  spring: number,
  rise: number,
  n = 5,
  round = false
) {
  const head = arch(x, spring, w / 2, rise, n, round).reverse()
  return [[x - w / 2, foot], [x + w / 2, foot], ...head] as V2[]
}

export const rect = (x: number, y: number, X: number, Y: number): V2[] => [
  [x, y],
  [X, y],
  [X, Y],
  [x, Y],
]

/** Flat face with openings. */
export function cut(k: Kit, outline: V2[], holes: V2[][], z: number, finish: string) {
  const all = [outline, ...holes].flat()
  const rings = [outline, ...holes].map((ring) => ring.map(([x, y]) => new Vector2(x, y)))
  for (const face of ShapeUtils.triangulateShape(rings[0], rings.slice(1))) {
    const [a, b, c] = face.map((i) => all[i])
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(turn) < 1e-6) continue
    const [p, q, r] = turn > 0 ? [a, b, c] : [a, c, b]
    k.tri([...p, z], [...q, z], [...r, z], finish)
  }
}

/** Upright rectangle of two triangles. */
export function quad(k: Kit, x: number, y: number, X: number, Y: number, z: number, finish: string) {
  k.tri([x, y, z], [X, y, z], [X, Y, z], finish)
  k.tri([x, y, z], [X, Y, z], [x, Y, z], finish)
}

function band(k: Kit, [a, b, c, d]: [P3, P3, P3, P3], w: number, h: number, s: number, finish: string) {
  k.tri(a, b, c, finish, [
    [s, 0],
    [s + w, 0],
    [s + w, h],
  ])
  k.tri(a, c, d, finish, [
    [s, 0],
    [s + w, h],
    [s, h],
  ])
}

/**
 * Sides of an opening between its outline on the wall and another behind it. The same
 * outline twice gives square jambs, a smaller one behind gives splayed ones.
 */
export function jambs(k: Kit, ring: V2[], front: number, back: number, finish: string, inner = ring) {
  let s = 0
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length,
      b = ring[j],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (w < 1e-4) return
    band(
      k,
      [
        [...a, front],
        [...b, front],
        [...inner[j], back],
        [...inner[i], back],
      ],
      w,
      Math.hypot(front - back, inner[i][0] - a[0], inner[i][1] - a[1]),
      s,
      finish
    )
    s += w
  })
}

/** Flat moulding along a line, with its front at z and its back `depth` behind. */
export function bar(
  k: Kit,
  line: V2[],
  width: number,
  z: number,
  depth: number,
  finish: string,
  closed = false
) {
  const n = line.length
  const side = (a: V2, b: V2): V2 => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  const off = line.map((p, i): V2 => {
    const a = i || closed ? line[(i + n - 1) % n] : undefined,
      b = i < n - 1 || closed ? line[(i + 1) % n] : undefined
    const l = side(a ?? p, a ? p : b!),
      m = side(b ? p : a!, b ?? p)
    const mitre = width / 2 / Math.max(0.3, 1 + l[0] * m[0] + l[1] * m[1])
    return [(l[0] + m[0]) * mitre, (l[1] + m[1]) * mitre]
  })
  const at = (i: number, s: number, depth: number): P3 => [
    line[i][0] + s * off[i][0],
    line[i][1] + s * off[i][1],
    depth,
  ]
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n,
      back = z - depth,
      w = Math.hypot(line[j][0] - line[i][0], line[j][1] - line[i][1])
    const [a, b, c, d] = [at(i, -1, z), at(j, -1, z), at(j, 1, z), at(i, 1, z)]
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
    if (depth <= 0) continue
    band(k, [d, c, at(j, 1, back), at(i, 1, back)], w, depth, 0, finish)
    band(k, [b, a, at(i, -1, back), at(j, -1, back)], w, depth, 0, finish)
  }
}

/** Long and short corner stones, a few millimetres proud. `way` points into the wall. */
export function quoins(
  k: Kit,
  x: number,
  from: number,
  to: number,
  z: number,
  way: 1 | -1,
  finish: string,
  [short, long] = [0.24, 0.46]
) {
  const strip = (w: number, W: number, y: number, Y: number) =>
    quad(k, way > 0 ? x + w : x - W, y, way > 0 ? x + W : x - w, Y, z, finish)
  strip(0, short, from, to)
  const n = Math.max(1, Math.round((to - from) / 0.72)),
    step = (to - from) / n
  for (let i = 0; i < n; i++) strip(short, long, from + i * step, from + (i + 0.5) * step)
}

/** Closed iron gate or railing across the local X axis. */
export function ironGate(k: Kit, x: number, w: number, h: number, paint = '#1f2122', step = 0.13) {
  const n = Math.round(w / step)
  for (let i = 0; i <= n; i++) {
    const end = i % n === 0
    k.box(x + (i / n - 0.5) * w, h / 2, 0, end ? 0.05 : 0.018, h, end ? 0.05 : 0.018, paint)
  }
  for (const y of [0.12, h * 0.55, h - 0.12]) k.box(x, y, 0, w, 0.035, 0.028, paint)
}

/** Visit a wall between two points on plan, given as X and Z. X starts at the first and +Z faces out. */
export function between(k: Kit, a: V2, b: V2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

/**
 * Slopes on both sides of a ridge that runs back from a gable. Each end gives its
 * left and right wall and its Z, so that the roof can follow a plan that is not square.
 */
export function gabledRoof(
  k: Kit,
  [l, r, z]: P3,
  [L, R, Z]: P3,
  eaves: number,
  ridge: number,
  finish: string,
  over = 0.2,
  cap = finish
) {
  const drop = eaves - (over * (ridge - eaves) * 2) / (r - l),
    front: P3 = [(l + r) / 2, ridge, z],
    back: P3 = [(L + R) / 2, ridge, Z]
  sheet(k, [[r + over, drop, z], [R + over, drop, Z], back, front], finish)
  sheet(k, [[L - over, drop, Z], [l - over, drop, z], front, back], finish)
  k.rod(front[0], ridge + 0.02, z, back[0], ridge + 0.02, Z, 0.09, cap, 6)
}
