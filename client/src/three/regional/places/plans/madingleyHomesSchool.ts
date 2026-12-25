import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Front of St John's College School and Saxmeadham in Grange Road, and the
// boarding house. Sources and estimates are in ../madingleyHomesSchool.ts.
export const high: Vec2[][] = [
  [
    [-764.1, -667.4],
    [-765.7, -645.8],
  ],
  [
    [-766.3, -637.4],
    [-767.2, -624.9],
  ],
  [
    [-767.7, -617.4],
    [-767.9, -615.6],
  ],
]
export const low: Vec2[][] = [
  [
    [-768.4, -608.7],
    [-769.5, -594.5],
  ],
]
export const hedges: Vec2[][] = [
  [
    [-770.2, -586.2],
    [-771.4, -569.6],
  ],
  [
    [-771.8, -564.2],
    [-772.8, -550.2],
    [-776, -547],
    [-809, -548.6],
  ],
]
/** Low box hedge inside the gates. */
export const box: Vec2[] = [
  [-771.6, -638.4],
  [-772.4, -624.4],
]
export default {
  bounds: [-810, -669, -761, -546],
  homes: ['w176200422'],
  walls: [
    ...high.map((line, i): [string, Vec2[], number, number] => ['wall' + i, line, 0.34, 1.7]),
    ...low.map((line, i): [string, Vec2[], number, number] => ['low' + i, line, 0.34, 0.7]),
    ...hedges.map((line, i): [string, Vec2[], number, number] => ['hedge' + i, line, 1, 2.2]),
    ['box', box, 0.7, 0.9],
  ],
  solids: [
    // Flat building of w166259623. The map has only the glazed court in its middle.
    [
      'rooms',
      [
        [-840.1, -651.8],
        [-858.1, -652.9],
        [-857.3, -664.9],
        [-839.3, -663.7],
      ],
      3.5,
    ],
  ],
  // The birch by the gate stands in the photograph. The others are estimates from the air.
  trees: [
    [-771.4, -616, 11, 5, 'Betula'],
    [-776.4, -589.4, 9, 5],
    [-776.8, -579, 12, 6, 'Fagus'],
    [-777.4, -560.6, 12, 6, 'Tilia'],
    [-783, -552.6, 10, 5.5],
    [-796.6, -553.6, 10, 5.5, 'Acer'],
  ],
} satisfies PlacePlan
