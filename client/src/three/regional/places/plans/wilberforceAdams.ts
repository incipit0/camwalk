import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const round = (n: number) => Math.round(n * 100) / 100
/** Metres along Adams Road from its west end, then metres to its right, towards the south. */
export const adams = (s: number, r: number): Vec2 => [
  round(-1266.9 + s * 0.9772 - r * 0.2122),
  round(-312.4 + s * 0.2122 + r * 0.9772),
]
/** Hedges along the footways: from, to, metres to the right and height. The gaps are the drives. */
const hedges: [from: number, to: number, r: number, height: number][] = [
  [8.6, 27.4, 5.9, 1.2],
  [33.4, 51.4, 5.9, 1.5],
  [57.6, 75.6, 5.9, 1.4],
  [81.2, 104.6, 5.9, 1.7],
  [9, 57.6, -6, 2.8],
  [63.4, 88.6, -6, 2],
  [94.4, 126.4, -6, 1.8],
  [131.8, 139.6, -6, 1.7],
  [147.6, 175.6, -6, 1.7],
  [181.4, 196, -6, 1.7],
]
/** Hedges between the gardens of the north side: metres along the road, near and far end. Estimates. */
const sides: [s: number, near: number, far: number][] = [
  [50, -7, -36],
  [83.4, -6.8, -42],
  [115.2, -6.8, -46],
  [153, -6.8, -40],
]
const trees: [s: number, r: number, height: number, crown: number, genus?: string][] = [
  // The two giant redwoods, then the south side
  [60.8, 34, 26.3, 10, 'Cupressus'],
  [10.6, 36.4, 21.7, 9, 'Cupressus'],
  [45.4, 32.4, 17.5, 11],
  [96.9, 28.9, 12.6, 10],
  [93.6, 18.3, 10.7, 6],
  [8.4, 21, 7.2, 5.6],
  [39.6, 11.2, 5, 4.2, 'Malus'],
  [61.4, 9.6, 6, 4.6, 'Prunus'],
  [69.4, 9.4, 6.5, 5, 'Prunus'],
  [88, 9.8, 9, 5.4],
  [100.6, 9.8, 7.5, 5],
  // The corner and the north side, from the survey
  [12, -9.2, 10.9, 6],
  [19.6, -10, 7, 6],
  [30.4, -10.2, 9.2, 7],
  [40.6, -10.4, 6, 5],
  [15.4, -36.4, 6.2, 5.3],
  [28.2, -40, 6.3, 5.4],
  [37.4, -40.4, 7.4, 6.3],
  [68.7, -10.4, 10.4, 7],
  [77.4, -10.2, 10.7, 5.3],
  [85.4, -14.7, 8.8, 5.6],
  [81.5, -28.1, 5.1, 4.3],
  [80, -44.2, 8.6, 7.3],
  [70.7, -41, 12.6, 6.3],
  [104.6, -14.6, 6, 5],
  [111.9, -29.6, 12.3, 8],
  [112, -12, 6.5, 5],
  [118.4, -10.2, 7.2, 4.8, 'Betula'],
  [113.6, -54.5, 13.7, 10],
  [119.4, -61.5, 16, 11],
  [131.5, -62.5, 10.8, 6],
  [133.3, -41.6, 5, 4.2],
  [150.6, -22, 12.2, 7],
  [155.6, -10.6, 7.6, 5.4],
  [167.6, -10.4, 8.3, 5],
  [186.4, -11, 6.2, 5.3],
  [187.5, -21, 12.7, 6.3],
  [187.8, -37.9, 11.6, 9.4],
]

// The first word of each wall names its treatment in ../wilberforceAdams.ts.
export default {
  bounds: [-1267, -396, -1072, -274],
  trees: trees.map(([s, r, ...rest]) => [...adams(s, r), ...rest]),
  walls: [
    ...hedges.map(([from, to, r, height]): [string, Vec2[], number, number] => [
      (height > 2.5 ? 'tall-' : 'hedge-') + Math.round(from) + (r < 0 ? 'l' : 'r'),
      [adams(from, r), adams(to, r)],
      height > 2.5 ? 1.3 : 0.95,
      height,
    ]),
    ...sides.map(([s, near, far]): [string, Vec2[], number, number] => [
      'side-' + Math.round(s),
      [adams(s, near), adams(s, far)],
      0.9,
      2,
    ]),
    // The tall hedge turns the corner and ends at the drive of 11.
    ['tall-corner', [adams(7.4, -8), adams(6.5, -23.8)], 1.3, 2.8],
    ['rails-ground', [adams(3.4, 6.2), adams(8, 6.2)], 0.12, 1],
  ],
} satisfies PlacePlan
