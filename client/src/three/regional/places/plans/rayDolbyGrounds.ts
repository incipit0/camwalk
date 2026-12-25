import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'
import { bank, stair, toMap } from '../../rayDolbyDecks'

type Solid = NonNullable<PlacePlan['solids']>[0]
const at = (u: number, v: number): Vec2 => toMap([u, v])
const block = (u0: number, u1: number, v0: number, v1: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(u0, v1),
  at(u0, v0),
  at(u1, v0),
  at(u1, v1),
]
/** Tops are level, so a slope takes several lengths, each with its own height. */
const tiers = (us: number[], [v0, v1]: Vec2, heights: number[], name: string) =>
  heights.map((height, i): Solid => [`${name}-${i}`, block(us[i], us[i + 1], v0, v1), height])
/** North end of the platform where the ramp turns. */
const edge = -16.16

/**
 * Benches, rooflights, the planter and the bins on the piazza, with their heights.
 * The gap behind the first benches is too narrow to enter.
 */
const furniture = [
  [-41.7, -38.7, 6.12, 7.35, 0.5],
  [-37.5, -34.5, 6.12, 7.35, 0.5],
  [-28.5, -25.5, 6.12, 7.35, 0.5],
  [-24.5, -21.5, 6.12, 7.35, 0.5],
  [-37.3, -34.7, 7.8, 8.5, 0.5],
  [-11.8, -9.2, 7.8, 8.5, 0.5],
  [-37.8, -30.8, 8.5, 10.5, 0.62],
  [-13.6, -7.4, 8.5, 10.5, 0.62],
  [-25.8, -19.2, 10.5, 13.1, 0.9],
  [-3.02, -1.78, 6.12, 7.2, 1.12],
]
/** Columns under the deck. */
export const columns: Vec2[] = [
  [-38.2, 17.2],
  [-31, 17.2],
  [-23.8, 17.2],
  [-17.1, 17.2],
  [-38.2, 11.4],
  [-31, 11.4],
  [-10.2, 16.85],
  [-3.9, 16.85],
  [-10.2, 11.4],
  [-3.9, 11.4],
  [-10.2, 6.35],
  [-3.9, 6.35],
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
  // The outline of the stair and its seats. It runs along the planted bank and
  // the seats, whose 0.52 m tiers are too high to walk up. The stair is open.
  closed: ['w1302270333'],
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
  solids: [
    // Beds on both sides of the ramp, and the tiers beside the stair. Their tops
    // rise with the bank, and the rails of the ramp and the stair stand above them.
    ...tiers([bank.south, -45.4, -30.8, edge], [bank.front, -1.17], [1.3, 1.5, 1.9], 'bed-front'),
    ['bed-garden', block(edge, bank.north, bank.front, 1.85), 1.9],
    ...tiers([bank.south, -51, -45.55], [0.42, 6.35], [2, 3], 'bed-south'),
    ...tiers([-45.55, -37, -28.8, -20.5], [0.42, 3.92], [2.6, 2.3, 2.3], 'bed-middle'),
    ...tiers([stair.from - 0.1, -54.15, -51.55, stair.to], [6.35, 12.2], [1.3, 1.8, 3.1], 'seats'),
    ...furniture.map(
      ([u0, u1, v0, v1, height], i): Solid => ['piazza-' + i, block(u0, u1, v0, v1), height, 'deck']
    ),
    // Below the piazza are the walls and racks of the cycle store.
    ['store-front', block(-47.4, -18.5, 6.02, 6.25), 2.7, 'ground'],
    ['store-south', block(-47.5, -47.2, 6.25, 18.2), 2.7, 'ground'],
    ['store-side', block(edge, -15.9, 6.25, 11.5), 2.7, 'ground'],
    ['deck-steps', block(-18.75, edge, 9.3, 9.52), 2.7, 'ground'],
    ['rack-a', block(-29.4, -27.9, 6.4, 13.2), 2, 'ground'],
    ['rack-b', block(-24.9, -21.6, 6.4, 13.2), 2, 'ground'],
    ['rack-c', block(-45.3, -36.8, 6.4, 12.4), 1, 'ground'],
    ['stands', block(-45.4, -37.6, 15.5, 17), 1, 'ground'],
    ['stands-north', block(-30.6, -17.4, 15.5, 17), 1, 'ground'],
    ...columns.map(
      ([u, v], i): Solid => ['column-' + i, block(u - 0.25, u + 0.25, v - 0.25, v + 0.25), 2.7, 'ground']
    ),
    // Garden by the avenue doors, and the north-east garden.
    ['bed-south', block(-11.6, -7.2, -3.5, 1.2), 0.8],
    ['bed-steps', block(-10.7, -7.2, 1.2, 4.4), 0.8],
    ['bed-north', block(-4.2, -1.4, -3.2, 4), 0.8],
    ['bench', block(-6.9, -6.3, 3.4, 5.6), 0.5],
    ['bench-north', block(98.3, 100.7, 14.3, 14.9), 0.5],
    ['bench-lawn', block(113.8, 116.2, 8.7, 9.3), 0.5],
    ['bin', block(-1.4, -0.1, -3.9, -3.3), 1.1],
  ],
} satisfies PlacePlan
