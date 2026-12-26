import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Set out the courts from the south-west corner of the long classroom
// range w462210975. U runs towards Gilbert Road along its edge 2 and V
// points outwards across the new court. No changes to the mapped ways.
const length = Math.hypot(91.8, 101.3)
export const point = (u: number, v: number): Vec2 => [
  178 + (91.8 * u + 101.3 * v) / length,
  -1493.8 + (91.8 * v - 101.3 * u) / length,
]

export const boundary: Vec2[][] = [
  [point(36.5, -42.4), point(60, -42)],
  [point(82, -42), point(95.8, -41.7)],
  [point(101, -72), point(101, -47)],
]
// Keep the full gap at the end of the street and both footways.
export const rails: Vec2[][] = [
  [point(60, -42), point(65.1, -42)],
  [point(76.9, -42), point(82, -42)],
]
export const court: Vec2[][] = [
  [point(42, -17), point(42, -14), point(56, -14)],
  [point(66, -14), point(78, -14), point(78, -17)],
]
export const planters: Vec2[][] = [
  [point(28.6, 23.6), point(32.6, 23.6)],
  [point(41.6, 7.6), point(45.6, 7.6)],
]

export default {
  bounds: [146, -1660, 286, -1485],
  homes: [
    'w462210975',
    'w1211055328',
    'w1211055332',
    'w1210943695',
    'w462210976',
    'w1210944358',
    'w1210944360',
    'w1210944359',
    'w1211055330',
    'w1210943698',
    'w148825589',
  ],
  walls: [
    ...boundary.map((line, i): [string, Vec2[], number, number] => ['boundary' + i, line, 0.84, 1.8]),
    ...court.map((line, i): [string, Vec2[], number, number] => ['court' + i, line, 0.6, 0.92]),
    ...rails.map((line, i): [string, Vec2[], number, number] => ['rail' + i, line, 0.15, 1.65]),
    ...planters.map((line, i): [string, Vec2[], number, number] => ['planter' + i, line, 0.83, 0.82]),
  ],
  trees: [
    [...point(45, -18), 7.2, 4.3],
    [...point(49, -32), 9.2, 6.5],
    [...point(72, -19), 8.7, 5.5],
    [...point(78, -30), 7.3, 4.6],
    [...point(94, -57), 9.3, 5.6],
    [...point(93, -68), 7.9, 4.5],
    [...point(42, -57), 8.7, 5.6],
    [...point(44, -73), 6.8, 4.7],
    [...point(30.6, 23.6), 5.9, 3.7],
    [...point(43.6, 7.6), 5.1, 3.5],
  ],
} satisfies PlacePlan
