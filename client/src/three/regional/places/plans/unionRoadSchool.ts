import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Playground of the primary school on Union Road, from the corner beside No 14. */
export const playground: Vec2[] = [
  [650.6, 673.6],
  [653.6, 673],
  [675.6, 661],
  [676.6, 662.6],
  [682.9, 659.1],
  [683.7, 667],
  [686.6, 674.8],
  [659.3, 690.1],
]
/** Mesh along the footway, 4.6 m from the middle of the road, with its gate beside No 14. */
export const mesh: Vec2[][] = [
  [
    [683.9, 667.4],
    [686.6, 674.8],
    [663.4, 687.8],
  ],
]
export const meshGate: [Vec2, Vec2] = [
  [663.4, 687.8],
  [659.7, 689.9],
]

/** Brick wall of the school on Coronation Street, 3.9 m from the middle of the road, and its gate. */
export const wall: Vec2[][] = [
  [
    [546.3, 822.4],
    [568.6, 817.7],
  ],
  [
    [571.4, 817.1],
    [603.1, 810.5],
  ],
]

/** Sports hall of the school, which the map lacks: its corners round the pitch on its roof. */
export const hall: [Vec2, Vec2, Vec2, Vec2] = [
  [542.9, 767.4],
  [576.6, 757.2],
  [582.2, 773.9],
  [547.6, 784],
]

export default {
  bounds: [541, 657, 689, 826],
  homes: ['w134388657'],
  walls: [
    ...wall.map((line, i): [string, Vec2[], number, number] => ['school-wall-' + i, line, 0.3, 2.4]),
    ['school-gate', [wall[0][1], wall[1][0]], 0.1, 2.2],
    ...mesh.map((line, i): [string, Vec2[], number, number] => ['mesh-' + i, line, 0.12, 2.4]),
    ['mesh-gate', meshGate, 0.1, 2.2],
  ],
  solids: [['hall', hall, 8]],
  // Limes and maples along Bentinck Street and in the yard, by the survey and photographs of 2018 to 2020.
  trees: [
    [619.4, 752.5, 10, 7, 'Acer'],
    [623.8, 763.4, 11, 7, 'Acer'],
    [628.4, 774.4, 10, 7, 'Acer'],
    [632.6, 785.4, 10, 7, 'Acer'],
    [661.8, 737, 8, 7, 'Acer'],
    [581.4, 812.2, 8, 5, 'Tilia'],
    [573.4, 795.4, 9, 6, 'Prunus'],
    [550.4, 818.6, 7, 4, 'Tilia'],
  ],
} satisfies PlacePlan
