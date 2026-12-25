import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Brick piers of the gate and the railings that run on from them. */
export const piers: Vec2[] = [
  [354.6, 1009.2],
  [358.6, 1009.5],
]
export const rail: [Vec2, Vec2] = [
  [359, 1009.5],
  [363.8, 1008.6],
]
export const kiosk = { at: [364.7, 1017.4] as Vec2, radius: 2.15, high: 2.7 }
export const bench: Vec2 = [369.6, 1019.6]

export default {
  bounds: [353, 1008, 374, 1025],
  homes: ['w138142299', 'w138142286', 'w138142284'],
  walls: [
    ['rail', rail, 0.12, 1.8],
    ...piers.map(([x, z], i): [string, Vec2[], number, number] => [
      'pier-' + i,
      [
        [x - 0.3, z],
        [x + 0.3, z],
      ],
      0.6,
      2.2,
    ]),
    [
      'bench',
      [
        [bench[0] - 0.9, bench[1]],
        [bench[0] + 0.9, bench[1]],
      ],
      0.5,
      0.8,
    ],
  ],
} satisfies PlacePlan
