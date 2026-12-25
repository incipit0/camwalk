import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Boarded fence of the school behind the footpath, on both sides of its drive. */
export const fences: Vec2[][] = [
  [
    [314.3, 747.5],
    [319.5, 808.6],
    [319.5, 830],
  ],
  [
    [319.5, 838],
    [319.6, 857],
    [320.1, 901],
    [325, 976.5],
  ],
]
export default {
  bounds: [312, 746, 327, 978],
  trees: [
    [313.5, 795, 9, 5],
    [316.6, 820, 16.8, 8],
    [315.6, 829, 9.2, 5],
    [308, 808, 11.4, 6],
    [310, 826, 11, 6],
    [313, 873, 17, 8],
    [315, 882.5, 15.5, 7],
    [314, 892, 10, 5],
    [313, 927, 19.8, 9],
    [319.6, 937, 15.5, 8],
    [316, 948, 9.2, 5],
    [317.5, 977, 11.3, 6],
  ],
  walls: fences.map((line, i): [string, Vec2[], number, number] => ['fence-' + i, line, 0.15, 1.8]),
} satisfies PlacePlan
