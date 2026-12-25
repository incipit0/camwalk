import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Railings in front of the cemetery, 25 cm behind the mapped footway, and the two gateways. */
export const rails: Vec2[][] = [
  [
    [-438.55, -1313.6],
    [-437.72, -1336.2],
  ],
  [
    [-436.82, -1358.1],
    [-435.95, -1380],
  ],
]
/** Low piers where the railings end. */
export const low: Vec2[] = [
  [-437.7, -1336.6],
  [-436.84, -1357.7],
]
/** Tall piers of each gateway, from the south, and how far their leaves open inwards. */
export const gates: [Vec2, Vec2][] = [
  [
    [-436.2, -1337.2],
    [-436.2, -1341.2],
  ],
  [
    [-435.9, -1353.05],
    [-435.9, -1357.05],
  ],
]
export const leaf = 1.75
/** Short railings from the low piers back to the gates, and from the gates to the lodge. */
export const links: Vec2[][] = [
  [low[0], gates[0][0]],
  [gates[0][1], [-434.6, -1343.7]],
  [[-434.5, -1351], gates[1][0]],
  [low[1], gates[1][1]],
]
export const leaves: Vec2[][] = gates.flatMap(([[x, z], [X, Z]]) => [
  [
    [x + 0.3, z - 0.38],
    [x + 0.3 + leaf, z - 0.3],
  ],
  [
    [X + 0.3, Z + 0.38],
    [X + 0.3 + leaf, Z + 0.3],
  ],
])
const post = ([x, z]: Vec2, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - r],
  [x - r, z + r],
  [x + r, z + r],
  [x + r, z - r],
]

// Lodge, gates and railings of the cemetery on Histon Road.
export default {
  bounds: [-440, -1381, -432, -1312],
  homes: ['w136312587', 'w136312595'],
  walls: [
    ['rail-south', rails[0], 0.3, 1.9],
    ['rail-north', rails[1], 0.3, 1.9],
    ...links.map((line, i): [string, Vec2[], number, number] => ['link-' + i, line, 0.14, 1.9]),
    ...leaves.map((line, i): [string, Vec2[], number, number] => ['leaf-' + i, line, 0.08, 2]),
  ],
  solids: [
    ...low.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => ['low-' + i, post(p, 0.33), 2]),
    ...gates
      .flat()
      .map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => ['pier-' + i, post(p, 0.36), 3.6]),
  ],
} satisfies PlacePlan
