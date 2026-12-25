import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// Walls, railings and posts that a walker has to go round. Each district
// lists its own in a plan file, from the same figures that its painters use.
// Plans hold no drawing code, because the route planner loads them first.
export type Solid = ReturnType<typeof boundarySpan> & { id: string; height: number }
export type Frame = (u: number, v: number) => Vec2

/** Map positions inside `kit.at(x, 0, z, yaw)`. */
export function frameAt([x, z]: Vec2, yaw: number): Frame {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return (u, v) => [x + u * c + v * s, z - u * s + v * c]
}
/** The frame of the wall from a to b, measured from its middle. */
export const frameOf = ([a, b]: Vec2, [c, d]: Vec2): Frame =>
  frameAt([(a + c) / 2, (b + d) / 2], Math.atan2(b - d, c - a))

// Each span has a level top. Short lengths let a long wall follow the ground.
export function solidLine(id: string, points: Vec2[], depth: number, height: number, bay = 4): Solid[] {
  return points.slice(1).flatMap((b, i) => {
    const a = points[i],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / bay))
    const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    return Array.from({ length: n }, (_, j) => ({
      ...boundarySpan(at(j / n), at((j + 1) / n), depth),
      id: `${id}-${i}-${j}`,
      height,
    }))
  })
}

/** A box w metres along u and d metres along v, centred on (u, v). */
export function solidBox(
  id: string,
  at: Frame,
  u: number,
  v: number,
  w: number,
  d: number,
  height: number
): Solid {
  return { ...boundarySpan(at(u - w / 2, v), at(u + w / 2, v), d), id, height }
}

/** A post, lamp or stem, taken as a square of the given width. */
export const solidPost = (id: string, place: Vec2, size: number, height: number, yaw = 0): Solid =>
  solidBox(id, frameAt(place, yaw), 0, 0, size, size, height)

/** Any four corners in order, for a range that is not square. */
export function solidQuad(id: string, ring: [Vec2, Vec2, Vec2, Vec2], height: number): Solid {
  const [a, b, c, d] = ring
  // Match the winding of boundarySpan, which faces the top upwards.
  const turn = (c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0])
  return {
    ...boundarySpan(a, b, 0.1),
    centre: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2],
    points: turn > 0 ? ring : [d, c, b, a],
    id,
    height,
  }
}
