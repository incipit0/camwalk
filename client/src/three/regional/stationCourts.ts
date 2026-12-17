import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// The mapped ring follows the outer colonnade. Intersect the parallel
// offsets of the walls to close the inner glazing line at each corner.
// Only the rendering shell moves. The public walk stays outside the piers.
export function recessed({ points }: Feature, depth: number) {
  const normal = points.map((a, i) => {
    const b = points[(i + 1) % points.length]
    const d = length(a, b)
    return [(b[1] - a[1]) / d, (a[0] - b[0]) / d]
  })
  return points.map(([x, z], i): Vec2 => {
    const [u, v] = normal[i],
      [a, b] = normal.at(i - 1)!
    const scale = depth / (1 + a * u + b * v)
    return [x + (a + u) * scale, z + (b + v) * scale]
  })
}

export const bronze = 'metal:#483e37',
  rail = 'metal:#333535',
  pane = 'glass:#788d97'
export const limestone = 'portland:#f3dfbe'

// Bridge the recess at the threshold, soffit and top-floor terrace. Work
// from the survey, so the inner and outer corners close even on the silo.
export function arcade(
  k: Kit,
  f: Feature,
  depth: number,
  soffit: number,
  terrace: number,
  paint: (a: Vec2, w: number, innerLeft: number, innerRight: number) => void
) {
  const inner = recessed(f, depth)
  f.points.forEach((a, i) => {
    const j = (i + 1) % f.points.length,
      b = f.points[j]
    for (const y of [0.013, soffit, terrace]) {
      const p = ([x, z]: Vec2): [number, number, number] => [x, y, z]
      const tint = y === soffit ? limestone : 'flags:#d9c8b1'
      k.tri(p(a), p(b), p(inner[i]), tint)
      k.tri(p(b), p(inner[j]), p(inner[i]), tint)
    }
    // At acute corners the inset glazing ends well before the outer piers.
    const w = length(a, b),
      yaw = yawOf(a, b)
    const along = ([x, z]: Vec2) => (x - a[0]) * Math.cos(yaw) - (z - a[1]) * Math.sin(yaw) - w / 2
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => paint(a, w, along(inner[i]), along(inner[j])))
  })
}

export function doors(k: Kit, x: number, z: number) {
  k.box(x, 1.31, z, 1.99, 2.62, 0.121, bronze)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.474, 1.365, z + 0.077, 0.849, 2.278, 0.05, 'glass:#554c41')
    k.box(x + s * 0.148, 1.12, z + 0.149, 0.047, 0.905, 0.084, 'metal:#d2b485')
    k.box(x + s * 0.476, 0.945, z + 0.105, 0.863, 0.071, 0.044, bronze)
  }
}
