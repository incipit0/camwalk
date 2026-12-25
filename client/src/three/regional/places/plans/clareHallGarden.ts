import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
export const lamps: Vec2[] = [
  [-944.6, -10.4],
  [-955.9, -12.8],
  [-967.6, -21.4],
  [-972.8, -6.4],
  [-961.2, -5.2],
  [-963.5, -42.2],
]
/** Round bed with the bronze figure. */
export const bed: [...Vec2, number] = [-967.6, -6.9, 1.8]

export default {
  bounds: [-976, -45, -942, 6],
  homes: ['w161481369'],
  ways: ['w161481488', 'w161481426', 'w161481431', 'w161481486', 'w161481422', 'w161481439', 'w164112991'],
  // Heights and places from the survey of December 2019. The last three are estimates.
  trees: [
    [-968.6, -44, 7, 3.4],
    [-983.8, -42, 13.7, 4],
    [-991.4, -26, 18.7, 6.5],
    [-949.3, -22, 14.4, 6, 'Betula'],
    [-992.3, -6.5, 10.9, 5.5],
    [-947.3, 15.2, 8.8, 4.2],
    [-953, -16.4, 9, 3.6, 'Betula'],
    [-955.4, -5.6, 8, 3.2, 'Betula'],
    [-980.4, -17.6, 9.5, 4, 'Betula'],
  ],
  solids: [
    ...lamps.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'lamp-' + i,
      [
        [x - 0.1, z - 0.1],
        [x - 0.1, z + 0.1],
        [x + 0.1, z + 0.1],
        [x + 0.1, z - 0.1],
      ],
      2.6,
    ]),
    [
      'figure',
      [
        [bed[0] - 0.45, bed[1] - 0.45],
        [bed[0] - 0.45, bed[1] + 0.45],
        [bed[0] + 0.45, bed[1] + 0.45],
        [bed[0] + 0.45, bed[1] - 0.45],
      ],
      2,
    ],
  ],
} satisfies PlacePlan
