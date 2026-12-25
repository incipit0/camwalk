import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
export const turned =
  ([x, z]: Vec2, degrees: number) =>
  (u: number, v: number): Vec2 => {
    const t = (degrees * Math.PI) / 180
    return [x + u * Math.cos(t) - v * Math.sin(t), z + u * Math.sin(t) + v * Math.cos(t)]
  }
/** Metres east and south of the middle of the gateway, along the railings. */
export const gate = turned([-1134.5, 640.1], 9.8)
/** Railings of the front court, open where the paths pass at either end. */
export const railings: Vec2[][] = [
  [gate(-12.4, 0), gate(-2.05, 0)],
  [gate(2.05, 0), gate(11.7, 0)],
]
export const piers = [gate(-1.72, 0), gate(1.72, 0)]
/** Middle of the turning circle. */
export const flag: Vec2 = [-1136.2, 648.8]
/** Yew along the drive, open at the car park. */
export const yews: Vec2[][] = [
  [
    [-1145.7, 684],
    [-1144.2, 675.5],
  ],
  [
    [-1143.6, 671.8],
    [-1141.3, 658.4],
  ],
  [
    [-1139.3, 683],
    [-1138.4, 677.6],
  ],
  [
    [-1136.8, 668.6],
    [-1134.9, 657.2],
  ],
]
export const seats: [at: Vec2, turn: number][] = [
  [[-1126.4, 629.2], 190],
  [[-1141.4, 626.7], 190],
]
const square = ([x, z]: Vec2, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

// Heights and crowns are read from the first echo of the Environment Agency lidar of
// December 2019, 2 m west of where it shows them, as for the buildings. Some trunks stand
// up to 2.8 m aside, clear of walls and paths. Hornbeams beside the drive:
// https://www.parksandgardens.org/places/wolfson-college-cambridge
// The other kinds are not known.
export default {
  bounds: [-1149, 624, -1120, 686],
  walls: [
    ...railings.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['railings' + i, line, 0.12, 1.6]),
    ...yews.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['yew' + i, line, 0.9, 1.7]),
  ],
  solids: [
    ...piers.map((at, i): NonNullable<PlacePlan['solids']>[number] => ['pier' + i, square(at, 0.33), 2.8]),
    ['flag', square(flag, 0.9), 1],
    ...seats.map(([at], i): NonNullable<PlacePlan['solids']>[number] => ['seat' + i, square(at, 0.6), 0.9]),
  ],
  trees: [
    [-1191.8, 538.2, 21, 12],
    [-1147.8, 538.2, 20.1, 14],
    [-1227.8, 546.8, 7.7, 9],
    [-1224.7, 558.3, 15.4, 6],
    [-1218.8, 546.8, 13.2, 7],
    [-1209.8, 540.8, 24.5, 9.5],
    [-1186.8, 581.2, 10.2, 11],
    [-1182.8, 548.2, 10.4, 6.5],
    [-1156.8, 549.8, 17.1, 10.5],
    [-1149.8, 556.8, 13.2, 6],
    [-1134.8, 547.8, 26, 14],
    [-1113.2, 564.2, 20.4, 14],
    [-1095.2, 562.8, 18.7, 10],
    [-1079.8, 565.8, 16.1, 8.5],
    [-1068.8, 560.6, 17.5, 13],
    [-1019.2, 551.8, 17, 14],
    [-1015.2, 577.8, 9.7, 8],
    [-1009.8, 583.8, 9, 6],
    [-1004.2, 574.2, 12.3, 10],
    [-1000.8, 566.8, 7.8, 7.5],
    [-1000.2, 545.8, 7.3, 6.5],
    [-990.2, 581.2, 11.7, 6],
    [-990.2, 568.2, 8.5, 11],
    [-985.2, 561.2, 8.1, 9],
    [-983.8, 542.2, 10.4, 8.5],
    [-941.8, 574, 11.9, 5],
    [-1221.7, 620.9, 19.2, 11],
    [-1200.8, 602.8, 22, 9],
    [-1141.2, 620.8, 7.3, 5.5],
    [-1138.2, 617.2, 8.1, 6],
    [-1110.8, 615.8, 10.1, 10],
    [-1098.8, 619.8, 12.1, 12],
    [-1042.8, 624.2, 9.1, 6],
    [-1040.2, 618.2, 6.1, 9],
    [-1017.2, 602.8, 6.8, 8],
    [-1016.2, 591.2, 8.5, 6.5],
    [-1000.2, 586.2, 13.3, 9],
    [-994.2, 587.2, 13.5, 6],
    [-965.2, 625.2, 12.1, 6],
    [-953.2, 592.8, 12.7, 10],
    [-1216.8, 649.2, 12.6, 9.5],
    [-1192.2, 671.8, 20, 14],
    [-1186.2, 653.2, 22.4, 14],
    [-1178.5, 667.1, 13.6, 5.5],
    [-1173.2, 634.6, 13.1, 5],
    [-1166.2, 654.2, 22.3, 14],
    [-1154.8, 634.2, 17.8, 14],
    [-1152.2, 652.8, 12.7, 8.5, 'Carpinus'],
    [-1144.2, 663.8, 13.9, 12.5, 'Carpinus'],
    [-1131.8, 657.8, 10.7, 9, 'Carpinus'],
    [-1128.2, 669.2, 15.5, 8, 'Carpinus'],
    [-1122.8, 654.8, 12.6, 8.5, 'Carpinus'],
    [-1103.8, 663.8, 16.8, 9],
    [-1099.8, 656.8, 11.4, 7],
    [-1097.8, 669.2, 12.7, 10.5],
    [-1089.8, 665.8, 13.2, 7],
    [-1089, 654.8, 14, 12],
    [-1085.2, 673.2, 12.2, 8],
    [-1081.2, 647.8, 9.8, 8.5],
    [-1077.8, 630.2, 8.4, 9],
    [-1061.8, 650.8, 18, 11],
    [-1041.2, 633.2, 13.8, 9],
    [-1031.8, 640.2, 13.4, 10],
    [-994.8, 637.8, 18.5, 11],
    [-970.8, 638.8, 17.1, 14],
    [-959.2, 661.2, 7.3, 8],
    [-950.2, 668.2, 7.7, 9.5],
    [-947.2, 656.2, 5.1, 9.5],
    [-942.2, 645.8, 7.9, 5],
    [-1227.8, 676.2, 27.2, 8.5],
    [-1214.2, 680.8, 16.4, 11.5],
    [-1193.8, 683.8, 21.5, 12],
    [-1180.2, 676.3, 14.4, 6],
    [-1150.2, 683.2, 11.1, 5],
    [-1135.1, 677.6, 10.6, 7, 'Carpinus'],
    [-1091.2, 676.8, 7.1, 6],
    [-1075.2, 678.8, 11, 11],
    [-968.2, 676.2, 10.7, 6],
    [-963.2, 680.2, 13.4, 7],
    [-951.8, 678.2, 13.3, 14],
  ],
} satisfies PlacePlan
