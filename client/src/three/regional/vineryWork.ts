import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { walkHeight } from '../walkHeight'
import { coat, face, flat, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import { paintWall, type Hole } from './homeFronts'
import { clip, heightAt, roofHeight, toWorld, type Frame, type HomePlan, type Plane } from './homePlan'
import { alongEdge, creases, tiles, type Slope } from './homeRoof'

// Pieces shared by the single buildings around Vinery Road. A building lies
// in a plan of its own: U runs along the front from left to right as seen
// from the street and V runs back from it, both in metres. Walls go round
// the plan against the clock, so that their +Z always faces outdoors.

export type Place = { frame: Frame; level: number; inStreet: boolean }
/** Plan of a building from the two ends of its front. */
export function placeOn(k: Kit, site: Feature, a: Vec2, b: Vec2): Place {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return {
    frame: { x: a[0], z: a[1], dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d },
    level: foundationLevel(site),
    inStreet: k.scope === 'district',
  }
}
export function inPlan(k: Kit, { frame }: Place, paint: () => void) {
  k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), paint)
}
/** Ground or paving beside the building over its floor level. */
export function groundAt({ frame, level, inStreet }: Place, u: number, v: number) {
  return inStreet ? walkHeight(...toWorld(frame, [u, v])) - level : 0
}
const footing = ({ frame, level, inStreet }: Place, p: Vec2, q: Vec2) =>
  inStreet ? wallProfile(toWorld(frame, p), toWorld(frame, q), level, -0.12).base : 0

/** One roof as the lowest of its slopes, over a convex outline with its overhang. */
export type Roof = { ring: Vec2[]; planes: Plane[]; cover: string; crest?: string }
export type Pitch = {
  u: Vec2
  v: Vec2
  /** Direction of the ridge. */
  along: 'u' | 'v'
  /** Height of the slopes over the walls, and of the ridge. */
  eaves: number
  ridge: number
  /** Slope of the hip at the low and the high end, in rise over run. A gable without. */
  hips?: [low?: number, high?: number]
  out?: number
  verge?: number | Vec2
  cover: string
  crest?: string
}
export function pitched({
  u,
  v,
  along,
  eaves,
  ridge,
  hips = [],
  out = 0.3,
  verge = 0.08,
  cover,
  crest,
}: Pitch): Roof {
  const [across, length] = along === 'u' ? [v, u] : [u, v]
  const slope = (ridge - eaves) / ((across[1] - across[0]) / 2)
  const turn = (a: number, c: number): Plane => (along === 'u' ? [0, a, c] : [a, 0, c])
  const end = (a: number, c: number): Plane => (along === 'u' ? [a, 0, c] : [0, a, c])
  const planes = [turn(slope, eaves - slope * across[0]), turn(-slope, eaves + slope * across[1])]
  if (hips[0]) planes.push(end(hips[0], eaves - hips[0] * length[0]))
  if (hips[1]) planes.push(end(-hips[1], eaves + hips[1] * length[1]))
  const edges = typeof verge === 'number' ? [verge, verge] : verge
  const wide: Vec2 = [across[0] - out, across[1] + out]
  const long: Vec2 = [length[0] - (hips[0] ? out : edges[0]), length[1] + (hips[1] ? out : edges[1])]
  const [us, vs] = along === 'u' ? [long, wide] : [wide, long]
  return { ring: box(us, vs), planes, cover, crest }
}
export const box = ([a, b]: Vec2, [c, d]: Vec2): Vec2[] => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
]

const less = (a: Plane, b: Plane, by = 0): Plane => [a[0] - b[0], a[1] - b[1], a[2] - b[2] + by]
/** The parts of a ring where at least one of the bounds is negative. */
function outside(ring: Vec2[], bounds: Plane[]): Vec2[][] {
  const result: Vec2[][] = []
  let rest = ring
  for (const [a, b, c] of bounds) {
    const out = clip(rest, [-a, -b, -c])
    if (out.length) result.push(out)
    rest = clip(rest, [a, b, c])
    if (!rest.length) return result
  }
  return result
}
/** Where roofs run into each other only the highest shows, so every valley closes. */
export function joinRoofs(roofs: Roof[]): Slope[][] {
  return roofs.map((roof, i) =>
    roof.planes.flatMap((plane, p) => {
      let part = roof.ring
      roof.planes.forEach((other, q) => {
        if (p !== q && part.length) part = clip(part, less(other, plane, q < p ? -2e-7 : 0))
      })
      let parts = part.length ? [part] : []
      roofs.forEach((over, j) => {
        if (i === j) return
        const sides = over.ring.map(([a, b], n): Plane => {
          const [c, d] = over.ring[(n + 1) % over.ring.length]
          return [b - d, c - a, a * (d - b) - b * (c - a)]
        })
        const bounds = [...over.planes.map((o) => less(o, plane, j < i ? 1e-6 : -1e-6)), ...sides]
        parts = parts.flatMap((ring) => outside(ring, bounds))
      })
      return parts.map((ring): Slope => ({ ring, plane }))
    })
  )
}
/** Tiles, ridges and hips. */
export function paintRoofs(k: Kit, { frame }: Place, roofs: Roof[], radius = 0.1) {
  joinRoofs(roofs).forEach((parts, i) => {
    const { cover, crest, planes } = roofs[i]
    // The courses only need the plan and the height where they start.
    const eaves = heightAt(planes[0], roofs[i].ring[0])
    for (const part of parts) tiles(k, { frame, eaves } as HomePlan, part, cover)
    if (crest)
      for (const { p, q } of creases(parts))
        k.rod(p[0], p[1] + 0.02, p[2], q[0], q[1] + 0.02, q[2], radius, crest, 6)
  })
}

export type WallStyle = {
  paint: (y: number) => Coat
  holes?: Hole[]
  base?: number
  /** Level top. Follows `under` without. */
  top?: number
  /** Slopes over the wall, for a gable. */
  under?: Plane[]
}
/** A wall from P to Q. The painter gets its length and its foot. */
export function wall(
  k: Kit,
  place: Place,
  p: Vec2,
  q: Vec2,
  { paint, holes = [], base, top, under }: WallStyle,
  more?: (w: number, foot: number) => void
) {
  const foot = base ?? footing(place, p, q)
  alongEdge(k, p, q, (w) => {
    const phase = (p[0] * (q[0] - p[0]) + p[1] * (q[1] - p[1])) / w
    const tops: Vec2[] = under
      ? profile(under, p, q)
      : [
          [0, top ?? 0],
          [w, top ?? 0],
        ]
    paintWall(k, { w, base: foot, tops, holes, paint, phase })
    more?.(w, foot)
  })
}
/** Height of the lowest slope along a wall, with a point at each crossing. */
export function profile(planes: Plane[], p: Vec2, q: Vec2): Vec2[] {
  const w = Math.hypot(q[0] - p[0], q[1] - p[1])
  const at = (t: number): Vec2 => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]
  const stops = [0, 1]
  planes.forEach((a, i) =>
    planes.slice(0, i).forEach((b) => {
      const s = heightAt(a, p) - heightAt(b, p),
        e = heightAt(a, q) - heightAt(b, q)
      if (s * e >= 0) return
      const t = s / (s - e)
      if (Math.abs(roofHeight(planes, at(t)) - heightAt(a, at(t))) < 1e-6) stops.push(t)
    })
  )
  return stops.sort((a, b) => a - b).map((t): Vec2 => [t * w, roofHeight(planes, at(t))])
}

export const hole = (x: number, w: number, low: number, top: number, deep = 0.09): Hole => ({
  kind: 'window',
  x,
  w,
  low,
  top,
  deep,
  lights: 1,
})
/** Upright polygon facing +Z with its brickwork in register with the wall. */
export function sheetOf(k: Kit, points: Vec2[], z: number, paint: Coat, phase = 0, back = false) {
  const ring = back ? points.slice().reverse() : points
  face(
    k,
    ring.map(([x, y]): Point => [x, y, z]),
    paint,
    ring.map(([x, y]): Vec2 => [x + phase, y])
  )
}
/** Level sheet, seen from above or from below. */
export function deck(k: Kit, [u0, u1]: Vec2, [v0, v1]: Vec2, y: number, paint: Coat, below = false) {
  const ring = box([u0, u1], [v0, v1])
  if (below) ring.reverse()
  face(
    k,
    ring.map(([u, v]): Point => [u, y, -v]),
    paint,
    ring
  )
}

/** Fascia with a gutter in front of it, from P to Q at the edge of the roof. */
export function eavesBoard(
  k: Kit,
  p: Vec2,
  q: Vec2,
  y: number,
  {
    board,
    gutter,
    high = 0.17,
    soffit = 0.3,
  }: { board: string; gutter: string; high?: number; soffit?: number }
) {
  alongEdge(k, p, q, (w) => {
    k.box(w / 2, y - high / 2, -0.02, w, high, 0.045, board)
    k.box(w / 2, y - high + 0.015, -soffit / 2, w, 0.03, soffit, board)
    k.box(w / 2, y - 0.045, 0.055, w, 0.085, 0.1, gutter)
  })
}
/** Bricks on edge round an arch. A half circle by default. */
export function archRing(
  k: Kit,
  x: number,
  spring: number,
  r: number,
  tint: string,
  { deep = 0.115, z = 0.02, thick = 0.06, sides = 13, rise = r }: Record<string, number> = {}
) {
  for (let i = 0; i < sides; i++) {
    const t = (Math.PI * (i + 0.5)) / sides
    const [a, b] = [r + deep / 2, rise + deep / 2]
    const step = (Math.PI / sides) * Math.hypot(a * Math.sin(t), b * Math.cos(t))
    const lean = Math.atan2(b * Math.cos(t), -a * Math.sin(t))
    k.box(x + a * Math.cos(t), spring + b * Math.sin(t), z, step * 1.04, deep, thick, tint, 0, 0, lean)
  }
}
/** Square brick stack with oversailing courses, from inside the roof to its pots. */
export function brickStack(
  k: Kit,
  u: number,
  v: number,
  [low, top]: Vec2,
  [w, d]: Vec2,
  paint: Coat,
  courses: [y: number, high: number, out: number][],
  pots: [du: number, dv: number, high: number, tint: string][]
) {
  k.at(u, 0, -v, 0, () => {
    const around = (y0: number, y1: number, out: number, coatOf: Coat) => {
      for (let i = 0; i < 4; i++) {
        const [long, far] = i % 2 ? [d, w] : [w, d]
        k.at(0, 0, 0, (i * Math.PI) / 2, () =>
          panel(
            k,
            -long / 2 - out,
            long / 2 + out,
            y0,
            y1,
            far / 2 + out,
            i % 2 ? shaded(coatOf, 0.94) : coatOf
          )
        )
      }
    }
    around(low, top, 0, paint)
    for (const [y, high, out] of courses) {
      around(y, y + high, out, paint)
      deck(k, [-w / 2 - out, w / 2 + out], [-d / 2 - out, d / 2 + out], y, shaded(paint, 0.55), true)
      deck(k, [-w / 2 - out, w / 2 + out], [-d / 2 - out, d / 2 + out], y + high, flat('#8d8579'))
    }
    for (const [x, z, high, tint] of pots) {
      k.cyl(x, top + high / 2 - 0.02, -z, 0.105, 0.125, high, tint, 10)
      k.cyl(x, top + high - 0.05, -z, 0.125, 0.125, 0.05, tint, 10)
    }
  })
}
/** Casement or fixed light: frame, glass and thin bars. Z is the back of the reveal. */
export function light(
  k: Kit,
  x: number,
  [low, top]: Vec2,
  w: number,
  z: number,
  {
    frame,
    glass,
    cols = 1,
    rows = 1,
    transom = 0,
    edge = 0.05,
    bar = 0.022,
  }: {
    frame: string
    glass: string
    cols?: number
    rows?: number
    /** Height of the top light. It has the same columns in a single row. */
    transom?: number
    edge?: number
    bar?: number
  }
) {
  const h = top - low,
    deep = 0.06
  sheet(k, x - w / 2 + 0.01, x + w / 2 - 0.01, low + 0.01, top - 0.01, z, glass)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - edge / 2), low + h / 2, z + deep / 2, edge, h, deep, frame)
  k.box(x, top - edge / 2, z + deep / 2, w - 2 * edge, edge, deep, frame)
  k.box(x, low + edge / 2, z + deep / 2, w - 2 * edge, edge, deep, frame)
  const [l, r, b, t] = [x - w / 2 + edge, x + w / 2 - edge, low + edge, top - edge - transom]
  if (transom) k.box(x, t, z + deep / 2, w - 2 * edge, edge * 1.3, deep, frame)
  for (let i = 1; i < cols; i++) {
    const at = l + ((r - l) * i) / cols
    k.box(at, (b + top - edge) / 2, z + 0.017, bar, top - edge - b, 0.026, frame)
  }
  for (let i = 1; i < rows; i++) k.box(x, b + ((t - b) * i) / rows, z + 0.016, r - l, bar, 0.026, frame)
}
export { alongEdge, coat, flat, panel, shaded, sheet }
