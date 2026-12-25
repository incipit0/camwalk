import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Tall garden walls of brick at the back of the footways, and the wall beside the drive to Panton Hall. */
export const brickwork: [name: string, line: Vec2[], height: number][] = [
  [
    'saxon',
    [
      [420.3, 688.7],
      [440, 687],
      [457.6, 685.5],
      [459.4, 684.7],
      [460.3, 683.1],
      [459, 676.4],
      [456.3, 675],
    ],
    2.2,
  ],
  [
    'hall',
    [
      [461.4, 725.9],
      [438.9, 727.8],
    ],
    2.4,
  ],
  [
    'cottage',
    [
      [414.9, 781.2],
      [439.6, 780],
      [439.8, 774.7],
    ],
    1.9,
  ],
  [
    'college',
    [
      [449.1, 779.9],
      [463.6, 778.7],
    ],
    1.9,
  ],
]
/** Piers of the gate to Panton Hall, and the end of each open leaf. */
export const piers: Vec2[] = [
  [468.5, 723.4],
  [467.7, 718.6],
]
export const leaves: Vec2[] = [
  [466.3, 723.6],
  [465.5, 718.8],
]
export const house: Vec2 = [468.9, 724.8]

export default {
  bounds: [412, 673, 492, 787],
  walls: [
    ...brickwork.map(([name, line, height]): [string, Vec2[], number, number] => [name, line, 0.26, height]),
    ['rail', [house, piers[0]], 0.1, 1.7],
    ...piers.map((p, i): [string, Vec2[], number, number] => ['leaf-' + i, [p, leaves[i]], 0.1, 1.7]),
  ],
  trees: [
    [452.5, 730.6, 11, 5.5, 'Taxus'],
    [431, 681.8, 7, 4, 'Prunus'],
    [449.5, 681, 6.5, 4, 'Malus'],
    [421.5, 775.8, 8, 5, 'Prunus'],
    [423.5, 764.5, 10, 6, 'Fagus'],
    [450.5, 772.5, 7.5, 4.5, 'Ilex'],
  ],
} satisfies PlacePlan
