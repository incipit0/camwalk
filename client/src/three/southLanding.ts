import { southPier, southPoint, southTreads } from '@camwalk/shared'
import type { Vec2 } from '../geo'

const { x, z, yaw, length, edge, back, height } = southPier
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export function southOpening(X: number, Z: number) {
  const u = (X - x) * c - (Z - z) * s
  return u >= 0 && u <= length && Math.abs((X - x) * s + (Z - z) * c) < 0.05
}

export function southLanding(
  quad: (a: Vec2, b: Vec2, c: Vec2, d: Vec2, low: number, high: number) => void,
  wall: (a: Vec2, b: Vec2, high: number) => void
) {
  const a = southPoint(0, back),
    b = southPoint(0, edge)
  const c = southPoint(length, edge),
    d = southPoint(length, back)
  quad(a, b, c, d, height, height)
  wall(a, b, 1.6)
  wall(c, d, 1.6)
  let last = b
  for (const { left, tip, corner, right, depth } of southTreads) {
    const base = southPoint(left, edge),
      near = southPoint(tip, edge + depth)
    const far = southPoint(corner, edge + depth),
      end = southPoint(right, edge)
    quad(base, near, far, end, height, height)
    for (const point of [base, near, far, end]) {
      wall(last, point, 1.6)
      last = point
    }
  }
  wall(last, c, 1.6)
}
