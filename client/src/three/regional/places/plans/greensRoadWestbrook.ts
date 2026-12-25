import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Four = [Vec2, Vec2, Vec2, Vec2]
const frame = ([x, z]: Vec2, [X, Z]: Vec2) => {
  const d = Math.hypot(X - x, Z - z),
    [u, v] = [(X - x) / d, (Z - z) / d]
  return (s: number, r: number): Vec2 => [x + u * s - v * r, z + v * s + u * r]
}
/** Raised six-sided beds in the court, by their middle. */
export const planters: Vec2[] = [
  [460.3, -1367.4],
  [470.9, -1371.4],
]
export const planterSize = 1.7
/** Row of bays at the north car park: metres along it from the west, then into the bays. */
export const lot = frame([456, -1430.5], [473.4, -1438.6])
export const lotYaw = -Math.atan2(-8.1, 17.4)
export const cars: [s: number, r: number, paint: number][] = [
  [1.3, -2.4, 3],
  [6.4, -2.4, 0],
  [14, -2.4, 5],
]
const around = ([x, z]: Vec2, half: number): Four => [
  [x - half, z],
  [x, z - half],
  [x + half, z],
  [x, z + half],
]
export const benches: [Vec2, yaw: number][] = [
  [[456.9, -1352.9], 2.36],
  [[474.2, -1364.2], 0.2],
]

export default {
  bounds: [439, -1445, 499, -1324],
  trees: [
    // Mature trees along the north edge and round the outside of the ranges
    [450.6, -1436.4, 11, 7, 'Acer'],
    [459.4, -1441.6, 12, 7.5, 'Tilia'],
    [488.2, -1441.4, 10, 6, 'Acer'],
    [495.4, -1429, 11, 6.5, 'Tilia'],
    [497, -1416.4, 9, 5.5, 'Betula'],
    // Young trees in the court
    [449.8, -1361.5, 6, 3.6, 'Betula'],
    [457, -1384.4, 6, 3.4, 'Betula'],
  ],
  solids: [
    ...planters.map((p, i): [string, Four, number] => ['planter-' + i, around(p, planterSize), 0.7]),
    ...cars.map(([s, r], i): [string, Four, number] => [
      'car-' + i,
      [lot(s - 0.95, r - 2.2), lot(s + 0.95, r - 2.2), lot(s + 0.95, r + 2.2), lot(s - 0.95, r + 2.2)],
      1.45,
    ]),
  ],
} satisfies PlacePlan
