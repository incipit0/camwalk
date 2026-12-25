import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Low brick wall at the back of the pavement in front of Cooper House. */
export const front: Vec2[] = [
  [-431.8, -1451],
  [-433, -1425],
]
/** Clipped hedge behind it. */
export const green: Vec2[] = [
  [-431.2, -1450.6],
  [-432.4, -1425.4],
]

// Histon Road between the older terraces: forecourts of the flats and the former restaurant,
// and three evergreen or flowering trees in the front gardens opposite. Heights of the
// trees from the survey of 11 December 2019 except the cherry.
export default {
  bounds: [-453, -1452, -407, -1381],
  trees: [
    [-450.7, -1363.5, 4.6, 2.8, 'Ilex'],
    [-446.3, -1454.6, 6.2, 3.8, 'Taxus'],
    [-448.2, -1412.5, 4.6, 2.8, 'Prunus'],
    [-430.6, -1420.4, 6.5, 3.4],
    [-430.5, -1377.6, 8.6, 6.6],
    [-423.5, -1376.8, 9, 7],
  ],
  walls: [
    ['front', front, 0.24, 1.05],
    ['green', green, 0.6, 1.4],
  ],
} satisfies PlacePlan
