import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Local grid for Darwin Green Allotment, w1414044784. Positive u follows
// Jenyns Drive towards Falmouth Avenue. Positive v is towards Cornford Drive.
export const plot = (u: number, v: number): Vec2 => [
  -1135.6 + 0.646 * u + 0.763 * v,
  -1973.6 - 0.763 * u + 0.646 * v,
]
export const plotYaw = Math.atan2(0.763, 0.646)
export const patch = (l: number, r: number, n: number, s: number): [Vec2, Vec2, Vec2, Vec2] => [
  plot(l, n),
  plot(r, n),
  plot(r, s),
  plot(l, s),
]

// Leave the approach from Beagle Road open beside the parking bays. The
// original ribbon of w1564493981 continues right up to the shared court.
export const boundary = [
  plot(27.9, -141.8),
  plot(27.9, -85.25),
  plot(61.8, -85.5),
  plot(91.2, -85.2),
  plot(91.2, -142.5),
  plot(42.3, -145.8),
]
export const benches: Vec2[] = [
  [62.5, -121.75],
  [70.3, -108.95],
]
export const tables: Vec2[] = [
  [65.6, -111.15],
  [70.3, -111.15],
]
export const orchard: NonNullable<PlacePlan['trees']> = [
  [...plot(78.1, -118.3), 4.2, 3.2, 'Malus'],
  [...plot(75.8, -113.5), 3.5, 2.7, 'Malus'],
  [...plot(79.2, -110.2), 4.1, 3.1, 'Prunus'],
]
export default {
  bounds: [-1230, -2137, -1140, -2048],
  trees: orchard,
  walls: [['edge', boundary, 0.63, 1.22]],
  solids: [
    ...benches.map(([u, v], i): NonNullable<PlacePlan['solids']>[number] => [
      'bench-' + i,
      patch(u - 0.8, u + 0.8, v - 0.29, v + 0.29),
      0.9,
    ]),
    ...tables.map(([u, v], i): NonNullable<PlacePlan['solids']>[number] => [
      'table-' + i,
      patch(u - 0.91, u + 0.91, v - 0.42, v + 0.42),
      0.79,
    ]),
  ],
} satisfies PlacePlan
