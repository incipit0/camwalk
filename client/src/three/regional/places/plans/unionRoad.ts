import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/**
 * Metres along Lensfield Road from its bend outside the polar institute, going west, and metres from the
 * middle of the road towards the buildings.
 */
export const on = (s: number, d: number): Vec2 => [618 - 0.896 * s + 0.444 * d, 587.3 + 0.444 * s + 0.896 * d]

// Kerb at 4 m, back of the footway at 6.4 m.
export const clipped: Vec2[][] = [
  [on(44.6, 7.2), on(20.4, 7.2)],
  [on(16.6, 7.2), on(6.8, 7.2)],
]
/** Iron gate posts, with the gates open between them. */
export const posts: Vec2[] = [on(19.9, 7.1), on(17.1, 7.1)]
export const eastWall: Vec2[] = [on(6.1, 6.9), on(6.1, 21.5)]
export const statue = on(14.6, 12.4)
/** Bank beside the way up to the west doors. */
export const ramp: Vec2[] = [on(46.6, 34.2), on(39.6, 34.2)]
export const boat = on(41.2, 27.2)
/** Low wall before the laboratories, as far as the drive beside the institute. */
export const lowWall: Vec2[] = [
  [563.5, 621.4],
  [530.5, 636],
  [506.5, 646.3],
]

const square = ([x, z]: Vec2, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export default {
  bounds: [497, 593, 625, 726],
  walls: [
    ...clipped.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 1, 1.5]),
    ['east-wall', eastWall, 0.25, 1.9],
    ['ramp', ramp, 1.7, 0.95],
    ['low-wall', lowWall, 0.3, 0.55],
  ],
  solids: [
    ...posts.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => ['gate-post-' + i, square(p, 0.3), 1.7]),
    ['statue', square(statue, 0.9), 3.6],
    ['boat', [on(43.9, 26.4), on(38.4, 26.4), on(38.4, 28), on(43.9, 28)], 1.7],
  ],
  // Planes before the laboratories and the false acacia at the west doors, placed by the height survey.
  trees: [
    [506.6, 650.2, 14, 9, 'Platanus'],
    [520.8, 646, 13, 8, 'Platanus'],
    [530.6, 641.4, 15, 9, 'Platanus'],
    [541.8, 636.4, 11, 7, 'Platanus'],
    [551.6, 631.8, 10, 6, 'Platanus'],
    [560.6, 626.4, 12, 7, 'Platanus'],
    [...on(45.4, 27.6), 11, 9, 'Robinia'],
  ],
} satisfies PlacePlan
