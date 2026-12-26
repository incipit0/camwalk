import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// University of Cambridge Primary School. Young orchard trees outside the
// classroom ring and cycle stands flanking the west hall. Exact positions
// and genera are estimates. See the companion painter for sources.

// Metres from the end of the 3.6 m service access w906215675, then to the right.
const d = Math.hypot(14.9, 10.6)
export const lane = (s: number, r: number): Vec2 => [
  -1982.3 + (14.9 * s - 10.6 * r) / d,
  -1801.7 + (10.6 * s + 14.9 * r) / d,
]

// Same wall frame as the entrance canopy of w501347031.
export const yaw = Math.atan2(-5.1, 0.2)
export const door = (u: number, v: number): Vec2 => [
  -1999.3 + u * Math.cos(yaw) + v * Math.sin(yaw),
  -1777.45 - u * Math.sin(yaw) + v * Math.cos(yaw),
]
export const stands: [u: number, occupied?: boolean][] = [
  [-6.6],
  [-5.46, true],
  [5.3],
  [6.45],
  [7.6, true],
  [8.75],
]
export const rackDepth = -1.05
export default {
  bounds: [-2004, -1816, -1957, -1763],
  trees: [
    [...lane(1.15, -9.17), 4.6, 3.4, 'Prunus'],
    [...lane(6.05, -14.6), 4.4, 3.8, 'Malus'],
    [...lane(0.5, -16.3), 5.24, 4.2, 'Malus'],
    [...lane(1.5, -23.5), 4.7, 4.3, 'Malus'],
    [...lane(7.4, -23.2), 5.06, 4.2, 'Malus'],
    [...lane(2.1, -30.7), 4.9, 4.25, 'Prunus'],
    [...lane(8.1, -31.2), 5.28, 3.9, 'Malus'],
    [...lane(13.2, -30.7), 4.6, 3.75, 'Malus'],
    [...lane(14.6, -37.6), 5.6, 4.35, 'Malus'],
    [...lane(19.9, -37.9), 5.2, 4.1, 'Malus'],
    [...lane(1.9, 8.5), 5.42, 4.1, 'Prunus'],
    [...door(13.42, 1.02), 5.94, 4.65, 'Betula'],
  ],
  solids: stands.map(([x, occupied], i): NonNullable<PlacePlan['solids']>[number] => {
    const l = x - 0.085,
      r = x + (occupied ? 0.42 : 0.085),
      a = rackDepth - (occupied ? 0.93 : 0.414),
      b = 2 * rackDepth - a
    return ['stand-' + i, [door(l, a), door(l, b), door(r, b), door(r, a)], occupied ? 1.1 : 0.8]
  }),
} satisfies PlacePlan
