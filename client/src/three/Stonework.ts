import type { Kit } from './kit'
import type { Vec2 } from '../geo'
import { length } from './streetPlan'

type Point = [number, number, number]
export type Section = { along: number; centre: Vec2; point: (offset: number, y: number) => Point }
export type Strip = (
  near: number,
  far: number,
  y: number,
  finish: string,
  outerY?: number,
  nextNear?: number,
  nextFar?: number,
  scale?: number
) => void

// Drape contiguous courses along a measured polyline. A boundary is shared by
// both adjoining faces, even at a change in kerb height or street width.
// Positive offset is west on a street traced southwards (local +Z).
export function coursing(
  k: Kit,
  points: Vec2[],
  draw: (a: Section, b: Section, strip: Strip, i: number) => void
) {
  const normals = points.slice(1).map(([x, z], i) => {
    const [x0, z0] = points[i],
      d = Math.hypot(x - x0, z - z0)
    return [(z0 - z) / d, (x - x0) / d]
  })
  let along = 0
  const sections = points.map((centre, i): Section => {
    const u = normals[i - 1] ?? normals[0],
      v = normals[i] ?? normals[i - 1]
    const q = Math.max(0.84, 1 + u[0] * v[0] + u[1] * v[1])
    if (i) along += length(centre, points[i - 1])
    return {
      along,
      centre,
      point: (x, y) => [centre[0] + (x * (u[0] + v[0])) / q, y, centre[1] + (x * (u[1] + v[1])) / q],
    }
  })
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i],
      b = sections[i + 1]
    draw(
      a,
      b,
      (l, r, y, finish, h = y, L = l, R = r, scale = 1) => {
        const p = a.point(l, y),
          q = a.point(r, l === r ? y : h),
          s = b.point(R, L === R ? y : h),
          t = b.point(L, y)
        const u: Vec2 = [l * scale, a.along * scale],
          v: Vec2 = [r * scale, a.along * scale],
          w: Vec2 = [R * scale, b.along * scale],
          x: Vec2 = [L * scale, b.along * scale]
        // Tapered bays can start or finish at zero width.
        if (l !== r) k.tri(p, q, s, finish, [u, v, w])
        if (L !== R) k.tri(p, s, t, finish, [u, w, x])
      },
      i
    )
  }
}

// Small cast covers sit flush in the surface. Reuse the instanced ironwork.
export function surfaceCover(k: Kit, x: number, z: number, y: number, yaw: number, w = 0.54, d = 0.42) {
  k.at(x, y, z, yaw, () => {
    k.box(0, 0.002, 0, w + 0.052, 0.008, d + 0.052, '#3e3934')
    k.box(0, 0.007, 0, w, 0.008, d, 'metal:#6d6051')
    for (const s of [-1, 1]) {
      k.box(w * s * 0.42, 0.012, 0, 0.034, 0.004, d * 0.198, '#292925')
      for (let i = -4; i <= 4; i++)
        k.box(i * w * 0.078, 0.012, d * 0.217 * s, 0.013, 0.005, d * 0.38, 'metal:#443f36', 0, s * 0.36)
    }
  })
}
