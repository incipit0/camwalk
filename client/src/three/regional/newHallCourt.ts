import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import type { P3 } from './placeParts'
import { court, turn } from './places/plans/fountainCourt'

// Parts shared by the dome, the library and the two ranges round Fountain Court
// at Murray Edwards College. The four outlines are one building on one grid. All
// of it is drawn in the frame of ./places/plans/fountainCourt.ts, with heights
// in metres above the Cam, so that walls and roofs meet although the
// foundations differ.
export const brick = 'paintedStock:#dcd6ca',
  concrete = 'matte:#c3bcae',
  weathered = 'plaster:#d8dad9',
  felt = 'matte:#96938a',
  bronze = 'matte:#3b3a38',
  timber = 'matte:#7a4535',
  pale = 'metal:#cfd2cd',
  dark = 'glass:#4c5a5e'

export function inCourt(k: Kit, site: Feature, paint: () => void) {
  const [x, z] = court(0, 0)
  k.at(x, -foundationLevel(site), z, turn, paint)
}

/** Frame of a wall from its left to its right end, as seen from outdoors. +Z faces out. */
export function onWall(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

type Shade = [low: number, high: number]
/** Upright face at depth z. The shade darkens or lifts its foot and its top. */
export function face(
  k: Kit,
  l: number,
  r: number,
  y: number,
  Y: number,
  z: number,
  finish: string,
  shade?: Shade
) {
  if (r - l < 1e-3 || Y - y < 1e-3) return
  const [p, q] = shade ?? [1, 1]
  k.tri([l, y, z], [r, y, z], [r, Y, z], finish, undefined, shade && [p, p, q])
  k.tri([l, y, z], [r, Y, z], [l, Y, z], finish, undefined, shade && [p, q, q])
}

/** Level rectangle facing up, or down as a soffit. */
export function plate(
  k: Kit,
  l: number,
  b: number,
  r: number,
  f: number,
  y: number,
  finish: string,
  down = false
) {
  const ring: P3[] = [
    [l, y, f],
    [r, y, f],
    [r, y, b],
    [l, y, b],
  ]
  if (down) ring.reverse()
  k.tri(ring[0], ring[1], ring[2], finish)
  k.tri(ring[0], ring[2], ring[3], finish)
}

/**
 * Block with even courses all round. `sides` picks the front (+Z), back, right
 * (+X), left, top and underside by their first letters.
 */
export function block(
  k: Kit,
  [l, r]: Vec2,
  [y, Y]: Vec2,
  [b, f]: Vec2,
  finish: string,
  sides = 'fbrlt',
  shade?: Shade
) {
  if (sides.includes('f')) face(k, l, r, y, Y, f, finish, shade)
  if (sides.includes('b')) k.at(0, 0, 0, Math.PI, () => face(k, -r, -l, y, Y, -b, finish, shade))
  if (sides.includes('r')) k.at(0, 0, 0, Math.PI / 2, () => face(k, -f, -b, y, Y, r, finish, shade))
  if (sides.includes('l')) k.at(0, 0, 0, -Math.PI / 2, () => face(k, b, f, y, Y, -l, finish, shade))
  if (sides.includes('t')) plate(k, l, b, r, f, Y, finish)
  if (sides.includes('u')) plate(k, l, b, r, f, y, finish, true)
}

/** Left edge, foot, width and height of an opening. */
export type Hole = [x: number, y: number, w: number, h: number]

/** Wall face with real openings. */
export function pierced(k: Kit, [l, r]: Vec2, [low, high]: Vec2, holes: Hole[], finish: string, z = 0) {
  const cuts = [...new Set([l, r, ...holes.flatMap(([x, , w]) => [x, x + w])])].sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i],
      mid = (a + b) / 2
    let y = low
    for (const [, foot, , h] of holes
      .filter(([x, , w]) => x < mid && x + w > mid)
      .sort((p, q) => p[1] - q[1])) {
      face(k, a, b, y, foot, z, finish)
      y = foot + h
    }
    face(k, a, b, y, high, z, finish)
  }
}

/** The sides, head and sill of an opening down to the given depth. */
export function lining(k: Kit, [x, y, w, h]: Hole, depth: number, finish: string, z = 0) {
  const [X, Y, b] = [x + w, y + h, z - depth]
  k.at(x, 0, b, Math.PI / 2, () => face(k, -depth, 0, y, Y, 0, finish))
  k.at(X, 0, z, -Math.PI / 2, () => face(k, -depth, 0, y, Y, 0, finish))
  plate(k, x, b, X, z, y, finish)
  plate(k, x, b, X, z, Y, finish, true)
}

/** Bars across a sheet of glass, as distances from its lower left corner, and their width. */
export type Panes = { posts?: number[]; rails?: number[]; bar?: number; glass?: string }

/** One sheet of glass at depth z in its frame. */
export function light(
  k: Kit,
  [x, y, w, h]: Hole,
  z: number,
  frame: string,
  { posts = [], rails = [], bar = 0.07, glass = dark }: Panes = {}
) {
  face(k, x, x + w, y, y + h, z, glass)
  for (const at of [bar / 2, w - bar / 2, ...posts]) k.box(x + at, y + h / 2, z + 0.03, bar, h, 0.07, frame)
  for (const at of [bar / 2, h - bar / 2, ...rails])
    k.box(x + w / 2, y + at, z + 0.03, w - 2 * bar, bar, 0.06, frame)
}

/** An opening with its lining and window in one call. */
export function opening(k: Kit, hole: Hole, depth: number, frame: string, panes?: Panes, finish = brick) {
  lining(k, hole, depth, finish)
  light(k, hole, -depth, frame, panes)
}

/** Part of an upright drum, facing out. Angles run from +X towards +Z. */
export function drum(
  k: Kit,
  r: number,
  [from, to]: Vec2,
  [low, high]: Vec2,
  finish: string,
  { sides = Math.ceil((to - from) / 0.24), inward = false }: { sides?: number; inward?: boolean } = {}
) {
  const at = (i: number, y: number): P3 => {
    const a = from + ((to - from) * i) / sides
    return [r * Math.cos(a), y, r * Math.sin(a)]
  }
  const run = (r * (to - from)) / sides
  for (let i = 0; i < sides; i++) {
    const [p, q] = inward ? [i, i + 1] : [i + 1, i],
      [u, v] = inward ? [i * run, (i + 1) * run] : [-(i + 1) * run, -i * run]
    const ring: [P3, Vec2][] = [
      [at(p, low), [u, low]],
      [at(q, low), [v, low]],
      [at(q, high), [v, high]],
      [at(p, high), [u, high]],
    ]
    for (const [a, b, c] of [
      [0, 1, 2],
      [0, 2, 3],
    ])
      k.tri(ring[a][0], ring[b][0], ring[c][0], finish, [ring[a][1], ring[b][1], ring[c][1]])
  }
}

/** Curved skin through rows of points, from the foot up. Each row runs left to right as seen from outside. */
export function skin(
  k: Kit,
  rows: P3[][],
  finish: string | ((row: number) => string),
  shade?: (row: number, column: number) => number
) {
  const gap = (p: P3, q: P3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
  const run = (points: P3[]) => {
    let d = 0
    return points.map((p, i) => (d += i ? gap(p, points[i - 1]) : 0))
  }
  const across = rows.map(run),
    up = rows[0].map((_, i) => run(rows.map((row) => row[i])))
  for (let j = 1; j < rows.length; j++)
    for (let i = 1; i < rows[0].length; i++)
      for (const corners of [
        [
          [j - 1, i - 1],
          [j - 1, i],
          [j, i],
        ],
        [
          [j - 1, i - 1],
          [j, i],
          [j, i - 1],
        ],
      ]) {
        const [a, b, c] = corners.map(([n, m]) => rows[n][m])
        if (gap(a, b) < 1e-3 || gap(b, c) < 1e-3 || gap(a, c) < 1e-3) continue
        k.tri(
          a,
          b,
          c,
          typeof finish === 'string' ? finish : finish(j - 1),
          corners.map(([n, m]): Vec2 => [across[n][m], up[m][n]]),
          shade && (corners.map(([n, m]) => shade(n, m)) as P3)
        )
      }
}

/** Upright outline of any shape at depth z, seen from +Z. */
export function upright(k: Kit, outline: Vec2[], z: number, finish: string) {
  for (const corners of ShapeUtils.triangulateShape(
    outline.map((p) => new Vector2(...p)),
    []
  )) {
    let [a, b, c] = corners.map((i) => outline[i])
    if ((b[0] - a[0]) * (c[1] - a[1]) < (b[1] - a[1]) * (c[0] - a[0])) [b, c] = [c, b]
    k.tri([...a, z], [...b, z], [...c, z], finish)
  }
}

/** Concrete band along the top of a wall, streaked below its upper edge, with its return over the roof. */
export function parapet(k: Kit, l: number, r: number, low: number, high: number, finish = weathered) {
  const n = Math.ceil((r - l) / 1.3),
    mid = low + 0.55 * (high - low),
    [lit, deep] = finish === weathered ? [1.2, 0.36] : [1, 0.2]
  const x = (i: number) => l + ((r - l) * i) / n,
    stain = (i: number) => 0.5 + 0.5 * Math.sin(i * 2.3 + l + 3 * r)
  for (let i = 0; i < n; i++) {
    const [a, b, s, t] = [x(i), x(i + 1), stain(i), stain(i + 1)],
      foot = [lit, lit],
      belt = [s, t].map((v) => lit * (1 - 0.4 * deep * v)),
      rim = [s, t].map((v) => lit * (1 - deep * (0.6 + 0.4 * v)))
    for (const [y, Y, [p, q], [P, Q]] of [
      [low, mid, foot, belt],
      [mid, high, belt, rim],
    ] as [number, number, number[], number[]][]) {
      k.tri([a, y, 0], [b, y, 0], [b, Y, 0], finish, undefined, [p, q, Q])
      k.tri([a, y, 0], [b, Y, 0], [a, Y, 0], finish, undefined, [p, Q, P])
    }
  }
  // The return goes on below the roof, so that no light leaks in under it.
  block(k, [l, r], [high - 0.95, high], [-0.34, 0], finish, 'bt', [lit, lit * (1 - 0.7 * deep)])
}

// Levels of the glazed galleries on both long sides of the court.
const [head, band, floor] = [17.4, 15.97, 15.13]
/**
 * Two storeys of glass in a concrete grid. The upper gallery is open to view,
 * with a white wall and pictures 2.3 m behind the panes.
 */
export function gallery(k: Kit, w: number, bays: number, base: number, hung: number) {
  parapet(k, 0, w, head, 18.7, concrete)
  plate(k, 0, -0.34, w, 0, head, concrete, true)
  for (let i = 0; i <= bays; i++)
    k.box(
      Math.min(w - 0.1, Math.max(0.1, (i * w) / bays)),
      (base + head) / 2,
      -0.16,
      0.2,
      head - base,
      0.3,
      concrete
    )
  k.box(w / 2, band + 0.14, -0.16, w, 0.28, 0.24, concrete)
  k.box(w / 2, floor + 0.17, -0.17, w, 0.34, 0.24, concrete)
  face(k, 0, w, floor + 0.34, head, -0.2, 'plateGlass:#a9bdb8')
  face(k, 0, w, base, floor, -0.2, 'glass:#586a68')
  const back = -2.5,
    pictures = ['#7d5146', '#b08d5c', '#66788a', '#c9bda5', '#4a5157', '#8b946f', '#a5645a']
  block(k, [0, w], [floor + 0.32, head + 0.1], [back, back], '#e4dfd2', 'f')
  plate(k, 0, back, w, -0.2, floor + 0.32, '#a3988a')
  plate(k, 0, back, w, -0.2, head + 0.1, '#d9d5ca', true)
  block(k, [0, 0], [floor + 0.32, head + 0.1], [back, -0.2], '#d9d3c6', 'r')
  block(k, [w, w], [floor + 0.32, head + 0.1], [back, -0.2], '#d9d3c6', 'l')
  for (let i = 0; i < bays; i++) {
    const n = i * 5 + hung,
      wide = 0.6 + (n % 4) * 0.22
    if (n % 7 === 3) continue
    const high = 0.6 + (n % 3) * 0.16,
      x = (i + 0.5) * (w / bays)
    k.box(x, 16.55, back + 0.03, wide, high, 0.04, n % 2 ? '#f2efe8' : '#35322f')
    face(
      k,
      x - wide / 2 + 0.09,
      x + wide / 2 - 0.09,
      16.62 - high / 2,
      16.55,
      back + 0.06,
      pictures[(n + 2) % 7]
    )
    face(k, x - wide / 2 + 0.09, x + wide / 2 - 0.09, 16.55, 16.48 + high / 2, back + 0.06, pictures[n % 7])
  }
}
