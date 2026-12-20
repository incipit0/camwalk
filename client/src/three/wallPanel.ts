import type { Kit } from './kit'

type Point = [number, number, number]

// Flush inlays on a solid wall, from individual blue bricks to stone bands.
// Local +Z faces the street. Both triangles keep Kit's metre-scale wall UVs.
export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  const a: Point = [l, b, z],
    c: Point = [r, t, z]
  k.tri(a, [r, b, z], c, tint)
  k.tri(a, c, [l, t, z], tint)
}
