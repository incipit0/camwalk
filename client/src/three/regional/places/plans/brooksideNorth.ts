import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Railings along the west side of Brookside, from south to north. */
export const rail: [Vec2, Vec2] = [
  [348.8, 786],
  [341.6, 703.5],
]
export const brook: [line: Vec2[], wide: number][] = [
  [
    [
      [339.4, 786],
      [339.6, 765],
      [338.9, 742],
      [337.6, 716],
      [336.4, 698],
    ],
    1.7,
  ],
]
export default {
  bounds: [334, 697, 350, 787],
  trees: [
    [335.3, 744.5, 14.5, 7],
    [334.4, 725, 11.5, 6],
    [343.6, 779, 10.5, 5.5],
    [342.6, 765, 9, 5],
    [342, 751, 9, 5],
    [340.4, 733, 9.5, 5],
    [339.9, 712, 11, 6],
  ],
  walls: [
    ['rail', rail, 0.12, 1.2],
    ['brook', brook[0][0], 1.7, 0.5],
  ],
} satisfies PlacePlan
