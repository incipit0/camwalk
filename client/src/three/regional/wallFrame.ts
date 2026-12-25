import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { face, type Coat, type Point } from './homeFinish'

/** Paint a wall seen from outside. X runs from A on the left to B, +Z faces out. */
export function along(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

/** Roof surface through three or more corners in order, facing up. Courses climb the slope from the first two. */
export function cover(k: Kit, ring: Point[], paint: Coat) {
  const [a, b] = ring
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const run = Math.hypot(dx, dy, dz)
  const u: Point = [dx / run, dy / run, dz / run]
  const coords = ring.map((p): Vec2 => {
    const d: Point = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]
    const s = d[0] * u[0] + d[1] * u[1] + d[2] * u[2]
    return [s, Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - s * s))]
  })
  // Seen from above the ring has to run anticlockwise.
  const turn = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length]
    return s + p[2] * q[0] - p[0] * q[2]
  }, 0)
  if (turn > 0) face(k, ring, paint, coords)
  else face(k, ring.slice().reverse(), paint, coords.reverse())
}

/** A straight strip between two points of a roof or wall, e.g. a trim, gutter or coping. */
export function strip(k: Kit, a: Point, b: Point, high: number, thick: number, tint: string, out = 0) {
  const flat = Math.hypot(b[0] - a[0], b[2] - a[2])
  k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(a[2] - b[2], b[0] - a[0]), () =>
    k.box(0, 0, out, Math.hypot(flat, b[1] - a[1]), high, thick, tint, 0, 0, Math.atan2(b[1] - a[1], flat))
  )
}
