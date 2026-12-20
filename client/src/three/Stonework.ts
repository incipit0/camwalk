import type { Kit } from './kit'
import type { Vec2 } from '../geo'
import { streetSections, type Section } from './streetSections'
export type { Section } from './streetSections'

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
  const sections = streetSections(points)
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
