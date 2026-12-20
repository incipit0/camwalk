import { southPier, southPoint, southTreads } from '@camwalk/shared'
import type { Vec2 } from '../geo'

// The ironwork rises from a stone plinth, with a wider coping.
export const grantaPlinth = {
  id: 'w169783539',
  spacing: 1.11,
  width: 0.355,
  base: -0.115,
  top: 0.522,
}

const { x, z, yaw, length, edge, back, height } = southPier
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export function southOpening(X: number, Z: number) {
  const u = (X - x) * c - (Z - z) * s
  return u >= 0 && u <= length && Math.abs((X - x) * s + (Z - z) * c) < 0.05
}

type Quad = (a: Vec2, b: Vec2, c: Vec2, d: Vec2, low: number, high: number) => void

// The Boatyard has a continuous tarmac approach. Fill the shallow dip
// where the surveyed bank meets the fixed-height timber. The outer
// three edges of the plane disappear into the ground. Return its ends
// to the low bank beyond the two ends of the timber.
const start = -2.8,
  end = 31.8,
  inland = -4,
  grade = 0.084,
  toe = 0.12
export function southApron(quad: Quad) {
  const land = height + (back - inland) * grade
  // Long, narrow triangles can catch a running capsule at their shared diagonal.
  const count = 8
  for (let i = 0; i < count; i++) {
    const a = start + ((end - start) * i) / count
    const b = start + ((end - start) * (i + 1)) / count
    quad(southPoint(a, back), southPoint(b, back), southPoint(b, inland), southPoint(a, inland), height, land)
  }
  for (const [a, b] of [
    [start, 0],
    [length, end],
  ])
    quad(southPoint(a, 0), southPoint(b, 0), southPoint(b, back), southPoint(a, back), toe, height)
}

export function southApronHeight(X: number, Z: number, ground: number) {
  if (X < -107 || X > -91 || Z < 289 || Z > 325) return ground
  const u = (X - x) * c - (Z - z) * s
  const v = (X - x) * s + (Z - z) * c
  if (u < start || u > end || v < inland || v > 0) return ground
  const level = v <= back ? height + (back - v) * grade : toe + (height - toe) * (v / back)
  return Math.max(ground, level)
}

export function southLanding(quad: Quad, wall: (a: Vec2, b: Vec2, high: number) => void) {
  const a = southPoint(0, back),
    b = southPoint(0, edge)
  const c = southPoint(length, edge),
    d = southPoint(length, back)
  southApron(quad)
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
