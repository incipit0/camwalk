import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// U runs north from the piazza doors and V west from the avenue front, as in
// rayDolbyPlan.ts. That module needs the renderer, so the origin is repeated.
const at = (u: number, v: number): Vec2 => [
  -1821.5 + 0.25375 * u - 0.96727 * v,
  -800.1 - 0.96727 * u - 0.25375 * v,
]
const block = (u0: number, u1: number, v0: number, v1: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(u0, v1),
  at(u0, v0),
  at(u1, v0),
  at(u1, v1),
]
const tree = (u: number, v: number, height: number, crown: number, genus: string) =>
  [...at(u, v).map((n) => +n.toFixed(2)), height, crown, genus] as [number, number, number, number, string]

export default {
  bounds: [-1930, -955, -1782, -742],
  // Piazza, stair, the line across them, the ramp and the passage below. The short
  // link w1302270345 at the foot of the stair lies on the paving of The Green.
  ways: [
    'w1302270332',
    'w1302270333',
    'w1302270334',
    'w1302270344',
    'w1302270345',
    'w1302278425',
    'w1302278428',
  ],
  // The piazza stands above the avenue, with its stair and ramp.
  // The last two run into the foot of the piazza and lead nowhere else.
  closed: [
    'w1302270332',
    'w1302270333',
    'w1302270334',
    'w1302270344',
    'w1302278425',
    'w1302270345',
    'w1302278426',
  ],
  trees: [
    // Slender young oaks on the stair, at their mapped positions.
    tree(-53, 11.1, 9.5, 4.8, 'Quercus'),
    tree(-48.5, 11.3, 8.8, 4.2, 'Quercus'),
    tree(-50.2, 8, 9, 4.4, 'Quercus'),
    // Garden between the piazza and the avenue doors.
    tree(-9.4, 1.6, 6.5, 3.8, 'Amelanchier'),
    tree(-8.7, -2.2, 6.1, 3.6, 'Amelanchier'),
    tree(-2.7, 2.4, 6.7, 3.8, 'Betula'),
    tree(-2.9, -1.7, 5.5, 3.4, 'Acer'),
    // North-east garden, as drawn. A few also stand beyond the north path.
    tree(84.6, 14.5, 8.1, 4.8, 'Betula'),
    tree(89.4, 15.4, 7.6, 4.6, 'Betula'),
    tree(94.7, 13.6, 7.8, 4.8, 'Betula'),
    tree(89.3, 11.6, 8.4, 4.8, 'Betula'),
    tree(84.4, 8.4, 8.6, 5.2, 'Acer'),
    tree(89.2, 7.5, 7.8, 4.8, 'Betula'),
    tree(84.3, 2.5, 8, 5, 'Betula'),
    tree(89.2, 3.3, 8.4, 5.2, 'Acer'),
    tree(104.5, 12.5, 9, 5.4, 'Acer'),
    tree(110.1, 10.7, 8, 4.8, 'Prunus'),
    tree(104.5, 6.6, 8.8, 5.4, 'Acer'),
    tree(110.1, 4.5, 8.2, 4.8, 'Prunus'),
    tree(110, -1.3, 7.6, 4.6, 'Prunus'),
    tree(119.6, 12.5, 8.8, 5.4, 'Acer'),
    tree(124.2, 10.5, 8, 4.8, 'Betula'),
    tree(124.1, 4.3, 8.2, 4.8, 'Betula'),
    tree(124.2, -1.7, 7.8, 4.8, 'Betula'),
    tree(132.4, 4.9, 8.6, 5.4, 'Acer'),
    tree(132.4, -0.4, 8, 5, 'Betula'),
    tree(137.3, -2.4, 7.8, 4.8, 'Betula'),
    // West lawns. The four large trees stood here before the building.
    tree(-11.9, 92.1, 8.6, 5, 'Betula'),
    tree(-8.5, 94.6, 9, 5, 'Betula'),
    tree(-2.6, 94.2, 8, 4.6, 'Betula'),
    tree(-2.6, 89.9, 8.4, 4.6, 'Betula'),
    tree(-2.6, 85.3, 7.8, 4.4, 'Betula'),
    tree(-11.9, 84.7, 8.2, 4.8, 'Betula'),
    tree(40.6, 98.2, 8.2, 4.6, 'Betula'),
    tree(40.6, 94.4, 8.6, 5, 'Betula'),
    tree(45.6, 91.9, 7.8, 4.4, 'Betula'),
    tree(40.6, 88.1, 8.8, 5, 'Betula'),
    tree(45.6, 85.5, 7.8, 4.4, 'Betula'),
    tree(41.1, 84.1, 8.2, 4.6, 'Betula'),
    tree(30.1, 113.7, 8.4, 4.8, 'Betula'),
    tree(31.1, 111.3, 8, 4.6, 'Betula'),
    tree(30.2, 109, 8.2, 4.8, 'Betula'),
    tree(83.7, 88.2, 7.6, 4.4, 'Betula'),
    tree(83.7, 85.2, 7.8, 4.4, 'Betula'),
    tree(83.7, 82.4, 7.6, 4.4, 'Betula'),
    tree(-44.1, 102.4, 11, 10.5, 'Tilia'),
    tree(-34, 103, 11.5, 10.5, 'Tilia'),
    tree(-25.8, 103.5, 8.5, 6.6, 'Tilia'),
    tree(-16.2, 104.8, 11, 10.8, 'Tilia'),
  ],
  // The deck, stair, ramp and beds stand above the ground and have no walking
  // floor. The passage, the cycle store and the garden under the deck stay open.
  solids: [
    ['bank', block(-56.4, -16.3, -3.95, 6.1), 3.4],
    ['garden-steps', block(-16.3, -12.35, -3.95, 6), 2.2],
    ['stair', block(-56.1, -47.4, 6.1, 18.4), 3.4],
    ['deck-steps', block(-18.6, -16.4, 6.1, 11.5), 3],
    ['rack-a', block(-29.4, -27.9, 6.4, 13.2), 2],
    ['rack-b', block(-24.9, -21.6, 6.4, 13.2), 2],
    ['rack-c', block(-45.6, -36.8, 6.4, 12.4), 1],
    ['stands', block(-45.4, -37.6, 15.5, 17), 1],
    ['stands-north', block(-30.6, -17.4, 15.5, 17), 1],
    ['bed-south', block(-11.6, -7.2, -3.5, 4.4), 0.8],
    ['bed-north', block(-4.2, -1.4, -3.2, 4), 0.8],
    ['bench', block(-6.9, -6.3, 3.4, 5.6), 0.5],
    ['bench-north', block(98.3, 100.7, 14.3, 14.9), 0.5],
    ['bench-lawn', block(113.8, 116.2, 8.7, 9.3), 0.5],
    ['bin', block(-1.4, -0.1, -3.9, -3.3), 1.1],
    ...[-10.2, -3.9].map((u): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'columns' + u,
      block(u - 0.25, u + 0.25, 16.6, 17.1),
      3,
    ]),
    ...[-10.2, -3.9].map((u): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'piers' + u,
      block(u - 0.25, u + 0.25, 11.15, 11.65),
      3,
    ]),
  ],
} satisfies PlacePlan
