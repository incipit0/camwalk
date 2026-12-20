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

// Thin castings follow the same terrain triangles as the pavement. A rigid
// horizontal box can leave one end above the stones on a sloping section.
export function plate(k: Kit, x: number, y: number, z: number, w: number, d: number, material: string) {
  type P = [number, number, number]
  const a: P = [x - w / 2, y, z - d / 2],
    b: P = [x - w / 2, y, z + d / 2]
  const c: P = [x + w / 2, y, z + d / 2],
    e: P = [x + w / 2, y, z - d / 2]
  // Scale the holes in the iron using the shared filtered metal finish.
  const u = w * 1.7,
    v = d * 1.7
  k.tri(a, b, c, material, [
    [0, 0],
    [0, v],
    [u, v],
  ])
  k.tri(a, c, e, material, [
    [0, 0],
    [u, v],
    [u, 0],
  ])
}

// Carry each part of the casting over the same facets as the paving.
export function surfaceCover(k: Kit, x: number, z: number, y: number, yaw: number, w = 0.54, d = 0.42) {
  k.at(x, y, z, yaw, () => {
    plate(k, 0, 0.006, 0, w + 0.052, d + 0.052, '#3e3934')
    plate(k, 0, 0.011, 0, w, d, 'metal:#6d6051')
    for (const s of [-1, 1]) {
      plate(k, w * s * 0.42, 0.014, 0, 0.034, d * 0.198, '#292925')
      for (let i = -4; i <= 4; i++)
        k.at(i * w * 0.078, 0, d * 0.217 * s, s * 0.36, () =>
          plate(k, 0, 0.0145, 0, 0.013, d * 0.38, 'metal:#443f36')
        )
    }
  })
}
