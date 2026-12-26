import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// South from the junction along Baldock Way, then west towards w172167245.
export function at(s: number, w: number): Vec2 {
  return [1844.4 + 0.20228 * s - 0.97933 * w, 1976.7 + 0.97933 * s + 0.20228 * w]
}

export default {
  bounds: [1816, 1981, 1852, 2037],
  // Both runs start at the open corner. One returns to Hinton Lodge
  // east of the front door, the other meets the privet of w177322336.
  walls: [
    ['blinco', [at(7.36, 9.32), at(5.84, 29.19), at(10.81, 29.19)], 0.14, 2.74],
    ['baldock', [at(10.15, 6.53), at(59.59, 5.57)], 0.14, 2.74],
  ],
  // EA 1 m composite TL4555 P_10771, 11 December 2019. Isolated crown
  // in the rear garden. Stem position approximate and species unknown.
  // https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
  trees: [[1817.6, 2012.8, 6.4, 7.4]],
} satisfies PlacePlan
