import type { Feature, Vec2 } from '../geo'
import { roadWidth, yawOf } from './streetPlan'

// Pure coordinates shared by the physical deck, the meshes and fixtures.
// Keep this independent of CitySurface, which assembles fixture collisions.
export const woodenRise = 1.27
export function bridgeSection(f: Feature) {
  const a = f.points[0],
    b = f.points[f.points.length - 1]
  const silver = f.tags.name === 'Silver Street'
  const w = silver ? 4.73 : roadWidth(f) / 2,
    h = silver
      ? 0.86
      : f.tags.name === 'Mathematical Bridge'
        ? woodenRise
        : f.tags.name === 'Garret Hostel Lane Bridge'
          ? 1.42
          : 1.53
  const angle = yawOf(a, b)
  const point = (t: number, v: number): Vec2 => [
    a[0] + (b[0] - a[0]) * t + Math.sin(angle) * (v - (silver ? 0.54 : 0)),
    a[1] + (b[1] - a[1]) * t + Math.cos(angle) * (v - (silver ? 0.54 : 0)),
  ]
  return { point, w, height: (t: number) => 0.036 + 4 * h * t * (1 - t), angle }
}
