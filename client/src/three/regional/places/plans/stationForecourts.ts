import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along Station Road from Hills Road, then south of its mapped axis. */
export const road = (s: number, o: number): Vec2 => [
  984 + 0.9735 * s - 0.229 * o,
  998.4 + 0.229 * s + 0.9735 * o,
]
/** Metres north from the glass corner of No. 21 along Tenison Road, then out from its wall. */
export const tenison = (s: number, q: number): Vec2 => [
  1176.7 + 0.2586 * s - 0.966 * q,
  1028.7 - 0.966 * s - 0.2586 * q,
]
export type Block = [name: string, from: number, to: number, near: number, far: number]
const quad = (at: typeof road, [, s, S, o, O]: Block): Quad => [at(s, o), at(S, o), at(S, O), at(s, O)]

/** Raised beds as distances along the road and behind its axis. The footway ends at 8.1 m. */
export const beds: Block[] = [
  ['10-west', 56.2, 62.1, 8.1, 11.3],
  ['10-front', 67.2, 85.2, 8.1, 11.3],
  ['10-east', 94.6, 100.4, 8.1, 11.3],
  ['20-west', 101.4, 113.7, 8.1, 12.6],
  ['20-east', 118.3, 130.4, 8.1, 12.6],
  ['20-tree-west', 105.5, 108.5, 14.4, 16.8],
  ['20-tree-east', 123.6, 126.6, 14.4, 16.8],
  ['drive', 139.6, 142.4, 8.1, 17.6],
  ['22-west', 143.4, 155.6, 8.1, 12.4],
  ['22-east', 160.1, 172.3, 8.1, 12.4],
]
/** Benches with their backs to the road, by their middles. */
export const benches: Vec2[] = [
  [103.4, 13.4],
  [110.8, 13.4],
  [121.2, 13.4],
  [128.6, 13.4],
  [150.8, 13.2],
  [164.6, 13.2],
]
/** Rows of cycle hoops, one metre apart. */
export const hoops: Block[] = [
  ['10', 70.5, 76.5, 14.6, 15.4],
  ['20-west', 107.6, 111.6, 18, 18.8],
  ['20-east', 120.4, 124.4, 18, 18.8],
  ['22', 163.6, 168.6, 16.4, 17.2],
]
export const westHoops: Block[] = [
  ['21-south', 9, 17, 2.4, 3.2],
  ['21-north', 33, 41, 2.4, 3.2],
]
export const planters: Block[] = [
  ['planter-1', 1.2, 2.8, 2, 2.7],
  ['planter-2', 4.4, 6, 2, 2.7],
  ['planter-3', 17.6, 19.2, 1.8, 2.5],
  ['planter-4', 31, 32.6, 1.8, 2.5],
]
export const totems: [s: number, o: number, alongRoad: boolean][] = [
  [67.75, 9.5, false],
  [150.2, 12.75, true],
]
/** Ramp between Nos 20 and 22. The walk has no floor below ground, so it is closed. */
export const ramp: Block = ['ramp', 132, 138.4, 28, 50]
export const cabinet: Vec2 = [1160.4, 1016.6]
/** Slim white columns with lit heads, then the bollards before each door, along the road and behind its axis. */
export const columns: Vec2[] = [
  [61.9, 13.4],
  [67.4, 13.4],
  [78, 14],
  [102, 16.6],
  [113.2, 16.9],
  [118.9, 16.9],
  [130, 16.6],
  [144.2, 15.4],
  [155.2, 15.6],
  [160.5, 15.6],
  [171.4, 15.4],
]
export const bollards: Vec2[] = [
  [62.8, 16.2],
  [66.9, 16.2],
  [114.1, 18.6],
  [117.9, 18.6],
  [156, 17.4],
  [159.6, 17.4],
]
/** Street lamps at the back of the west footway of Tenison Road. */
export const lamps: Vec2[] = [
  [1161.3, 1012],
  [1168.8, 980.6],
]
export const hedgeLine: Vec2[] = [road(174.2, 9.4), road(174.2, 22)]

export default {
  bounds: [1030, 941, 1218, 1092],
  trees: [
    // No. 10
    [1040.2, 1024.5, 5.6, 2.6, 'Carpinus'],
    [1049.5, 1023.2, 6, 2.8, 'Carpinus'],
    [1055.5, 1024.5, 5.2, 2.5, 'Carpinus'],
    [1062, 1026.1, 5.8, 2.8, 'Carpinus'],
    // No. 20
    [1084.6, 1038.1, 6.5, 3.2, 'Carpinus'],
    [1090.3, 1039.5, 5, 2.4, 'Carpinus'],
    [1096.5, 1040.9, 5, 2.4, 'Carpinus'],
    [1102.2, 1042.3, 6.4, 3.2, 'Carpinus'],
    // No. 22
    [1125.6, 1046.5, 6.2, 3, 'Acer'],
    [1131.3, 1047.9, 6.6, 3.2, 'Acer'],
    [1137.5, 1049.3, 5.4, 2.6, 'Acer'],
    [1143.2, 1050.7, 5.8, 2.8, 'Acer'],
    // No. 21, beside Tenison Road
    [1172.6, 1021, 6, 3, 'Carpinus'],
    [1176.2, 1006.5, 6.2, 3, 'Carpinus'],
    [1179.8, 992, 5.8, 2.8, 'Carpinus'],
  ],
  walls: [['hedge', hedgeLine, 1.3, 2]],
  solids: [
    ...beds.map((bed): [string, Quad, number] => ['bed-' + bed[0], quad(road, bed), 0.9]),
    ...benches.map(([s, o], i): [string, Quad, number] => [
      'bench-' + i,
      quad(road, ['', s - 1.2, s + 1.2, o - 0.3, o + 0.35]),
      0.85,
    ]),
    ...hoops.map((row): [string, Quad, number] => ['hoops-' + row[0], quad(road, row), 0.8]),
    ...westHoops.map((row): [string, Quad, number] => ['hoops-' + row[0], quad(tenison, row), 0.8]),
    ...planters.map((box): [string, Quad, number] => [box[0], quad(tenison, box), 0.8]),
    ...[...columns, ...bollards].map(([s, o], i): [string, Quad, number] => [
      'post-' + i,
      quad(road, ['', s - 0.09, s + 0.09, o - 0.09, o + 0.09]),
      i < columns.length ? 2.5 : 1,
    ]),
    ...lamps.map(([x, z], i): [string, Quad, number] => [
      'lamp-' + i,
      [
        [x - 0.1, z - 0.1],
        [x + 0.1, z - 0.1],
        [x + 0.1, z + 0.1],
        [x - 0.1, z + 0.1],
      ],
      3,
    ]),
    ['ramp', quad(road, ramp), 1.1],
    ['totem', quad(road, ['', 149.9, 150.5, 12.45, 13.05]), 2.4],
    [
      'cabinet',
      [
        [1159.9, 1016],
        [1160.75, 1016.2],
        [1160.45, 1017.35],
        [1159.6, 1017.15],
      ],
      1.3,
    ],
    // Parts of the buildings that stand beyond their mapped outlines
    [
      'core-10',
      [
        [1035.78, 1037.28],
        [1033.64, 1036.77],
        [1030.27, 1051.08],
        [1032.41, 1051.59],
      ],
      18,
    ],
    ['portal-south', quad(tenison, ['', 20.9, 21.9, 0, 0.9]), 7],
    ['portal-north', quad(tenison, ['', 28.7, 29.7, 0, 0.9]), 7],
  ],
} satisfies PlacePlan
