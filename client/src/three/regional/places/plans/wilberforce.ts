import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const round = (n: number) => Math.round(n * 100) / 100
const bend = 159.56
/**
 * Metres along Wilberforce Road from the drive of the Centre for Mathematical Sciences
 * southwards, then metres to the right of its middle, towards the sports ground.
 */
export function road(s: number, r: number): Vec2 {
  const [[x, z], [u, v], from] =
    s < bend ? [[-1199.2, -589], [-0.24254, 0.97014], 0] : [[-1237.9, -434.2], [-0.23138, 0.97286], bend]
  return [round(x + (s - from) * u - r * v), round(z + (s - from) * v + r * u)]
}
/** Hedge along the gardens: from, to and height. The gaps are the drives. */
const hedges: [from: number, to: number, height: number][] = [
  [45, 47.6, 1.5],
  [53.6, 80.6, 1.75],
  [85.6, 116.4, 1.8],
  [123, 146.4, 1.7],
  [152.4, 182.4, 1.8],
  [187.4, 192.6, 1.6],
  [197.4, 238, 1.9],
  [243.4, 254.6, 1.9],
]
/** Hedges between the gardens, in metres along the road. Their places are estimates. */
const sides = [68.5, 98, 134.8, 160.4, 189.2, 211, 246.5]
/** Inner corner of the lawn behind the pavilion, by the lane. */
const yard: Vec2[] = [
  [-1243.25, -431.4],
  [-1249.75, -404.6],
  [-1268.6, -407.2],
]

// The first word of each wall names its treatment in ../wilberforce.ts.
export default {
  bounds: [-1271, -591, -1174, -337],
  trees: [
    // Heights and places from the survey, front gardens first
    [-1214.3, -499.6, 8.2, 5.4],
    [-1217.2, -487.6, 8.2, 5],
    [-1209.3, -484.6, 14.1, 7, 'Betula'],
    [-1199.3, -482.6, 15, 7.5, 'Betula'],
    [-1209.3, -477.4, 13.8, 6.4, 'Betula'],
    [-1219.6, -459.6, 12.5, 6],
    [-1227.2, -430.8, 14, 9, 'Acer'],
    [-1229.4, -410.4, 6.6, 5],
    [-1223.3, -376.6, 17.4, 11, 'Acer'],
    [-1214.3, -371.2, 14.1, 7.4],
    [-1239, -379.2, 7.8, 5.4],
    [-1240.6, -363.6, 5.7, 4],
    [-1229.6, -346.6, 6.3, 5.4, 'Prunus'],
    [-1204.6, -349.6, 12.4, 9],
    // Gardens behind
    [-1189.3, -545, 5.4, 4, 'Malus'],
    [-1185.2, -519.6, 6, 4, 'Malus'],
    [-1186.3, -480.6, 11, 9],
    [-1190.3, -447.6, 5.9, 5],
    [-1194.3, -389.6, 13.5, 11],
    [-1194.3, -374.6, 14.2, 7.1],
    [-1203.6, -377.6, 11.6, 6],
    [-1202.3, -366.6, 10, 6],
    [-1192.3, -363.6, 6.6, 4],
    // South of the lane to the athletics ground
    [-1256.3, -389.6, 9.5, 7.6],
    [-1264.3, -385.6, 10, 6],
    [-1258.3, -377.6, 8.2, 6.4],
    [-1264.3, -372.6, 7.4, 6],
    [-1268.3, -395, 6.2, 5.3],
  ],
  walls: [
    ...hedges.map(([from, to, height]): [string, Vec2[], number, number] => [
      'hedge-' + Math.round(from),
      from < bend && to > bend
        ? [road(from, -5.7), road(bend, -5.7), road(to, -5.7)]
        : [road(from, -5.7), road(to, -5.7)],
      0.95,
      height,
    ]),
    ...sides.map((s): [string, Vec2[], number, number] => [
      'side-' + Math.round(s),
      [road(s, -6.4), road(s, -40)],
      0.9,
      2,
    ]),
    ['bars-pitch', [road(2, 5.6), road(152.8, 5.6)], 0.08, 1.5],
    ['yard-road', [yard[0], yard[1]], 0.8, 1.6],
    ['yard-lane', [yard[1], yard[2]], 0.8, 1.6],
    ['rails-meadow', [road(199.5, 5.6), road(255, 5.6)], 0.12, 1.15],
  ],
} satisfies PlacePlan
