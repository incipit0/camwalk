import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'
import { origin, turn } from './places/plans/hughesGarden'

// Shared parts for the Hughes Hall buildings. Their mapped outlines all follow one
// grid, so plans use metres along the Wileman front (u, from its west gable) and
// behind it (v). Local +X is u and local -Z is v.

/** Work in college metres: a point (u, v) is at local x = u and z = -v. */
export const inCollege = (k: Kit, paint: () => void) => k.at(origin[0], 0, origin[1], -turn, paint)

export const tints = {
  brick: 'brick:#b8a692',
  arch: 'brick:#cdb69c',
  soot: 'brick:#857767',
  terracotta: 'brick:#bd846b',
  white: '#f0ede3',
  iron: '#26292b',
  lead: 'metal:#8f9698',
}

/** A wall from a to b, left to right as seen from outdoors. X starts at a and Z points outdoors. */
export const wall = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at(a[0], 0, -a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))

/** Upright face through points that run anticlockwise and can all be seen from the first. */
export function fan(k: Kit, points: Vec2[], z: number, tint: string) {
  for (let i = 2; i < points.length; i++)
    k.tri([...points[0], z], [...points[i - 1], z], [...points[i], z], tint)
}
export const panel = (k: Kit, x: number, X: number, y: number, Y: number, z: number, tint: string) =>
  fan(
    k,
    [
      [x, y],
      [X, y],
      [X, Y],
      [x, Y],
    ],
    z,
    tint
  )

/** Roof plane from its left eave, anticlockwise as seen from outside. Points are u, height, v. */
export const roof = (k: Kit, points: P3[], tint: string) =>
  sheet(
    k,
    points.map(([u, y, v]): P3 => [u, y, -v]),
    tint
  )
/** Level roof over a rectangle in u and v. */
export const flat = (k: Kit, u: number, U: number, v: number, V: number, y: number, tint: string) =>
  roof(
    k,
    [
      [u, y, v],
      [U, y, v],
      [U, y, V],
      [u, y, V],
    ],
    tint
  )

/** Points of a segmental arch from right to left, with its springing at y. */
export function arc(x: number, y: number, half: number, rise: number, n = 4): Vec2[] {
  const r = (half * half + rise * rise) / (2 * rise),
    side = Math.asin(Math.min(1, half / r)),
    a = rise > half ? Math.PI - side : side
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = a * (1 - (2 * i) / n)
    return [x + r * Math.sin(t), y + rise - r + r * Math.cos(t)]
  })
}

/** Strip between two lines of equal length on the same face. The second lies to the left of the first. */
export function strip(k: Kit, a: P3[], b: P3[], tint: string) {
  for (let i = 1; i < a.length; i++) {
    k.tri(a[i - 1], a[i], b[i], tint)
    k.tri(a[i - 1], b[i], b[i - 1], tint)
  }
}
const at = (points: Vec2[], z: number) => points.map(([x, y]): P3 => [x, y, z])

type Light = {
  /** Panes across and down. */
  lights?: number
  rows?: number
  rise?: number
  frame?: string
  /** Finish of the brick arch, or none on plain sides. */
  head?: string
  sill?: string
}
/** Arched white sash centred on x, with its sill at y and its crown h above. */
export function sash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  { lights = 2, rows = 2, rise = 0.24 * w, frame = tints.white, head, sill = 'stone:#cfc5b4' }: Light = {}
) {
  const t = 0.075,
    // Tall round heads need more segments than flat ones.
    n = rise > 0.45 ? 10 : 6,
    s = y + h - rise,
    out = 0.055
  const ring = (inset: number): Vec2[] => {
    const top = arc(x, s - inset * 0.4, w / 2 - inset, rise - inset * 0.6, n)
    return [[x - w / 2 + inset, y + inset], [x + w / 2 - inset, y + inset], ...top]
  }
  const outer = ring(0),
    inner = ring(t)
  fan(k, inner, 0.02, 'glass:#46525c')
  const close = (p: Vec2[]) => [...p, p[0]]
  strip(k, at(close(outer), out), at(close(inner), out), frame)
  strip(k, at(close(outer).slice(1), 0), at(close(outer).slice(1), out), frame)
  const wide = w - 2 * t,
    crown = (at: number) => s + rise - rise * ((2 * (at - x)) / w) ** 2 - t
  for (let i = 1; i < lights; i++) {
    const c = x + (i / lights - 0.5) * wide
    panel(k, c - 0.014, c + 0.014, y + t, crown(c), 0.036, frame)
  }
  for (let i = 1; i < rows; i++) {
    const c = y + (h * i) / rows,
      // The two sashes meet halfway up.
      d = i === Math.floor(rows / 2) ? 0.032 : 0.014
    panel(k, x - wide / 2, x + wide / 2, c - d, c + d, 0.038, frame)
  }
  if (head) {
    const low = arc(x, s, w / 2, rise, n),
      high = arc(x, s + 0.05, w / 2 + 0.16, rise + 0.2, n)
    strip(k, at(high, 0.008), at(low, 0.008), head)
    // Wide arches show the joints between their upright bricks.
    if (w > 1.2)
      for (let i = 1; i < 20; i++) {
        const a = (Math.PI * i) / 20,
          p: Vec2 = [Math.cos(a), Math.sin(a)],
          c: Vec2 = [x + (w / 2) * p[0], s + rise * p[1]],
          d: Vec2 = [x + (w / 2 + 0.15) * p[0], s + 0.05 + (rise + 0.17) * p[1]],
          [tx, ty] = [-p[1] * 0.007, p[0] * 0.007]
        fan(
          k,
          [
            [c[0] - tx, c[1] - ty],
            [d[0] - tx, d[1] - ty],
            [d[0] + tx, d[1] + ty],
            [c[0] + tx, c[1] + ty],
          ],
          0.012,
          '#c9b79b'
        )
      }
  }
  k.box(x, y - 0.04, 0.05, w + 0.12, 0.08, 0.13, sill)
}

/** Moulded coping along the top of a shaped gable, seen from the front and from above. */
export function coping(k: Kit, line: Vec2[], depth: number, tint: string, band = 0.13, back = false) {
  // The line runs from right to left, so its outer side is on the right.
  const inner = line.map(([x, y], i): Vec2 => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [x - ((b[1] - a[1]) / d) * band, y + ((b[0] - a[0]) / d) * band]
  })
  const z = 0.05
  strip(k, at(line, z), at(inner, z), tint)
  strip(k, at(line, -depth), at(line, z), tint)
  if (back) strip(k, at(inner, -depth), at(line, -depth), tint)
}

/** Ball on a small pedestal. */
export function finial(k: Kit, x: number, y: number, z: number, r = 0.16, tint = tints.terracotta) {
  k.cyl(x, y + r * 0.6, z, r * 0.55, r * 1.1, r * 1.2, tint, 6)
  k.cyl(x, y + r * 1.75, z, r * 0.35, r, r * 1.1, tint, 6)
  k.cyl(x, y + r * 2.6, z, 0, r * 0.35, r * 0.7, tint, 6)
}

/** Ribbed brick stack with moulded caps and a row of pots along its longer side. */
export function ribbedStack(
  k: Kit,
  u: number,
  v: number,
  [w, d]: Vec2,
  [from, top]: Vec2,
  pots: number,
  tint = 'brick:#a58d79'
) {
  const h = top - from
  k.box(u, from + h / 2, -v, w - 0.12, h, d - 0.12, tint)
  k.box(u, top - 0.5, -v, w + 0.1, 0.12, d + 0.1, tint)
  k.box(u, top - 0.08, -v, w + 0.2, 0.16, d + 0.2, tint)
  const along = w > d,
    long = Math.max(w, d),
    n = Math.max(2, Math.round(long / 0.36))
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1) - 0.5) * (long - 0.14)
    k.box(
      along ? u + s : u,
      from + (h - 0.5) / 2,
      along ? -v : -v - s,
      along ? 0.13 : w,
      h - 0.5,
      along ? d : 0.13,
      tint
    )
  }
  for (let i = 0; i < pots; i++) {
    const s = ((i + 0.5) / pots - 0.5) * (long - 0.1)
    k.cyl(along ? u + s : u, top + 0.2, along ? -v : -v - s, 0.12, 0.13, 0.42, '#a4553d', 6)
  }
}

/** Rainwater pipe with its hopper, from y down to Y. */
export function downpipe(k: Kit, x: number, y: number, Y: number, z = 0.09) {
  k.rod(x, Y, z, x, y - 0.2, z, 0.05, tints.iron, 6)
  k.box(x, y - 0.12, z + 0.02, 0.26, 0.24, 0.2, tints.iron)
}
