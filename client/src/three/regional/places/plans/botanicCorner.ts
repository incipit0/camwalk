import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
type Solid = [name: string, outline: Quad, height: number]

/** Metres south along Hills Road from Claremont, then west of its mapped axis. */
export const road = (s: number, o: number): Vec2 => [
  915.3 + 0.483 * s - 0.8756 * o,
  954.9 + 0.8756 * s + 0.483 * o,
]
/** Metres north along the front of No. 90 from its south corner, then out towards the road. */
export const ninety = (u: number, v: number): Vec2 => [
  909.8 - 0.4551 * u + 0.8905 * v,
  976.2 - 0.8905 * u - 0.4551 * v,
]
/** A point u metres right and v metres behind the front of a thing that faces local +Z. */
export const local = ([x, z]: Vec2, yaw: number, u: number, v: number): Vec2 => [
  x + u * Math.cos(yaw) - v * Math.sin(yaw),
  z - u * Math.sin(yaw) - v * Math.cos(yaw),
]

/** Kerbs of the junction. Both start where the standard pavement drops, and end at Station Road's. */
export const eastKerb: Vec2[] = [
  road(23.4, -4),
  [932.9, 978.55],
  [934.6, 980.4],
  [936.8, 982.3],
  [940, 984.7],
  [944, 985.85],
]
export const westKerb: Vec2[] = [
  road(23.4, 4),
  [925.9, 982.4],
  [926.7, 985.5],
  [927.9, 988.4],
  [929.8, 992.4],
  [933.1, 997.4],
  [936.2, 1002.5],
  [939.9, 1007.2],
  [943.5, 1011.9],
  [945.5, 1014.1],
  [950, 1021],
]
export const island: Vec2[] = [
  [937.2, 995],
  [942.8, 997.1],
  [945.3, 1000.3],
  [946.6, 1005.3],
  [949, 1011.8],
  [948.3, 1012.2],
  [944.4, 1008.3],
  [940, 1000.7],
  [937.2, 997.1],
]
export const wedge: Vec2[] = [
  [940, 988.6],
  [942.7, 989.4],
  [941.8, 990.2],
]
export const guardRail: Vec2[] = [
  road(23.9, -4.32),
  [933.15, 978.3],
  [934.8, 980.15],
  [937, 982.05],
  [940.1, 984.4],
  [944.05, 985.5],
]
/** Position, and the point that the lights face. */
export const signals: [at: Vec2, to: Vec2][] = [
  [
    [935.6, 1002],
    [944, 1016],
  ],
  [
    [926.7, 987.2],
    [935, 1000],
  ],
  [
    [939.6, 996.9],
    [932, 982],
  ],
  [
    [946.4, 1007.4],
    [954, 1020],
  ],
  [
    [934.7, 979.5],
    [925, 966],
  ],
]
export const bollards: Vec2[] = [
  [938.1, 996],
  [947.7, 1010.6],
]
export const fingerpost: Vec2 = [941.5, 984.55]
export const lamps: [at: Vec2, yaw: number][] = [
  [[922.6, 991.2], 1.12],
  [[946.5, 1019.6], 0.98],
]

/** The Homecoming. Its long side runs along the road, with the soldier walking north. */
export const memorial = { at: [917.95, 986.9] as Vec2, yaw: Math.PI - 0.05, w: 2.2, d: 3.3 }
/** Railings of the garden, north of the gate and then south of it. */
export const northRail: Vec2[] = [
  [909.95, 976.35],
  [913.5, 977.2],
  [915, 980.3],
]
export const southRail: Vec2[] = [
  [916.4, 982.5],
  [915.6, 984.6],
  [915.3, 989.5],
  [916.8, 992.6],
  [917.1, 996.9],
  [917.9, 1001],
  [919.9, 1005.9],
  [924.2, 1011.9],
  [930.9, 1018.5],
  [925.9, 1023.7],
]
/** Leaves of the open gate, from hinge to tip inside the garden. */
export const leaves: Vec2[][] = [
  [
    [915, 980.3],
    [913.9, 981],
  ],
  [
    [916.4, 982.5],
    [915.3, 983.2],
  ],
]
export const bench: Vec2[] = [
  [918.7, 996.9],
  [919.3, 1000.3],
  [920.3, 1003.3],
  [921.7, 1006.2],
]
export const milestone: Vec2 = [926, 1012.4]
export const banner: Vec2 = [913, 978.4]
export const notice: Vec2 = [912.4, 980.2]
export const bins: Vec2[] = [
  [917.4, 991.4],
  [917.55, 992.4],
]

/** Shrubs inside the railings, thickest where they hide the garden from the road. */
export const thickets: [line: Vec2[], depth: number, height: number][] = [
  [
    [
      [914, 989.8],
      [915.4, 993],
      [915.8, 997.1],
      [916.7, 1001.5],
      [918.5, 1006.4],
    ],
    1.7,
    2.4,
  ],
  [
    [
      [922.6, 1012.6],
      [928.8, 1018.6],
      [924.4, 1022.6],
    ],
    1.6,
    2.5,
  ],
  [
    [
      [913.4, 1008.5],
      [917.4, 1015.4],
      [915.6, 1022],
    ],
    2.6,
    3,
  ],
]
export const roadHedge: Vec2[] = [ninety(0.2, 5.1), ninety(3.4, 5.1)]
export const yew: Vec2[] = [
  [797.8, 995],
  [822, 991.5],
  [862, 985.5],
]
/** Clipped hedge between the car park and the garden, then the planted bed by the blade. */
export const parkHedge: Vec2[] = [
  [906.2, 1033.8],
  [899.9, 1055.2],
  [901, 1077.6],
]
export const bed: Vec2[] = [
  [957.6, 1035.6],
  [963.2, 1042],
  [958.5, 1046],
  [953.7, 1041],
]
export const boxHedge: Vec2[] = [
  [932.6, 1017.6],
  [935.6, 1020.6],
]
export const hoops: Vec2[] = Array.from({ length: 5 }, (_, i) => [937.3 + i * 1.1, 1020 + i * 0.28])
export const shelter = { at: [907, 1051] as Vec2, yaw: Math.PI / 2 + 0.36, w: 10, d: 3.8 }

/** Rows of bays 2.4 m wide: the left front corner, the way that parked noses face, and the count. */
export const bays: [front: Vec2, yaw: number, n: number][] = [
  [[945.6, 1044.5], 3.32, 7],
  [[919.9, 1063.6], 5.735, 7],
]
export const cars: [row: number, bay: number, paint: number][] = [
  [0, 0, 0],
  [0, 3, 6],
  [1, 1, 2],
  [1, 2, 0],
  [1, 5, 4],
]
export const spot = ([row, bay]: readonly number[]): Vec2 => {
  const [front, yaw] = bays[row]
  return local(front, yaw, (bay + 0.5) * 2.4, 2.5)
}

/** Brick walls of the yard behind the shops. */
export const yard: Vec2[][] = [
  [
    [931.6, 952],
    [943.9, 948.95],
  ],
  [
    [947, 954.6],
    [948.6, 975.4],
  ],
]

const square = (at: Vec2, yaw: number, w: number, d = w): Quad => [
  local(at, yaw, -w / 2, -d / 2),
  local(at, yaw, w / 2, -d / 2),
  local(at, yaw, w / 2, d / 2),
  local(at, yaw, -w / 2, d / 2),
]
const post = (name: string, at: Vec2, w: number, height = 3): Solid => [name, square(at, 0, w), height]

const ways = ['w1002837771', 'w903238227', 'w4040899', 'w1541012993', 'w3128574']
export default {
  bounds: [796, 947, 967, 1080],
  homes: ['w134808006', 'w134808011', 'w134808010', 'w134808007', 'w407494963', 'w507285161', 'w141329843'],
  // The walk along the shops passes between their fronts and the guard rail.
  ways: [...ways, 'w1421962049', 'w1472002913'],
  // The surveyed kerbs of the junction lie outside these lanes.
  unraised: ways,
  trees: [
    [901.1, 989, 15, 8, 'Cupressus nootkatensis'],
    [893.1, 994.6, 12.5, 8, 'Taxus'],
    [907.9, 1003.6, 11, 8],
    [912.9, 995.7, 6, 4],
    [920.7, 1009.3, 17, 12, 'Fagus'],
    [910.7, 1014, 6, 8],
    [875.7, 1007.9, 6, 8],
    [887, 1016.4, 11, 12],
    [897.9, 1024.5, 16, 14],
    [883.6, 1030, 11, 13],
    [889.3, 1043.6, 16, 16],
    [873.3, 1044.3, 14, 10, 'Taxus'],
    [898.6, 1055.7, 12, 14],
    [833.6, 1058.6, 16, 10],
    [814, 1064, 11, 11],
    [895.7, 1075.7, 17, 16],
    [939.7, 1014.6, 6.5, 4.6],
  ],
  walls: [
    ['guard-rail', guardRail, 0.1, 1.05],
    ['north-rail', northRail, 0.12, 1.8],
    ['south-rail', southRail, 0.12, 1.8],
    ...leaves.map((line, i): [string, Vec2[], number, number] => ['leaf-' + i, line, 0.1, 1.8]),
    ['bench', bench, 0.55, 0.5],
    ...thickets.map(([line, depth, height], i): [string, Vec2[], number, number] => [
      'shrubs-' + i,
      line,
      depth,
      height,
    ]),
    ['road-hedge', roadHedge, 0.8, 1],
    ['yew', yew, 1.6, 5.5],
    ['park-hedge', parkHedge, 0.9, 1.7],
    ['box', boxHedge, 0.6, 0.7],
    ...yard.map((line, i): [string, Vec2[], number, number] => ['yard-' + i, line, 0.24, 1.8]),
  ],
  solids: [
    ['memorial', square(memorial.at, memorial.yaw, memorial.w, memorial.d), 4],
    ['steps', [ninety(0, 0), ninety(0, 5.4), ninety(14.7, 5.4), ninety(14.7, 0)], 2],
    ['shelter', square(shelter.at, shelter.yaw, shelter.w, shelter.d), 2.8],
    ['bed', [bed[0], bed[1], bed[2], bed[3]], 1.2],
    ['milestone', square(milestone, 0.6, 0.45, 0.3), 0.9],
    ['notice', square(notice, 0.9, 1, 0.2), 2],
    post('banner', banner, 0.16),
    ...bins.map((p, i) => post('bin-' + i, p, 0.6, 1.1)),
    ...signals.map(([p], i) => post('signal-' + i, p, 0.18)),
    ...bollards.map((p, i) => post('bollard-' + i, p, 0.34, 1)),
    ...lamps.map(([p], i) => post('lamp-' + i, p, 0.2)),
    post('fingerpost', fingerpost, 0.14),
    ...hoops.map((p, i): Solid => ['hoop-' + i, square(p, -0.25, 0.08, 0.8), 0.8]),
    ...cars.map((car, i): Solid => ['car-' + i, square(spot(car), bays[car[0]][1], 1.84, 4.4), 1.4]),
  ],
} satisfies PlacePlan
