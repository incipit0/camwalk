import type { Vec2 } from '../geo'

// The mapped hotel canopy (w1366626353) covers the Downing Street
// drop-off. The closed lobby doors stop at the back of this projection.
const yaw = Math.atan2(16.4, 40.72)
export function hiltonPoint(u: number, d: number): Vec2 {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [306.5 + u * c + d * s, 83.16 - u * s + d * c]
}

// World-space obstruction for the overhanging glazed doors. Keep the
// remainder of the separate roof footprint open to walkers.
export const hiltonDoors = [
  hiltonPoint(-6.8, -0.08),
  hiltonPoint(-6.8, 0.61),
  hiltonPoint(6.8, 0.61),
  hiltonPoint(6.8, -0.08),
]

// The columns, planters and horizontal underside share the facade's
// axes. A single camera volume also covers the three glazed vaults.
export const hiltonPorch = {
  roofId: 'w1366626353',
  supports: [-1.5, -0.5, 0.5, 1.5],
  pitch: 5.05,
  posts: 2.877,
  pots: 0.977,
  width: 15.28,
  depth: 3.038,
  thickness: 0.381,
  centre: 2.963,
  offset: 1.504,
} as const
