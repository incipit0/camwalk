import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Brick wall before 57 Bateman Street, open at the door and at the way in for cars. */
export const terrace: Vec2[][] = [
  [
    [811.2, 943.15],
    [797.8, 945.14],
  ],
  [
    [790, 946.3],
    [784.6, 947.1],
  ],
]
/** Laurel and yew between the gardens of the mews and the service road of the Botanic Garden. */
export const belt: Vec2[] = [
  [633.6, 1017.3],
  [697.6, 1008.8],
  [761.6, 1000.3],
  [775, 998.6],
  [783, 997.7],
]

export default {
  bounds: [632, 943, 812, 1019],
  walls: [
    ...terrace.map((line, i): [string, Vec2[], number, number] => ['terrace-' + i, line, 0.24, 1.35]),
    ['belt', belt, 1.5, 2.2],
  ],
  // Front steps of both halves of Eden House
  solids: [
    [
      'steps-east',
      [
        [660.64, 971.35],
        [663.11, 971.02],
        [662.73, 968.19],
        [660.26, 968.52],
      ],
      1.5,
    ],
    [
      'steps-west',
      [
        [640.87, 973.98],
        [643.33, 973.65],
        [642.95, 970.82],
        [640.49, 971.15],
      ],
      1.5,
    ],
  ],
} satisfies PlacePlan
