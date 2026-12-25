import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'
import { frame } from './hillsRoadEast'

/** Middle of the court of Claremont from its west end, then to the south side. */
export const court = frame([943.9, 939.1], [970.3, 925.2])
export const ends: Vec2 = [2.6, 25.8]
/** Half the depth of the garden inside the one-way drive. */
export const half = 3
export const garden: Vec2[] = [
  court(ends[0], -1.6),
  court(ends[0] + 1.2, -half),
  court(ends[1] - 1.2, -half),
  court(ends[1], -1.6),
  court(ends[1], 1.6),
  court(ends[1] - 1.2, half),
  court(ends[0] + 1.2, half),
  court(ends[0], 1.6),
]
export const hedges: NonNullable<PlacePlan['walls']> = [
  ['north', [court(ends[0] + 1.4, -half + 0.35), court(ends[1] - 1.4, -half + 0.35)], 0.6, 0.75],
  ['south', [court(ends[0] + 1.4, half - 0.35), court(ends[1] - 1.4, half - 0.35)], 0.6, 0.75],
]
/** Brick wall towards the gardens of Highsett. */
export const wall: Vec2[] = [court(33.2, -7), court(33.2, 8.6)]

export default {
  bounds: [937, 916, 979, 950],
  // The survey gives the drive the width of a street, which would run into both terraces.
  ways: ['w134808005'],
  unraised: ['w134808005'],
  trees: [
    [...court(7, 0.2), 5, 4.5, 'Rhus'],
    [...court(15, -0.4), 7, 5, 'Robinia'],
    [...court(22, 0.3), 5.5, 4.5, 'Prunus'],
  ],
  walls: [...hedges, ['wall', wall, 0.3, 1.9]],
} satisfies PlacePlan
