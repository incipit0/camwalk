import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'

export type Point = [number, number, number]

type Pitch = {
  eaves: number
  ridge: number
  run: number
  slate: string
  cap: string
  radius: number
  cross?: boolean
}

// Use the surveyed party walls for both slopes. Where a neighbour splits
// the edge at a rear wing, both shops need the same bearing to the ridge.
// At No 34 the first metre returns to the inset frontage of No 36A.
// At 96A/98A use the same rear vertex to avoid a 4 cm sliver of daylight.
function rearCorner(start: Vec2, end: Vec2): Vec2 {
  if (near(start, 1076.2, 273.9)) return [1069.9, 285.3] // Nos 6/8
  if (near(start, 1101.9, 290.7)) return [1096.8, 299.5] // Nos 16/18
  if (near(start, 1154.8, 324.8)) return [1149.2, 334.9] // Nos 34/36A
  if (near(start, 1447.6, 511.1)) return [1442, 519.9] // Nos 96A/98A
  return end
}

function rake(start: Vec2, end: Vec2, { run, eaves, ridge }: Pitch): [Point, Point, Point] {
  const [x, z] = start
  const [u, v] = rearCorner(start, end)
  const scale = run / Math.hypot(u - x, v - z)
  const dx = (u - x) * scale,
    dz = (v - z) * scale
  return [
    [x, eaves, z],
    [x + dx, ridge, z + dz],
    [x + 2 * dx, eaves, z + 2 * dz],
  ]
}

export function shopRoof(k: Kit, points: Vec2[], front: Vec2, pitch: Pitch) {
  const i = points.findIndex((p) => near(p, ...front))
  if (i < 0) return
  const left = points[i],
    right = points[(i + 1) % points.length]
  let [a, b, c] = rake(left, points.at(i - 1)!, pitch)
  let [d, e, f] = rake(right, points[(i + 2) % points.length], pitch)
  const { ridge, slate, radius, cap, cross } = pitch
  if (cross) {
    // No 42 turns the ridge through ninety degrees along Covent Garden.
    const peak = (p: Point, q: Point): Point => [(p[0] + q[0]) / 2, ridge, (p[2] + q[2]) / 2]
    ;[a, b, c, d, e, f] = [a, peak(a, d), d, c, peak(c, f), f]
  }
  k.tri(a, d, b, slate)
  k.tri(b, d, e, slate)
  k.tri(b, e, c, slate)
  k.tri(c, e, f, slate)
  k.rod(...b, ...e, radius, cap)
  return { a, b, c, d, e, f, left, right }
}

// Nos 2–28 share a roof line, though the rear wings run to different
// depths. Use the depth of Nos 2–4 to estimate the main range.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=83
export const eaves = 6.4

export function paradeRoof(
  front: Vec2,
  wall: string,
  slate: string,
  stack?: (k: Kit, ridge: Point, yaw: number, wall: string) => void
): NonNullable<BuildingDetail['extra']> {
  const pitch = { eaves, ridge: 8.83, run: 4.1, slate, radius: 0.09, cap: '#695e59' }
  return (k, { points }) => {
    const roof = shopRoof(k, points, front, pitch)
    if (!roof) return
    const { a, b, c, d, e, f, left, right } = roof
    stack?.(k, b, yawOf(left, right), wall)
    if (near(right, 1056.7, 261.4)) k.tri(d, f, e, wall)
    if (near(left, 1132.8, 310.9)) k.tri(a, b, c, wall)
  }
}
