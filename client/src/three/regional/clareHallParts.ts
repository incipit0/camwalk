import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat } from './homeFinish'
import { cover } from './wallFrame'
import { glass, pierced, quad, type Hole } from './wychfieldParts'

// Parts shared by Clare Hall, its West Court and the Needham Research Institute.
// Plan parts use the frame of surveyFrame: u metres along the named edge and d
// metres behind it. Wall parts use the frame of a wall, with +Z outdoors.

export const white = 'paintedStock:#efece4',
  slate = 'slate:#5b5f66',
  grey = '#8b9296',
  pale = 'zinc:#b9bcbb',
  dark = 'zinc:#596067'

export type Spot = [u: number, d: number, y: number]
/** Roof plane that faces up. The first two corners are its eaves. */
export const plane = (k: Kit, spots: Spot[], finish: string) =>
  cover(
    k,
    spots.map(([u, d, y]) => [u, y, -d]),
    coat(finish)
  )

/** Upright convex face of a wall, listed anticlockwise. */
export function upright(k: Kit, ring: Vec2[], finish: string, z = 0) {
  // A slope that starts level with the wall repeats a corner.
  const [o, ...rest] = ring.filter((p, i) => {
    const q = ring[(i || ring.length) - 1]
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3
  })
  for (let i = 1; i < rest.length; i++) k.tri([...o, z], [...rest[i - 1], z], [...rest[i], z], finish)
}

/** Wall with openings, and above it the gable or slope that its top follows. */
export function openWall(
  k: Kit,
  w: number,
  base: number,
  top: number,
  holes: Hole[],
  finish: string,
  crown: Vec2[] = [],
  deep = 0.14
) {
  pierced(k, [-w / 2, w / 2], [base, top], holes, finish, deep)
  if (crown.length) upright(k, [[-w / 2, top], [w / 2, top], ...crown], finish)
}

type Glazing = { frame?: string; lights?: number; bars?: number[]; sill?: string; deep?: number; tint?: string }
/** Glass, frame and sill in openings of one kind. */
export function fill(
  k: Kit,
  holes: Hole[],
  { frame = grey, lights = 2, bars = [], sill = '', deep = 0.1, tint = 'glass:#4a565d' }: Glazing = {}
) {
  for (const h of holes) {
    glass(k, h, -deep, { tint, frame, lights, bars })
    if (sill) k.box((h.l + h.r) / 2, h.y - 0.03, 0.03, h.r - h.l + 0.1, 0.06, 0.12, sill)
  }
}

/** Upright seams of sheet metal between two heights. */
export function seams(
  k: Kit,
  l: number,
  r: number,
  y: number,
  Y: number,
  z: number,
  paint: string,
  step = 0.6
) {
  const n = Math.max(1, Math.round((r - l) / step))
  for (let i = 0; i <= n; i++) k.box(l + ((r - l) * i) / n, (y + Y) / 2, z + 0.012, 0.03, Y - y, 0.03, paint)
}

/** Slab with its middle in plan, from y to Y. */
export const slab = (
  k: Kit,
  u: number,
  d: number,
  y: number,
  Y: number,
  w: number,
  deep: number,
  paint: string
) => k.box(u, (y + Y) / 2, -d, w, Y - y, deep, paint)

/** Steel rail before a balcony: a handrail over thin wires. */
export function wires(
  k: Kit,
  l: number,
  r: number,
  y: number,
  z: number,
  high = 1.05,
  paint = 'metal:#a9adae'
) {
  k.box((l + r) / 2, y + high, z, r - l, 0.045, 0.045, paint)
  for (const t of [0.2, 0.42, 0.64, 0.84]) k.box((l + r) / 2, y + high * t, z, r - l, 0.014, 0.014, paint)
}

/** Tapered metal ventilator with a flat cap. */
export function cowl(k: Kit, u: number, d: number, y: number, high: number, w: number, paint: string) {
  const b = w / 2,
    t = b * 0.76
  for (let i = 0; i < 4; i++)
    k.at(u, 0, -d, (i * Math.PI) / 2, () => {
      k.tri([-b, y, b], [b, y, b], [t, y + high, t], paint)
      k.tri([-b, y, b], [t, y + high, t], [-t, y + high, t], paint)
    })
  k.box(u, y + high + 0.1, -d, w * 0.62, 0.2, w * 0.62, 'metal:#3b4146')
  k.box(u, y + high + 0.23, -d, w * 1.06, 0.07, w * 1.06, paint)
}

/**
 * Round shape about an upright axis, from its foot to its top. Cylinders of
 * several tapers would each cost a draw call.
 */
export function turned(k: Kit, x: number, z: number, rings: [r: number, y: number][], paint: string, n = 10) {
  const spot = ([r, y]: [number, number], i: number): [number, number, number] => {
    const a = (i / n) * 2 * Math.PI
    return [x + r * Math.sin(a), y, z + r * Math.cos(a)]
  }
  rings.slice(1).forEach((high, j) => {
    const low = rings[j]
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [spot(low, i), spot(low, i + 1), spot(high, i + 1), spot(high, i)]
      if (low[0]) k.tri(a, b, c, paint)
      if (high[0]) k.tri(a, c, d, paint)
    }
  })
}

export { glass, pierced, quad }

/** Pitched roof over a rectangle of the plan, with its ridge along u or d. */
export function ridged(
  k: Kit,
  [l, r]: Vec2,
  [f, b]: Vec2,
  eaves: number,
  ridge: number,
  along: 'u' | 'd',
  finish: string,
  {
    over = 0.35,
    verge = [0.15, 0.15],
    trim = '#eceae2',
  }: { over?: number; verge?: number[]; trim?: string } = {}
) {
  // Work along the ridge (s) and across it (t).
  const [from, to, low, high] = along === 'u' ? [l, r, f, b] : [f, b, l, r]
  const at = (s: number, t: number, y: number): Spot => (along === 'u' ? [s, t, y] : [t, s, y])
  const mid = (low + high) / 2,
    fall = (ridge - eaves) / (mid - low),
    drop = eaves - fall * over,
    a = from - verge[0],
    c = to + verge[1]
  for (const [edge, wall] of [
    [low - over, low],
    [high + over, high],
  ]) {
    plane(k, [at(a, edge, drop), at(c, edge, drop), at(c, mid, ridge), at(a, mid, ridge)], finish)
    const [p, q, m, n] = [
      at(a, edge, drop - 0.03),
      at(c, edge, drop - 0.03),
      at(c, wall, drop - 0.03),
      at(a, wall, drop - 0.03),
    ].map(([u, d, y]): [number, number, number] => [u, y, -d])
    // Seen from below, so the soffit runs the other way round.
    const turn = (q[0] - p[0]) * (m[2] - p[2]) - (q[2] - p[2]) * (m[0] - p[0]) > 0
    const ring = turn ? [p, q, m, n] : [p, n, m, q]
    k.tri(ring[0], ring[1], ring[2], trim)
    k.tri(ring[0], ring[2], ring[3], trim)
    const [u, d] = at((a + c) / 2, edge, 0)
    const size: Vec2 = along === 'u' ? [c - a, 0.05] : [0.05, c - a]
    slab(k, u, d, drop - 0.12, drop + 0.03, size[0], size[1], trim)
  }
  const [u, d] = at((a + c) / 2, mid, 0)
  slab(
    k,
    u,
    d,
    ridge - 0.03,
    ridge + 0.05,
    along === 'u' ? c - a : 0.2,
    along === 'u' ? 0.2 : c - a,
    coat(finish).tint
  )
}
