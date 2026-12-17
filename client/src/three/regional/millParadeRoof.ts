import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'

// Nos 2–28 share a roof line, though the rear wings run to different
// depths. Use the depth of Nos 2–4 to estimate the main range. The party
// walls behind Nos 6/8 and 16/18 split at different points in the survey.
// Use one bearing on both sides of each split to keep the ridge continuous.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=83
export type Point = [number, number, number]
export const eaves = 6.4
function rake(start: Vec2, end: Vec2): [Point, Point, Point] {
  const [x, z] = start
  const [u, v] = near(start, 1076.2, 273.9)
    ? [1069.9, 285.3]
    : near(start, 1101.9, 290.7)
      ? [1096.8, 299.5]
      : end
  const scale = 4.1 / Math.hypot(u - x, v - z)
  const dx = (u - x) * scale,
    dz = (v - z) * scale
  return [
    [x, eaves, z],
    [x + dx, 8.83, z + dz],
    [x + 2 * dx, eaves, z + 2 * dz],
  ]
}

export function paradeRoof(
  front: Vec2,
  wall: string,
  slate: string,
  stack?: (k: Kit, ridge: Point, yaw: number, wall: string) => void
): NonNullable<BuildingDetail['extra']> {
  return (k, { points }) => {
    const i = points.findIndex((p) => near(p, ...front))
    if (i < 0) return
    const next = points[(i + 1) % points.length]
    const [a, b, c] = rake(points[i], points.at(i - 1)!)
    const [d, e, f] = rake(next, points[(i + 2) % points.length])
    k.tri(a, d, b, slate)
    k.tri(b, d, e, slate)
    k.tri(b, e, c, slate)
    k.tri(c, e, f, slate)
    k.rod(...b, ...e, 0.09, '#695e59')
    stack?.(k, b, yawOf(points[i], next), wall)
    if (near(next, 1056.7, 261.4)) k.tri(d, f, e, wall)
    if (near(points[i], 1132.8, 310.9)) k.tri(a, b, c, wall)
  }
}
