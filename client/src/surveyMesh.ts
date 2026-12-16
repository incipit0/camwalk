import type { Kit } from './three/kit'
import type { Vec2 } from './geo'
type Point = [number, number, number]

// Orthographic bake only. Split the OSM footprint triangles at whole-metre
// survey lines. Clipping the original triangles preserves holes and party
// walls. Adjacent fragments sample the same roof without visible cracks.
export type RoofSampler = (
  k: Kit,
  finish: string,
  flat: Point[],
  triangles: number[][],
  lift: (x: number, z: number) => Point
) => void

export const surveyMesh: RoofSampler = (k, finish, flat, triangles, lift) => {
  // Skip the bright lead flashing at the top of the source texture.
  // Alternate only on whole survey rows so each edge shares texture coordinates.
  const turn =
    flat.reduce((sum, [x, , z], i) => {
      const [a, , b] = flat[(i + 1) % flat.length]
      return sum + (x - a) ** 2 - (z - b) ** 2
    }, 0) < 0
  function uv([x, , z]: Point): Vec2 {
    const row = turn ? x : z
    const v = Math.abs(row - Math.round(row / 6) * 6)
    return [turn ? z : x, 0.17 + 0.834 * v]
  }
  const cache = new Map<number, Point>()
  function point(x: number, z: number) {
    if (!Number.isInteger(x) || !Number.isInteger(z)) return lift(x, z)
    const key = 2048 * x + z
    let p = cache.get(key)
    if (!p) {
      p = lift(x, z)
      cache.set(key, p)
    }
    return p
  }
  function split(poly: Point[], axis: 0 | 2) {
    let lo = Infinity,
      hi = -Infinity
    for (const p of poly) {
      lo = Math.min(lo, p[axis])
      hi = Math.max(hi, p[axis])
    }
    const a = Math.floor(lo + 1e-6),
      b = Math.ceil(hi - 1e-6)
    if (b - a <= 1) {
      if (axis === 0) return split(poly, 2)
      for (let j = 2; j < poly.length; j++) {
        const u = poly[0],
          v = poly[j - 1],
          w = poly[j]
        if (Math.abs((v[0] - u[0]) * (w[2] - u[2]) - (v[2] - u[2]) * (w[0] - u[0])) < 1e-7) continue
        k.tri(u, v, w, finish, [u, v, w].map(uv))
      }
      return
    }
    const cut = Math.floor((a + b) / 2)
    const left: Point[] = [],
      right: Point[] = []
    let prev = poly[poly.length - 1]
    for (const p of poly) {
      if ((prev[axis] - cut) * (p[axis] - cut) < 0) {
        const t = (cut - prev[axis]) / (p[axis] - prev[axis])
        const q =
          axis === 0 ? point(cut, prev[2] + (p[2] - prev[2]) * t) : point(prev[0] + (p[0] - prev[0]) * t, cut)
        left.push(q)
        right.push(q)
      }
      if (p[axis] <= cut) left.push(p)
      if (p[axis] >= cut) right.push(p)
      prev = p
    }
    if (left.length >= 3) split(left, axis)
    if (right.length >= 3) split(right, axis)
  }
  for (const [i, j, l] of triangles) split([flat[i], flat[l], flat[j]], 0)
}
