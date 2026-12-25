import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Parts shared by the buildings around Devonshire Road corner. Each stands in
// the frame of its front: X runs left to right as seen from the street, and
// depth is measured back from the front. Sizes are metres.
export const paint = 'matte:#e4e1d8',
  black = 'metal:#27292b',
  felt = 'matte:#6b6c6a',
  red = '#a5644a',
  buff = '#b99a72'

/** Origin at the left end of one mapped front, with Y zero at an absolute floor level. */
export function fronted(k: Kit, site: Feature, i: number, floor: number, draw: (w: number) => void) {
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  k.at(a[0], floor - foundationLevel(site), a[1], yawOf(a, b), () => draw(length(a, b)))
}

/** Solid range between two stations, depths and heights. */
export function mass(k: Kit, [l, r]: Vec2, [f, b]: Vec2, [low, high]: Vec2, finish: string) {
  // A box stretches this scan over each face. Sheets keep its courses in metres.
  if (finish.startsWith('paintedStock')) {
    prism(
      k,
      [
        [l, f],
        [r, f],
        [r, b],
        [l, b],
      ],
      [low, high],
      finish
    )
    return
  }
  k.box((l + r) / 2, (low + high) / 2, -(f + b) / 2, r - l, high - low, b - f, finish)
}

/** Side wall at station u, on the left (-1) or right (1). X is centred on this depth. */
export const flank = (k: Kit, u: number, s: number, depth: number, draw: () => void) =>
  k.at(u, 0, -depth, (s * Math.PI) / 2, draw)

/** Wall between two points given as station and depth. X starts at the first. */
export const edge = (k: Kit, [u, d]: Vec2, [v, e]: Vec2, draw: (w: number) => void) =>
  k.at(u, 0, -d, yawOf([u, -d], [v, -e]), () => draw(Math.hypot(v - u, e - d)))

/** Range on any convex outline of stations and depths, with a flat top. */
export function prism(k: Kit, ring: Vec2[], [low, high]: Vec2, finish: string, top = felt) {
  ring.forEach((p, i) =>
    edge(k, p, ring[(i + 1) % ring.length], (w) =>
      sheet(
        k,
        [
          [0, low, 0],
          [w, low, 0],
          [w, high, 0],
          [0, high, 0],
        ],
        finish
      )
    )
  )
  sheet(
    k,
    ring.map(([u, d]): P3 => [u, high, -d]),
    top
  )
}

type Pitch = {
  u: Vec2
  d: Vec2
  eaves: number
  ridge: number
  finish: string
  /** Overhang at the eaves, then past the left and right ends. */
  over?: number
  verge?: Vec2
  /** Wall finish of the left and right gables. Empty leaves an end open. */
  gables?: [string, string]
}
/** Roof with its ridge parallel to the front. */
export function pitch(k: Kit, roof: Pitch) {
  const { u, d, eaves, ridge, finish, over = 0.16, verge = [0, 0], gables = ['', ''] } = roof
  const half = (d[1] - d[0]) / 2,
    mid = (d[0] + d[1]) / 2,
    drop = eaves - ((ridge - eaves) / half) * over,
    l = u[0] - verge[0],
    r = u[1] + verge[1]
  for (const s of [1, -1]) {
    const z = -mid + s * (half + over),
      foot: P3[] = [
        [l, drop, z],
        [r, drop, z],
      ],
      top: P3[] = [
        [r, ridge, -mid],
        [l, ridge, -mid],
      ]
    sheet(k, s > 0 ? [...foot, ...top] : [foot[1], foot[0], top[1], top[0]], finish)
    // The gutter and soffit close the eaves from below.
    k.box((l + r) / 2, drop - 0.03, z - s * (over / 2 - 0.05), r - l, 0.1, over + 0.1, black)
  }
  k.rod(l, ridge + 0.01, -mid, r, ridge + 0.01, -mid, 0.085, finish, 5)
  gables.forEach((wall, i) => {
    if (!wall) return
    flank(k, u[i], i ? 1 : -1, mid, () =>
      sheet(
        k,
        [
          [-half, eaves, 0],
          [half, eaves, 0],
          [0, ridge, 0],
        ],
        wall
      )
    )
  })
}

/** One over one sash with a projecting sill and a flat head. */
export function sash(k: Kit, x: number, sill: number, w: number, h: number, head = paint) {
  plainSash(k, x, sill + h / 2, 0, w, h)
  k.box(x, sill - 0.05, 0.06, w + 0.2, 0.1, 0.16, paint)
  if (head) k.box(x, sill + h + 0.09, 0.035, w + 0.24, 0.18, 0.09, head)
}

/** Points of a half round or flatter arch from left to right, about (x, y). */
export const arc = (x: number, y: number, w: number, rise: number, n: number): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n)
    return [x + (w / 2) * Math.cos(t), y + rise * Math.sin(t)]
  })

/** Ring of bricks or a painted moulding over an arch. */
export function archRing(k: Kit, points: Vec2[], finish: string, deep = 0.16, z = 0.04, thick = 0.08) {
  const [back, front] = [z - thick / 2, z + thick / 2]
  // Neighbouring pieces share the mitre at their joint, so the ring stays smooth.
  const rim = points.map(([u, v], i): Vec2 => {
    const [a, b] = points[i && i - 1],
      [c, d] = points[i + 1] ?? [u, v],
      out = deep / Math.hypot(c - a, d - b)
    return [u - (d - b) * out, v + (c - a) * out]
  })
  const at = ([x, y]: Vec2, z: number): P3 => [x, y, z]
  for (let i = 1; i < points.length; i++) {
    const [p, q, r, s] = [points[i - 1], points[i], rim[i], rim[i - 1]]
    sheet(k, [at(p, front), at(q, front), at(r, front), at(s, front)], finish)
    sheet(k, [at(s, front), at(r, front), at(r, back), at(s, back)], finish)
    sheet(k, [at(p, back), at(q, back), at(q, front), at(p, front)], finish)
  }
}

/** Door under an arched head. The head is filled with the leaf or with glass. */
export function archedDoor(
  k: Kit,
  x: number,
  y: number,
  leaf: string,
  { w = 0.9, h = 1.75, rise = 0.32, head = paint, light = '', ring = 0.16, step = 0.36 } = {}
) {
  const crown = arc(x, y + h, w, rise, 6)
  k.box(x, y + h / 2, 0.02, w + 0.14, h, 0.05, paint)
  k.box(x, y + h / 2, 0.045, w, h, 0.04, leaf)
  for (let i = 1; i < 6; i++)
    k.tri(
      [crown[0][0], crown[0][1], 0.05],
      [crown[i + 1][0], crown[i + 1][1], 0.05],
      [crown[i][0], crown[i][1], 0.05],
      light || leaf
    )
  archRing(k, crown, head, ring)
  if (light) {
    k.box(x, y + h, 0.06, w, 0.06, 0.05, paint)
    for (const v of [0.5, 1.2]) k.box(x, y + v, 0.07, w * 0.62, 0.5, 0.014, leaf)
  } else for (const u of [-0.25, 0, 0.25]) k.box(x + u * w, y + h / 2, 0.068, 0.018, h, 0.008, '#1b1d1e')
  k.box(x + w * 0.36, y + 0.98, 0.08, 0.05, 0.1, 0.05, 'metal:#b9b4a6')
  k.box(x, y - 0.06, step / 2, w + 0.3, 0.14, step, 'stone:#d9d2c4')
}

/** Corbelled stack with its long side across the ridge and pots in rows of two. */
export function acrossStack(
  k: Kit,
  u: number,
  depth: number,
  [from, top]: Vec2,
  finish: string,
  pots: number,
  tint = buff,
  size: Vec2 = [0.75, 1.4]
) {
  const [w, d] = size
  k.box(u, (from + top) / 2, -depth, w, top - from, d, finish)
  for (const [y, out] of [
    [0.34, 0.1],
    [0.08, 0.18],
  ])
    k.box(u, top - y, -depth, w + out, 0.16, d + out, finish)
  const rows = Math.ceil(pots / 2)
  for (let i = 0; i < pots; i++)
    k.cyl(
      u + (i % 2 ? 0.17 : -0.17),
      top + 0.22,
      -depth + ((i >> 1) - (rows - 1) / 2) * 0.4,
      0.1,
      0.125,
      0.46,
      tint,
      6
    )
}

/** Wheeled bin with its lid towards local +Z. */
export function bin(k: Kit, x: number, z: number, tint: string, yaw = 0, size = 1, wide = 1) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, 0.52 * size, 0, 0.5 * size * wide, 0.94 * size, 0.52 * size, tint)
    k.box(0, 1.02 * size, 0.02, 0.57 * size * wide, 0.08, 0.64 * size, tint)
    k.box(0, 0.93 * size, -0.31 * size, 0.46 * size * wide, 0.05, 0.08, '#1f2122')
    for (const s of [-1, 1])
      k.cyl(s * 0.24 * size * wide, 0.1, -0.22 * size, 0.1, 0.1, 0.05, '#1f2122', 8, 0, 0, Math.PI / 2)
  })
}
