import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Clipped yew that closes the lawn of Cory Lodge, from the drive round to the path. */
export const yew: Vec2[] = [
  [790.2, 1118.9],
  [794.6, 1121.6],
  [798, 1125.6],
  [800.4, 1130.8],
  [801.1, 1136.4],
  [800.6, 1142],
  [798.4, 1147],
  [795.4, 1151.4],
  [791.8, 1154.6],
]
/** Hedges on both sides of the way to Bateson Walk. */
export const west: Vec2[] = [
  [770.6, 1168.6],
  [772.6, 1175.2],
  [773.3, 1182],
]
export const east: Vec2[] = [
  [779.8, 1171.6],
  [780.7, 1175.8],
  [780.2, 1180.2],
]
/** Low borders along the south side of the laboratory, east of the terrace. */
export const borders: Vec2[][] = [
  [
    [759.6, 1111.3],
    [776.8, 1109.2],
  ],
]
export default {
  bounds: [714, 1059, 802, 1183],
  homes: ['w1421379203', 'w480631293'],
  // The mapped plan has no olives. The survey of 2019 shows twelve low round crowns in three rows.
  trees: [
    [720.4, 1073, 4.4, 3, 'Olea'],
    [721.2, 1079, 4, 2.9, 'Olea'],
    [722, 1085.2, 3.9, 3, 'Olea'],
    [722.9, 1091.6, 3.9, 3.2, 'Olea'],
    [725.2, 1072.6, 4.2, 3.4, 'Olea'],
    [726, 1078.6, 3.8, 3.2, 'Olea'],
    [726.9, 1085, 5, 3.4, 'Olea'],
    [728, 1090.4, 4, 3, 'Olea'],
    [731, 1072.1, 5, 3.8, 'Olea'],
    [731.6, 1078, 4.2, 3.6, 'Olea'],
    [732.2, 1083.8, 4.4, 3.4, 'Olea'],
    [733.2, 1089.6, 4.9, 3.4, 'Olea'],
  ],
  walls: [
    ['yew', yew, 1.3, 2],
    ['hedge-west', west, 1.2, 2.1],
    ['hedge-east', east, 1.2, 2.1],
    ...borders.map((line, i): [string, Vec2[], number, number] => ['border-' + i, line, 1.6, 0.8]),
  ],
  // Trellis on the south gable of the growth rooms
  solids: [
    [
      'trellis',
      [
        [780.8, 1085.5],
        [800.3, 1082.7],
        [800.2, 1082.4],
        [780.7, 1085.2],
      ],
      4,
    ],
  ],
} satisfies PlacePlan
