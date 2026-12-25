import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// ../stationVillas.ts records the evidence.

/** Corners of a line or an outline from a plain list: x, z, x, z and so on. */
export const pairs = (list: number[]) => list.flatMap((x, i): Vec2[] => (i % 2 ? [] : [[x, list[i + 1]]]))

/** All the villas stand square to the road, which runs at this yaw. */
export const turn = -0.231
const c = Math.cos(turn),
  s = Math.sin(turn)
/** Metres along the road and towards it, from a corner on the map. */
export const spot = ([x, z]: Vec2, u: number, v: number): Vec2 => [x + c * u + s * v, z - s * u + c * v]
/** Metres along the axis of Station Road and south of it. */
export const road = (u: number, v: number) => spot([984, 998.4], u, v)
/** Front left corner of each building, from the road. */
export const corners = {
  w134809477: [968.7, 969],
  w134809479: [984.4, 976],
  w134809483: [1004.8, 975.9],
  w134809482: [1024.3, 985.5],
  w134809485: [1045.7, 990.7],
  w134809484: [1066.7, 993.4],
  w134809480: [1087.2, 998.7],
  w134809481: [1104.3, 1003.5],
  w134809476: [1126.4, 1009.2],
  w134809478: [1143.4, 1010.2],
} satisfies Record<string, Vec2>
type Villa = keyof typeof corners
type Solid = NonNullable<PlacePlan['solids']>[number]
/** Bays, steps and porches in front of the mapped walls. */
const block = (id: Villa, name: string, [u, U]: Vec2, [v, V]: Vec2, height = 4): Solid => [
  id + '-' + name,
  [spot(corners[id], u, v), spot(corners[id], U, v), spot(corners[id], U, V), spot(corners[id], u, V)],
  height,
]

/** The concrete wall, from west to east, then the brick length up Tenison Road. */
export const concrete: Vec2[][] = [
  pairs([974.5, 978, 973, 989, 976, 988.9, 1012.9, 997.5]),
  pairs([1020.2, 983, 1017.4, 998.6, 1036.7, 1003.1]),
  [
    [1041, 1004.1],
    [1146, 1028.75],
  ],
]
export const corner: Vec2[] = [
  [1152.8, 1024.7],
  [1156.6, 1025.2],
]
export const tenison: Vec2[] = pairs([1157.5, 1025.6, 1158.2, 1022.8, 1160.3, 1014])
export const brick: Vec2[] = pairs([1160.3, 1014, 1163.8, 999.4, 1168.5, 980, 1171.2, 968.5])
/** The private path behind it needs a clear width of about 3.5 m between this fence and the shrubs opposite. */
export const fence: Vec2[] = pairs([
  979.5, 949.6, 1066, 950.2, 1082, 953.2, 1094, 953.2, 1102.2, 956.1, 1107.3, 960.5, 1126.4, 965.4, 1170.6,
  968.4,
])
/** Evergreen belts behind the wall, with their depth and height. Each has its leafy side on the right. */
export const belts: [line: Vec2[], depth: number, height: number][] = [
  [[road(24, -11.2), road(-5, -11.4)], 2.6, 2.1],
  [[road(50, -9.6), road(35, -9.6)], 1.2, 1],
  [[road(97, -11.2), road(60, -11.2)], 2.4, 1.9],
  [[road(128, -11), road(97.5, -11)], 2, 1.5],
  [[road(161.5, -11.2), road(129, -11.2)], 2.6, 2.3],
  // Shrubs along the back fence.
  [
    [
      [981, 951.3],
      [1064, 951.9],
    ],
    1.4,
    1.6,
  ],
  [
    [
      [1109, 962.4],
      [1126, 966.6],
    ],
    1.4,
    1.6,
  ],
  [
    [
      [1127.5, 966.8],
      [1168, 970],
    ],
    1.4,
    1.8,
  ],
]
/** Timber rails between the drive and the steps of Nos 9 to 15. */
export const rails: Vec2[][] = [
  [road(-4.6, -18.6), road(-0.4, -18.6)],
  [road(3.9, -18.6), road(14.4, -18.6)],
  [road(17.8, -18.6), road(27.2, -18.6)],
]
/** Clipped hedge in front of No. 25. */
export const hedges: Vec2[][] = [[spot(corners.w134809481, 5.9, 0.75), spot(corners.w134809481, 11.2, 0.75)]]
/** Station, offset, turn from the line of the drive and paint. */
export const cars: [u: number, v: number, turn: number, paint: number][] = [
  [46, -12.4, Math.PI / 2, 6],
  [78.8, -20.5, 0, 1],
  [141.4, -20.2, -Math.PI / 2, 4],
]
const carSolid = ([u, v, yaw]: (typeof cars)[number], i: number): Solid => {
  const [a, b] = yaw ? [2.2, 0.95] : [0.95, 2.2]
  return ['car-' + i, [road(u - a, v - b), road(u + a, v - b), road(u + a, v + b), road(u - a, v + b)], 1.4]
}

export default {
  homes: Object.keys(corners),
  ways: ['w1159704444', 'w134921533'],
  bounds: [956, 949, 1172, 1032],
  walls: [
    ...concrete.map((line, i): [string, Vec2[], number, number] => ['wall-' + i, line, 0.32, 1.4]),
    ['corner', corner, 0.32, 1.3],
    ['tenison', tenison, 0.32, 1.7],
    ['brick', brick, 0.3, 1.9],
    ['fence', fence, 0.12, 1.8],
    ...belts.map(([line, depth, height], i): [string, Vec2[], number, number] => [
      'belt-' + i,
      line,
      depth,
      height,
    ]),
    ...rails.map((line, i): [string, Vec2[], number, number] => ['rail-' + i, line, 0.12, 0.55]),
    ...hedges.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 0.8, 1.1]),
    [
      'railings',
      [
        [0.2, 1.3],
        [6.1, 1.3],
      ].map(([u, v]) => spot(corners.w134809482, u, v)),
      0.1,
      1.1,
    ],
  ],
  solids: [
    block('w134809479', 'bay-west', [0.8, 3.5], [0, 0.65]),
    block('w134809479', 'bay-east', [9.5, 12.2], [0, 0.65]),
    block('w134809479', 'steps', [4.8, 8.2], [-0.3, 1.6], 1.4),
    block('w134809483', 'bay-west', [3.1, 6], [4.35, 5.05]),
    block('w134809483', 'bay-east', [8.15, 11.05], [4.35, 5.05]),
    block('w134809483', 'steps-west', [0.2, 1.95], [0, 2.3], 1.4),
    block('w134809483', 'steps-east', [12.4, 14.4], [0.35, 2.6], 1.4),
    block('w134809482', 'bay-west', [2.1, 4.9], [0, 0.75]),
    block('w134809482', 'bay-east', [10.8, 13], [0, 0.45]),
    block('w134809482', 'steps', [6.2, 8.8], [0, 2.6], 1.4),
    block('w134809485', 'bay', [1.4, 4.4], [0, 0.75]),
    block('w134809485', 'verandah', [9.3, 14.8], [-2.8, -1.2], 3),
    block('w134809484', 'bay', [1.6, 4.2], [0, 0.75]),
    block('w134809480', 'bay-west', [1, 4.2], [0, 0.8]),
    block('w134809480', 'bay-east', [7.4, 9.9], [2.08, 2.78]),
    block('w134809480', 'steps', [4.3, 5.9], [0, 1.6], 1.2),
    block('w134809481', 'bay', [1.4, 3.8], [0, 0.7]),
    block('w134809481', 'porch', [11.4, 13.4], [-5.2, -2.6], 3),
    block('w134809481', 'steps', [11.4, 13.4], [-2.6, -1], 1.2),
    block('w134809476', 'bay', [6.6, 11.6], [-1.32, -0.75]),
    block('w134809476', 'steps', [4.75, 6.6], [-1.32, 0.4], 1.2),
    block('w134809478', 'porch', [5.9, 8.25], [0.1, 1.9], 5),
    block('w134809478', 'steps', [6, 8], [1.9, 4], 1.2),
    block('w134809478', 'bay', [9.9, 12.4], [3.08, 3.7]),
    block('w134809478', 'verandah', [0.1, 5.8], [0.1, 1.5], 3),
    block('w134809478', 'shed', [13.8, 15.6], [-8.2, -2.4], 2.6),
    ...cars.map(carSolid),
  ],
  trees: [
    // The avenue. Its drawn crowns have open edges, so a fifth more than the survey lets them meet.
    [982.2, 989.2, 18.9, 9.6, 'Tilia'],
    [986.7, 990.2, 19.5, 8.4, 'Tilia'],
    [993.2, 991.9, 18, 7.8, 'Tilia'],
    [996.5, 992.6, 17.7, 7.2, 'Tilia'],
    [999.6, 993.2, 17.7, 7.2, 'Tilia'],
    [1003.7, 994.1, 15, 7.2, 'Tilia'],
    [1010.9, 995.9, 13, 7.2, 'Tilia'],
    [1026.3, 999.4, 9, 6, 'Tilia'],
    [1035.7, 1001.6, 12.6, 6, 'Tilia'],
    [1043.3, 1003.4, 11.1, 6, 'Tilia'],
    [1047.7, 1004.4, 12.2, 6, 'Tilia'],
    [1059.3, 1007.2, 17.9, 8.4, 'Tilia'],
    [1063.8, 1008.2, 18.3, 10.2, 'Tilia'],
    [1072.3, 1010.2, 16.6, 8.4, 'Tilia'],
    [1078.8, 1011.8, 19.8, 9.6, 'Tilia'],
    [1091.6, 1014.8, 13.9, 8.4, 'Tilia'],
    [1099.9, 1016.7, 17.1, 7.2, 'Tilia'],
    [1104.1, 1017.7, 15.9, 7.6, 'Tilia'],
    [1108.5, 1018.7, 15.8, 6.6, 'Tilia'],
    [1112.3, 1019.6, 16.8, 6, 'Tilia'],
    [1120.3, 1021.5, 15.8, 10.8, 'Tilia'],
    [1137.3, 1025.5, 16.5, 7.8, 'Tilia'],
    [1143.3, 1026.8, 15.5, 7.2, 'Tilia'],
    // Gardens
    [975.6, 983.4, 14.9, 6],
    [976.3, 976, 17.4, 7],
    [977, 967, 13.9, 6],
    [983, 955.5, 14.3, 8.5],
    [994.5, 951.4, 13.5, 8],
    [994.5, 961.2, 14.1, 7],
    [1002.2, 978.2, 17.1, 8],
    [1003, 966.4, 12.7, 5],
    [1021.5, 989, 10.9, 9],
    [1028.6, 953.5, 13.9, 8],
    [1033, 954.5, 14.3, 6.5],
    [1043.3, 963.3, 17.3, 6],
    [1048, 967, 14.7, 11],
    [1067.5, 970, 15.2, 11],
    [1072.3, 954.4, 14.1, 9],
    [1075, 963.5, 15.8, 11],
    [1056.5, 982.8, 9.1, 3],
    [1087.5, 982.5, 11.7, 9],
    [1090.5, 969, 12.9, 8],
    [1107.2, 984.5, 13.9, 9],
    [1108, 974, 11.3, 8],
    [1120, 1000.4, 15.6, 4],
    [1125.3, 995, 18.7, 8.5],
    [1126, 986.5, 17.1, 12],
    [1119, 963.9, 12.5, 8],
    [1134.6, 1013.2, 12, 3.5, 'Cupressus'],
    [1143.6, 994, 23.1, 7],
    [1147.4, 992.6, 22.1, 7.5],
    [1145.2, 999.5, 22.1, 7],
    [1148.3, 979, 14.8, 5],
    [1150.8, 964, 16.3, 13],
    [1155.8, 973, 13.6, 8],
    [1160, 975.8, 12.1, 8],
    [1161.2, 1006, 8.6, 4],
  ],
} satisfies PlacePlan
