import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Local to the recessed office wall of w172265143 in w23911369.
// Positive z is out towards the gate. The railings are with the school.
export const at = (u: number, z: number): Vec2 => [
  1822.8 + 0.98551 * u + 0.16963 * z,
  1963.8 - 0.16963 * u + 0.98551 * z,
]
type Solid = NonNullable<PlacePlan['solids']>[number]
export const stands = [1.97, 2.97, 3.97, 4.97, 5.97, 6.97]
export default {
  bounds: [1821, 1958, 1890, 1975],
  // Behind the rails, cut back at both gates and at the paved cycle stands.
  walls: [
    ['west', [at(-2.96, 10.05), at(0.24, 10.05)], 0.78, 1.04],
    ['front', [at(14.51, 10.05), at(60.31, 10.05)], 0.91, 1.18],
    ['end', [at(63.97, 10.05), at(65.7, 10.05), at(65.7, 6.61)], 0.82, 1.08],
  ],
  // EA 1 m composite, TL4555 P_10771, 11 December 2019. Crown centres
  // near (1846.8,1970.2) and (1880.2,1964.1). Estimate stems just inside
  // the hedge and allow for the gable to the east of the larger crown.
  // The weaker return above the main gate does not locate a stem.
  // https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
  trees: [
    [...at(21.95, 8.79), 7.5, 7.2],
    [...at(56.4, 8.72), 6.1, 5.6],
  ],
  solids: stands.map(
    (x, i): Solid => [
      'rack-' + i,
      [at(x - 0.043, 8.21), at(x + 0.043, 8.21), at(x + 0.043, 9.04), at(x - 0.043, 9.04)],
      0.81,
    ]
  ),
} satisfies PlacePlan
