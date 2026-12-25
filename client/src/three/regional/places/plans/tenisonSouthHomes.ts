import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Board fences between the gardens, from the party walls towards the footpath. */
export const fences: Vec2[][] = [
  [
    [1076.8, 940.8],
    [1075.3, 946.8],
  ],
  [
    [1081.5, 942.8],
    [1080.3, 947.9],
  ],
  [
    [1086.3, 945.3],
    [1085.3, 949.1],
  ],
  [
    [1091, 947.6],
    [1090.5, 949.3],
  ],
]
/** A board gate in the narrow gap where the row steps forward. */
export const gate: Vec2[] = [
  [1098.05, 942.5],
  [1098.75, 942.68],
]
/** Low shrubs along the footpath behind the gardens, with a gap for each gate. */
export const shrubs: Vec2[][] = [
  [
    [1076.6, 947.4],
    [1079.6, 948.1],
  ],
  [
    [1081.8, 948.7],
    [1084.6, 949],
  ],
  [
    [1086.8, 949.5],
    [1089.4, 949.6],
  ],
]

export default {
  bounds: [1074, 909, 1149, 951],
  homes: ['w134686508', 'w134686493', 'w134686481', 'w134686474', 'w134686471', 'w134686491'],
  walls: [
    ...fences.map((line, i): [string, Vec2[], number, number] => ['fence-' + i, line, 0.1, 1.5]),
    ...shrubs.map((line, i): [string, Vec2[], number, number] => ['shrubs-' + i, line, 0.55, 0.9]),
    ['gate', gate, 0.1, 1.8],
  ],
} satisfies PlacePlan
