import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const cm = (n: number) => Math.round(n * 100) / 100
/** Metres north from Herschel Road along Sylvester Road, then metres to the east of its middle. */
export const sylvester = (s: number, r: number): Vec2 => [
  cm(-1111.2 + 0.2256 * s + 0.974 * r),
  cm(-82.2 - 0.974 * s + 0.2256 * r),
]
/** Metres east from Sylvester Road along Herschel Road, then metres to the north of its middle. */
export const herschel = (s: number, r: number): Vec2 => [
  cm(-1111.2 + 0.978 * s + 0.2081 * r),
  cm(-82.2 + 0.2081 * s - 0.978 * r),
]
/** Hedges round the garden of the institute, then along the north side of Herschel Road. */
export const hedges: [line: Vec2[], height: number][] = [
  [[sylvester(29.5, 5.6), sylvester(9, 5.6), herschel(9, 5.8), herschel(65, 5.8)], 1.9],
  [[sylvester(36.5, 5.6), sylvester(50, 5.6)], 1.7],
  [[herschel(75, 5.8), herschel(170, 5.8)], 2],
]
export const bust: Vec2 = [-1093, -110.9]

export default {
  bounds: [-1105, -132, -942, -52],
  // Heights and places from the survey of December 2019.
  trees: [
    [-1094.4, -130.4, 8.7, 4.5],
    [-1096.3, -119.6, 10.2, 5],
    [-1099.4, -107.4, 7.3, 4.5],
    [-1072.8, -93.5, 8, 5],
    [-1058.8, -93, 14.3, 6],
    [-1065.3, -91, 10.6, 6],
    [-1079, -83.4, 12.3, 6],
    [-1065.8, -78.6, 11.1, 5.5],
    [-1046.3, -76, 6.5, 6],
    [-1051.8, -75.9, 6.4, 6],
    // Beyond the drive, along the north side of Herschel Road and behind it.
    [-1037.4, -80.6, 16.1, 7],
    [-1024.3, -82.5, 5.9, 7],
    [-1032.8, -72, 11.1, 7],
    [-1025.3, -69.5, 10, 5],
    [-1020.7, -68.5, 11.4, 5],
    [-1013.3, -67.4, 13.5, 6],
    [-1007.8, -71.5, 14.2, 6],
    [-1003.3, -65.4, 15.4, 6.5],
    [-998.8, -70, 13.2, 6],
    [-992.8, -66, 14.1, 7.5],
    [-986.3, -65, 17.4, 7.5],
    [-993.8, -77, 22.3, 9],
    [-980.3, -69, 16.8, 9],
    [-979.8, -76.5, 20.1, 8.5],
    [-974.3, -78, 7.4, 5.5],
    [-976.3, -59, 8.3, 6],
    [-958.8, -65, 6, 4],
    [-956.3, -57, 17.7, 7.5],
    [-946.3, -55.5, 15.1, 7],
    // South side of the road and round the garages.
    [-1108.8, -71.5, 19.8, 10],
    [-1096.8, -69.5, 10.4, 6],
    [-1068.8, -64.4, 10.9, 5],
    [-1043.8, -59, 15.9, 6.5],
    [-1034.8, -58, 7.2, 4.5],
    [-1054.8, -55, 12.7, 9],
    [-1046.8, -53, 7.3, 6.5],
    [-972.6, -47, 14.6, 5.5],
    [-977.3, -46.5, 21.1, 8],
    [-1114.3, -95.5, 22.5, 11],
    [-1122.8, -103, 8.8, 7],
    [-1130.8, -96, 8.4, 5],
    [-1123.3, -78.4, 13.5, 5.5],
    [-1140.8, -75.5, 11, 6],
    [-1147.4, -78.5, 10.4, 5],
    [-1154.2, -93.2, 13.7, 6],
    [-1163.8, -102, 8.7, 7],
    [-1145.3, -100.5, 9.2, 5],
  ],
  walls: hedges.map(([line, height], i): [string, Vec2[], number, number] => ['hedge-' + i, line, 0.9, height]),
  solids: [
    [
      'bust',
      [
        [bust[0] - 0.28, bust[1] - 0.28],
        [bust[0] - 0.28, bust[1] + 0.28],
        [bust[0] + 0.28, bust[1] + 0.28],
        [bust[0] + 0.28, bust[1] - 0.28],
      ],
      1.8,
    ],
  ],
} satisfies PlacePlan
