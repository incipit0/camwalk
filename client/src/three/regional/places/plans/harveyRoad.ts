import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Gable of the almshouses at the footway of St Paul's Road, from its left end as seen from the road. */
export const gable = 'w972907162'

/** Old gault wall between Gresham Court and the footway of Gresham Road, on both sides of the gate. */
export const roadWall: [name: string, line: Vec2[]][] = [
  [
    'wall-1',
    [
      [913.31, 539.68],
      [926.76, 554.46],
    ],
  ],
  [
    'wall-2',
    [
      [929.41, 557.27],
      [932.57, 560.73],
    ],
  ],
]
export const wallHigh = 2.2

export default {
  bounds: [876, 537, 935, 664],
  // Planes at the garden walls of Harvey Road. The height survey of December 2019 has crowns of 13 to 17 m
  // over the road there and photographs of 2020 show the trunks beside the walls. The trunks here stand
  // just behind them, clear of the footway. Crown widths are estimates.
  trees: [
    [811.9, 588, 14, 9, 'Platanus'],
    [827.3, 579.8, 16.5, 11, 'Platanus'],
    [847.2, 568.7, 17, 11, 'Platanus'],
    [890.4, 544.7, 13, 9, 'Platanus'],
    [846.5, 553.1, 13, 9, 'Platanus'],
  ],
  walls: roadWall.map(([name, line]) => [name, line, 0.3, wallHigh]),
} satisfies PlacePlan
