import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { sheet, type P3 } from './placeParts'
import { tint } from './rayDolbyPlan'

// Glazing and lettering shared by the street fronts of the Ray Dolby Centre. +Z faces
// outdoors.

/**
 * A flat underside, given with its corners clockwise from above. Pale paving lights the
 * real soffits more than the brown ground light here does, so their tint is lifted and
 * cooled until they read as white in shade.
 */
export function soffit(k: Kit, ring: P3[], finish = 'matte:#d2e3ff', lift = 2.6) {
  for (let i = 2; i < ring.length; i++)
    k.tri(ring[0], ring[i - 1], ring[i], finish, undefined, [lift, lift, lift])
}

/** Upright rectangle from its lower left to its upper right corner. */
export const plate = (k: Kit, l: number, b: number, r: number, t: number, z: number, finish: string) =>
  panel(k, (l + r) / 2, (b + t) / 2, z, r - l, t - b, finish)

/** Fine shadow joints between concrete panels, just proud of the wall. */
export function joints(k: Kit, [l, r]: Vec2, [b, t]: Vec2, xs: number[], ys: number[], z = 0.008) {
  for (const x of xs) panel(k, x, (b + t) / 2, z, 0.022, t - b, tint.joint)
  for (const y of ys) panel(k, (l + r) / 2, y, z, r - l, 0.022, tint.joint)
}

type Fold = { glass?: string; frame?: string; deep: number; transoms?: number[] }
/**
 * One bay of folded glazing. The pane starts just behind the left pier and runs back to
 * `deep` at the right one, so a triangle of soffit shows above it and of sill below.
 * Foot and head run left to right and may slope. `paint` draws in the plane of the glass.
 */
export function folded(
  k: Kit,
  foot: Vec2[],
  head: Vec2[],
  { glass = tint.seeThrough, frame = tint.dark, deep, transoms = [] }: Fold,
  paint?: (w: number) => void
) {
  const l = foot[0][0],
    r = foot.at(-1)![0],
    front = -0.06
  const back = (x: number) => front - ((x - l) / (r - l)) * (deep + front)
  const on = ([x, y]: Vec2, lift = 0, out = 0): P3 => [x, y + lift, back(x) + out]
  sheet(k, [...foot.map((p) => on(p)), ...head.map((p) => on(p)).reverse()], glass)
  foot.slice(1).forEach((q, i) => {
    const p = foot[i]
    sheet(k, [[p[0], p[1], 0], [q[0], q[1], 0], on(q), on(p)], tint.concrete)
    sheet(k, [on(p, 0, 0.02), on(q, 0, 0.02), on(q, 0.07, 0.02), on(p, 0.07, 0.02)], frame)
  })
  head.slice(1).forEach((q, i) => {
    const p = head[i]
    soffit(k, [[p[0], p[1], 0], on(p), on(q), [q[0], q[1], 0]])
    sheet(k, [on(p, -0.07, 0.02), on(q, -0.07, 0.02), on(q, 0, 0.02), on(p, 0, 0.02)], frame)
  })
  const w = Math.hypot(r - l, back(r) - back(l))
  k.at((l + r) / 2, 0, back((l + r) / 2), Math.atan2(back(l) - back(r), r - l), () => {
    plate(k, -w / 2, foot[0][1], 0.05 - w / 2, head[0][1], 0.024, frame)
    plate(k, w / 2 - 0.05, foot.at(-1)![1], w / 2, head.at(-1)![1], 0.024, frame)
    const low = Math.max(...foot.map((p) => p[1])) + 0.05,
      high = Math.min(...head.map((p) => p[1])) - 0.3
    for (const y of transoms) if (y > low && y < high) k.box(0, y, 0.02, w, 0.07, 0.09, frame)
    paint?.(w)
  })
}

/** Flat curtain wall with `n` panes and slim mullions. */
export function curtain(
  k: Kit,
  [l, r]: Vec2,
  [b, t]: Vec2,
  n: number,
  { glass = tint.seeThrough, frame = tint.steel, transoms = [] as number[], z = 0 } = {}
) {
  plate(k, l, b, r, t, z, glass)
  for (let i = 0; i <= n; i++) k.box(l + ((r - l) * i) / n, (b + t) / 2, z + 0.03, 0.055, t - b, 0.1, frame)
  for (const y of [b + 0.04, t - 0.04]) k.box((l + r) / 2, y, z + 0.024, r - l, 0.08, 0.08, frame)
  for (const y of transoms) k.box((l + r) / 2, y, z + 0.036, r - l, 0.07, 0.1, tint.dark)
}

/** A pair of glazed doors in a pale frame, standing on y. */
export function doorPair(k: Kit, x: number, y: number, z: number, w: number, h: number, frame = tint.steel) {
  for (const s of [-1, 0, 1]) k.box(x + (s * (w - 0.08)) / 2, y + h / 2, z, 0.1, h, 0.09, frame)
  for (const v of [0.07, h - 0.05]) k.box(x, y + v, z, w, v < 1 ? 0.14 : 0.1, 0.085, frame)
  for (const s of [-1, 1]) k.box(x + s * 0.13, y + 1.05, z + 0.08, 0.035, 0.55, 0.035, tint.steel)
}

/** Frameless glass guard along a straight edge, with a slim steel rail. */
export function guard(k: Kit, a: P3, b: P3, h = 1.1) {
  sheet(k, [a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]], tint.seeThrough)
  k.rod(a[0], a[1] + h, a[2], b[0], b[1] + h, b[2], 0.024, tint.steel, 6)
  k.rod(a[0], a[1] + 0.03, a[2], b[0], b[1] + 0.03, b[2], 0.03, tint.steel, 4)
}

type Glyph = [width: number, ...strokes: Vec2[][]]
const arc = (from: number, to: number, n: number): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)]
  })
// prettier-ignore
const letters: Record<string, Glyph> = {
  A: [0.8, [[0, 0], [0.4, 1], [0.8, 0]], [[0.14, 0.32], [0.66, 0.32]]],
  B: [0.54, [[0.3, 0.53], [0, 0.53], [0, 1], [0.3, 1], [0.46, 0.88], [0.46, 0.66], [0.3, 0.53], [0.54, 0.4], [0.54, 0.14], [0.32, 0], [0, 0], [0, 0.53]]],
  C: [0.86, arc(45, 315, 9)],
  D: [0.76, [[0, 0], [0, 1], [0.3, 1], [0.62, 0.84], [0.76, 0.5], [0.62, 0.16], [0.3, 0], [0, 0]]],
  E: [0.5, [[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.46, 0.52]]],
  H: [0.7, [[0, 0], [0, 1]], [[0.7, 0], [0.7, 1]], [[0, 0.52], [0.7, 0.52]]],
  I: [0.02, [[0, 0], [0, 1]]],
  L: [0.45, [[0, 1], [0, 0], [0.45, 0]]],
  N: [0.75, [[0, 0], [0, 1], [0.75, 0], [0.75, 1]]],
  O: [1, arc(0, 360, 12)],
  R: [0.55, [[0, 0], [0, 1], [0.3, 1], [0.5, 0.86], [0.5, 0.64], [0.3, 0.5], [0, 0.5]], [[0.26, 0.5], [0.55, 0]]],
  S: [0.5, [[0.46, 0.84], [0.33, 0.98], [0.16, 0.98], [0.04, 0.84], [0.06, 0.66], [0.43, 0.38], [0.47, 0.18], [0.34, 0.02], [0.14, 0.02], [0.02, 0.16]]],
  T: [0.6, [[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]],
  V: [0.75, [[0, 1], [0.375, 0], [0.75, 1]]],
  Y: [0.7, [[0, 1], [0.35, 0.48], [0.7, 1]], [[0.35, 0.48], [0.35, 0]]],
}
/** One line of raised capitals on its baseline. Returns the right hand end. */
function capitals(k: Kit, text: string, x: number, y: number, z: number, size: number) {
  const half = size * 0.065
  for (const c of text) {
    const [width, ...strokes] = letters[c] ?? [0.38]
    for (const line of strokes)
      line.slice(1).forEach((q, i) => {
        const p = line[i]
        const [a, b, A, B] = [p[0] * 0.9, p[1], q[0] * 0.9, q[1]].map((v) => v * size)
        const d = Math.hypot(A - a, B - b),
          u = ((A - a) / d) * half,
          v = ((B - b) / d) * half
        // A soft offset copy stands in for the shadow behind each letter.
        for (const [o, depth, finish] of [
          [0, z + 0.05, 'matte:#33383c'],
          [0.022, z + 0.012, 'matte:#a3a5a4'],
        ] as const) {
          const at = (s: number, t: number, px: number, py: number): P3 => [
            x + px + s * u - t * v + o,
            y + py + s * v + t * u - o,
            depth,
          ]
          sheet(k, [at(-1, -1, a, b), at(1, -1, A, B), at(1, 1, A, B), at(-1, 1, a, b)], finish)
        }
      })
    x += (width * 0.9 + 0.17) * size
  }
  return x
}
/** The name in two sizes, as over the doors and on the south wing. */
export function nameplate(k: Kit, left: number, base: number, z: number) {
  const next = capitals(k, 'RAY DOLBY CENTRE', left, base, z, 0.43)
  capitals(k, 'CAVENDISH LABORATORY', next + 0.35, base, z, 0.29)
}
