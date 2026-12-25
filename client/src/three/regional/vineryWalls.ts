import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { coat, dim, face, type Coat, type Point } from './homeFinish'
import { paintWall, type Hole } from './homeFronts'

// Walls and roofs of the buildings with a model of their own off Vinery
// Road. A site is drawn in the space of its front: X runs from the left
// corner to the right as seen from the street, Z is zero on the mapped
// front and grows towards the street. Heights start at the foundation.
export type Site = {
  /** Width of the front and depth of the outline. */
  w: number
  d: number
  /** Foot of a wall between two points, below the lowest ground along it. */
  foot: (p: Vec2, q: Vec2) => number
  /** Ground beside the building. */
  ground: (x: number, z: number) => number
  toMap: (x: number, z: number) => Vec2
}
/** Paint a four-sided outline in the space of its front edge. */
export function onSite(k: Kit, site: Feature, edge: number, paint: (s: Site) => void) {
  const { points } = site,
    n = points.length
  const a = points[edge],
    b = points[(edge + 1) % n],
    c = points[(edge + 2) % n]
  const w = length(a, b)
  const [u, v] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  // Seen from the front, the street lies to the right of the walk from B to A.
  const toMap = (x: number, z: number): Vec2 => [a[0] + u * x - v * z, a[1] + v * x + u * z]
  const local = k.scope === 'building'
  const level = local ? 0 : foundationLevel(site)
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    paint({
      w,
      d: length(b, c),
      toMap,
      foot: (p, q) => (local ? -0.12 : wallProfile(toMap(...p), toMap(...q), level, -0.12).base),
      ground: (x, z) => (local ? 0 : walkHeight(...toMap(x, z)) - level),
    })
  )
}

/** The same site with its left end moved out past the mapped corner. */
export function longer(k: Kit, s: Site, by: number, paint: (s: Site) => void) {
  const back = ([x, z]: Vec2): Vec2 => [x - by, z]
  k.at(-by, 0, 0, 0, () =>
    paint({
      w: s.w + by,
      d: s.d,
      foot: (p, q) => s.foot(back(p), back(q)),
      ground: (x, z) => s.ground(x - by, z),
      toMap: (x, z) => s.toMap(x - by, z),
    })
  )
}

export type WallOptions = {
  /** Level top, or heights along the wall. */
  top: number | Vec2[]
  /** Foot of an upper wall. The ground by default. */
  from?: number
  holes?: Hole[]
  paint: Coat
}
/** Wall from P to Q, left to right as seen from outside. */
export function wall(
  k: Kit,
  s: Site,
  p: Vec2,
  q: Vec2,
  { top, from, holes, paint }: WallOptions,
  finish?: (w: number) => void
) {
  const w = Math.hypot(q[0] - p[0], q[1] - p[1])
  k.at(p[0], 0, p[1], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
    paintWall(k, {
      w,
      base: from ?? s.foot(p, q),
      tops:
        typeof top === 'number'
          ? [
              [0, top],
              [w, top],
            ]
          : top,
      holes,
      paint: () => paint,
      // Carry the bond round the corners.
      phase: p[0] + p[1],
    })
    finish?.(w)
  })
}
export const hole = (
  kind: Hole['kind'],
  x: number,
  w: number,
  low: number,
  top: number,
  deep = 0.09
): Hole => ({
  kind,
  x,
  w,
  low,
  top,
  deep,
  lights: 1,
})

/** Horizontal boarding between two heights, lapped by a shadow gap. */
export function boarding(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  tint: string,
  pitch = 0.155
) {
  if (y1 - y0 < 0.03) return
  k.box((x0 + x1) / 2, (y0 + y1) / 2, z - 0.01, x1 - x0, y1 - y0, 0.02, dim(tint, 0.45))
  const n = Math.max(1, Math.round((y1 - y0) / pitch))
  const h = (y1 - y0) / n
  for (let i = 0; i < n; i++)
    k.box(
      (x0 + x1) / 2,
      y0 + (i + 0.5) * h + 0.005,
      z + 0.008,
      x1 - x0,
      h - 0.012,
      0.022,
      dim(tint, [1, 0.93, 1.06, 0.97][(i * 3) % 4]),
      -0.06
    )
}

/**
 * One slope of tiles as a flat piece, from its lower left corner round to the
 * upper left as seen from outside. Courses follow the lower edge. `start` is the
 * distance up the slope where that edge lies.
 */
export function tiled(k: Kit, corners: Point[], cover: string, start = 0) {
  const [a, b] = corners
  const along = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map((v) => v / along)
  // Up the slope: the part of the last corner which is square to the eaves.
  const e = corners.at(-1)!
  const r = [e[0] - a[0], e[1] - a[1], e[2] - a[2]]
  const t = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]
  const up = r.map((v, i) => v - t * u[i])
  const high = Math.hypot(...up)
  const paint = coat(cover)
  // Fix the joints to the site so that they run on over the next piece.
  const first = Math.abs(u[0]) > Math.abs(u[2]) ? a[0] * Math.sign(u[0]) : a[2] * Math.sign(u[2])
  face(
    k,
    corners,
    paint,
    corners.map((p) => {
      const q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]
      return [
        first + q[0] * u[0] + q[1] * u[1] + q[2] * u[2],
        start + (q[0] * up[0] + q[1] * up[1] + q[2] * up[2]) / high,
      ]
    })
  )
}

/** Verge board up one slope of a gable, in wall space. */
export function verge(
  k: Kit,
  [x0, y0]: Vec2,
  [x1, y1]: Vec2,
  z: number,
  tint: string,
  high = 0.17,
  thick = 0.045
) {
  k.box(
    (x0 + x1) / 2,
    (y0 + y1) / 2 - high / 2,
    z,
    Math.hypot(x1 - x0, y1 - y0),
    high,
    thick,
    tint,
    0,
    0,
    Math.atan2(y1 - y0, x1 - x0)
  )
}

/** Close-boarded timber fence between two points of a site, over the ground. */
export function fence(k: Kit, p: Vec2, q: Vec2, high: number, tint: string) {
  const w = Math.hypot(q[0] - p[0], q[1] - p[1])
  terrain(k, () =>
    k.at(p[0], 0, p[1], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
      const n = Math.round(w / 0.15),
        bays = Math.max(1, Math.round(w / 1.8))
      for (let i = 0; i < n; i++)
        k.box(
          ((i + 0.5) * w) / n,
          high / 2 + 0.03,
          i % 2 ? 0.012 : 0,
          w / n + 0.012,
          high - 0.06,
          0.016,
          dim(tint, [1, 0.92, 1.05, 0.96, 1.02][(i * 2) % 5])
        )
      for (let i = 0; i <= bays; i++)
        k.box((i * w) / bays, high / 2, -0.06, 0.09, high + 0.06, 0.09, dim(tint, 0.86))
      for (const y of [0.35, high - 0.3]) k.box(w / 2, y, -0.035, w, 0.08, 0.04, dim(tint, 0.86))
    })
  )
}
