import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Board fence beside the pavement, from the back of 136 Tenison Road to the garden of 2 Tenison Avenue. */
export const fence: Vec2[] = [
  [1190.6, 838.85],
  [1170.8, 834.35],
  [1165.9, 833.5],
]
/** Brick wall of the gardens behind 138 and 140 Tenison Road, along the avenue and the lane. */
export const wall: Vec2[] = [
  [1186.6, 849.7],
  [1171, 846.2],
  [1169.7, 857.5],
]
/** Board fence between the gardens of 140 and 142, from the lane to the houses. */
export const divider: Vec2[] = [
  [1169.85, 857.5],
  [1184.2, 860.65],
]

/**
 * The curved gables of 12 to 22 Tenison Avenue, the canopies of 126 to 130 Tenison Road and the
 * garden boundaries at the corner. The street data draws the houses.
 */
export default {
  bounds: [1087, 809, 1208, 861],
  walls: [
    ['fence', fence, 0.1, 1.8],
    ['wall', wall, 0.24, 1.9],
    ['divider', divider, 0.1, 1.8],
  ],
} satisfies PlacePlan
