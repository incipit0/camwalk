import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Middle of the road from Bateman Street to Pemberton Terrace. */
const road: Vec2[] = [
  [371.9, 1001.2],
  [362.4, 901.4],
  [352.6, 790],
]
/** Point beside the road at a map Z, by metres east of its middle. */
export const beside = (z: number, out: number): Vec2 => {
  const [a, b] = z > road[1][1] ? [road[0], road[1]] : [road[1], road[2]]
  return [+(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + out).toFixed(2), z]
}
/** Iron railings between the road and the brook, with a gap at the footpath. */
export const west: Vec2[][] = [
  [beside(985, -3.5), beside(904, -3.5)],
  [beside(899.4, -3.5), beside(794, -3.5)],
]
/** Railings before the fronts, each run between two sets of steps. */
export const east: [from: number, to: number][] = [
  [811, 814.3],
  [818, 829.3],
  [834, 841.4],
  [843.6, 847.6],
  [849.8, 853.9],
  [856.2, 860.7],
  [863, 867.4],
  [869.8, 874.3],
  [876.6, 881.1],
  [883.4, 887.3],
  [891.4, 902.6],
  [936, 944.4],
  [949.4, 957],
  [961.6, 966.4],
  [969.4, 977.6],
]
export const gate = 5
/** Course of the brook on the side of Trumpington Road, and its width. */
export const brook: [line: Vec2[], wide: number][] = [
  [
    [
      [341.6, 797],
      [341.9, 830],
      [341.8, 870],
      [341.5, 897.5],
    ],
    1.7,
  ],
  [
    [
      [341.4, 905.5],
      [342, 915],
    ],
    1.9,
  ],
  [
    [
      [342, 915],
      [342.4, 931],
    ],
    3.4,
  ],
  [
    [
      [342.4, 931],
      [343.4, 950],
      [343.2, 988],
    ],
    1.7,
  ],
]
/** Flat link beside No. 6. */
const link: [Vec2, Vec2, Vec2, Vec2] = [
  [368.2, 920.9],
  [369.2, 924.1],
  [379.5, 923.4],
  [379.2, 919.8],
]

export default {
  bounds: [337, 791, 379, 990],
  homes: ['w159706921', 'w159706925', 'w159706922', 'w159706919', 'w159706926', 'w159706918', 'w532902196'],
  trees: [
    [346.4, 986, 20.5, 10],
    [346.6, 970, 19, 9],
    [346.2, 950, 20.5, 10],
    [346, 936.5, 17.5, 8],
    [346.3, 921.5, 14, 7],
    [345.2, 910.5, 11.5, 6],
    [354, 970, 12.5, 6],
    [355.5, 953, 9, 5],
    [357.5, 940, 11, 5.5],
    [344.6, 815, 19, 9],
    [348, 805.5, 16.5, 7.5],
    [347.6, 824, 13, 6],
    [350.6, 861, 7, 4.5],
    [345.6, 880, 6.5, 4],
  ],
  walls: [
    ...west.map((line, i): [string, Vec2[], number, number] => ['west-' + i, line, 0.12, 1.2]),
    ...east.map(([a, b], i): [string, Vec2[], number, number] => [
      'front-' + i,
      [beside(a, gate), beside(b, gate)],
      0.12,
      1.1,
    ]),
    ...brook.map(([line, wide], i): [string, Vec2[], number, number] => ['brook-' + i, line, wide, 0.5]),
  ],
  solids: [['link', link, 5.4]],
} satisfies PlacePlan
