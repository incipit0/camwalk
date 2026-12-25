import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Fronts of the workshop and the public house, from the south, and the depth of each to the footway. */
export const yards: [Vec2, Vec2][] = [
  [
    [-456, -1268.2],
    [-455.12, -1286.2],
  ],
  [
    [-459.13, -1214],
    [-458.53, -1231.5],
  ],
]
export const deep = [2.85, 4]
/** Low walls at both ends of the yard of the workshop. */
export const cheeks: Vec2[][] = [
  [
    [-455.95, -1268.45],
    [-453.5, -1268.55],
  ],
  [
    [-455, -1286],
    [-452.7, -1286.1],
  ],
]
export const tables: Vec2[] = [
  [-457.4, -1216.3],
  [-457, -1228.8],
]
export const post: Vec2 = [-456.5, -1224.6]
const box = ([x, z]: Vec2, w: number, d: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - w, z - d],
  [x - w, z + d],
  [x + w, z + d],
  [x + w, z - d],
]

// Yards of the tyre workshop and of The Grapes on Histon Road.
export default {
  bounds: [-460, -1288, -451, -1212],
  walls: cheeks.map((line, i): [string, Vec2[], number, number] => ['cheek-' + i, line, 0.24, 0.85]),
  solids: [
    ...tables.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'table-' + i,
      box(p, 0.72, 0.85),
      0.75,
    ]),
    ['post', box(post, 0.09, 0.09), 4.6],
  ],
} satisfies PlacePlan
