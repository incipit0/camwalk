import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Walls = NonNullable<PlacePlan['walls']>
type Quad = [Vec2, Vec2, Vec2, Vec2]

/** Metres along the park front of Petersfield Mansions from its north corner, then out from the wall. */
export const front = (t: number, d: number): Vec2 => [
  1063.9 - 0.45257 * t - 0.89173 * d,
  121.7 + 0.89173 * t - 0.45257 * d,
]
/** The same along its Mill Road front from the south-west corner. */
export const side = (s: number, d: number): Vec2 => [
  1016.9 + 0.868 * s - 0.497 * d,
  214.3 + 0.497 * s + 0.868 * d,
]
/** The same along its north front from the north corner. */
const wing = (s: number, d: number): Vec2 => [1063.9 + 0.891 * s + 0.453 * d, 121.7 + 0.453 * s - 0.891 * d]
/** From the park front to the low wall beside path w3986801. The map brings them together southwards. */
export const verge = (t: number) => 3.75 - 0.0248 * t
/** Projecting stairs of the park front. */
export const stairs = [
  [16.5, 21],
  [31.5, 37],
  [49.5, 54.5],
  [67, 72],
  [83, 88],
]
const span = (t: number, u: number): Vec2[] => [front(t, verge(t)), front(u, verge(u))]
const doors = stairs.map(([a, b]) => (a + b) / 2)
const square = (x: number, z: number, r: number): Quad => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

/** Signals: a post, then the way that each of its heads faces. */
export const signals: [x: number, z: number, ...faces: Vec2[]][] = [
  [950.1, 180.9, [0.8, 0.6]],
  [951.4, 172.6, [-0.84, -0.55], [0.8, 0.6]],
  [944.1, 160.2, [0.57, -0.82]],
  [941.6, 164.6, [-0.84, -0.55], [-0.51, 0.86]],
  [958.6, 172.4, [-0.84, -0.55]],
  [935.6, 172.9, [-0.84, -0.55]],
]
export const phone = { x: 966.9, z: 178.2 }
export const hut = { x: 991.3, z: 195.95 }
/** Concrete tables at the pool end of the common. */
export const tables: Vec2[] = [
  [911.5, 227.5],
  [923, 213],
]
export const benches: [x: number, z: number, faces: number][] = [
  [1006.4, 135.5, 1],
  [1006.4, 163.4, 1],
  [1011.7, 175.5, -1],
  [1006.4, 189.5, 1],
]
export const bins: Vec2[] = [
  [1006.9, 131.2],
  [1011, 171],
  [1006.9, 200.6],
]
/** Bin store against the yard wall, facing the flats. */
export const store = { x: 1054.4, z: 213.7, yaw: -2.058 }
/** Play area: west, north, east and south rails. */
export const play = { l: 1011.9, b: 128.4, r: 1037.6, f: 142.6 }

const rail: Vec2[] = [
  [play.l, play.b],
  [play.r, play.b],
  [play.r, play.f],
  [play.l, play.f],
  [play.l, play.b],
]
// The first word of each name tells ../petersfieldPark.ts what to draw.
const walls: Walls = [
  // Petersfield, along East Road, round the corner and along Mill Road
  [
    'fence-east-road',
    [
      [1004.9, 70.8],
      [959.4, 143.5],
    ],
    0.1,
    1,
  ],
  [
    'fence-corner',
    [
      [955.9, 150.8],
      [955.7, 154.8],
      [956.3, 160.9],
      [962.1, 173.7],
      [964.8, 177.1],
      [965.85, 178.17],
    ],
    0.1,
    1,
  ],
  [
    'fence-hut',
    [
      [966.9, 179.24],
      [969.8, 182.2],
      [989.1, 196.23],
    ],
    0.1,
    1,
  ],
  [
    'fence-mill-road',
    [
      [991.7, 198.12],
      [1002.4, 205.9],
      [1006.5, 209.2],
    ],
    0.1,
    1,
  ],
  // Donkey's Common, with a gap for the paths to the pool
  [
    'fence-common',
    [
      [953.3, 187.9],
      [982, 207.4],
    ],
    0.1,
    1,
  ],
  [
    'fence-mortimer',
    [
      [989, 212.1],
      [1005.6, 223.4],
    ],
    0.1,
    1,
  ],
  ['rail-play', rail, 0.08, 1],
  [
    'guard-slip',
    [
      [954.62, 162.9],
      [955.55, 166.45],
      [957.35, 170.9],
      [960.1, 176],
    ],
    0.08,
    1.05,
  ],
  [
    'guard-north',
    [
      [954.5, 153.4],
      [954.2, 158.2],
    ],
    0.08,
    1.05,
  ],
  [
    'guard-island',
    [
      [942.9, 167.5],
      [945.9, 169.5],
    ],
    0.08,
    1.05,
  ],
  // Low wall in front of the Mansions, open at each stair and at the archway
  ...[-15.2, ...doors.map((t) => t + 1.15)].map((t, i): Walls[number] => [
    'low-park-' + i,
    i < doors.length ? span(t, doors[i] - 1.15) : [...span(t, 104.6), side(-0.75, 1.9), side(15.05, 1.9)],
    0.24,
    1.2,
  ]),
  ['low-road', [side(17.45, 1.9), side(26.5, 1.9)], 0.24, 1.2],
  ['low-shop', [side(31.1, 1.9), side(36.9, 1.9)], 0.24, 1.2],
  // Yard behind the flats
  [
    'yard',
    [
      [1053.9, 217.4],
      [1087.4, 154.2],
    ],
    0.24,
    1.8,
  ],
]

export default {
  bounds: [907, 63, 1096, 243],
  homes: ['w134557070', 'w134555065'],
  ways: ['w670295261'],
  // Crowns from the survey of the first lidar return, moved clear of the ways.
  trees: [
    [1005, 145, 20, 11, 'Tilia'],
    [1006, 156, 17, 7, 'Tilia'],
    [1005, 170, 25, 10, 'Tilia'],
    [1005, 179, 24, 9, 'Tilia'],
    [1004, 202, 20, 11, 'Tilia'],
    [1013, 144, 19, 10, 'Tilia'],
    [1013, 151, 17, 7, 'Tilia'],
    [1014, 166, 25, 10, 'Tilia'],
    [1014, 196, 20, 7, 'Tilia'],
    [966, 175, 24, 13, 'Tilia'],
    [976, 184, 19, 9, 'Tilia'],
    [970, 146, 18, 9, 'Tilia'],
    [996, 129, 23, 14, 'Tilia'],
    [981, 133, 24, 13, 'Tilia'],
    [1023, 125, 20, 9, 'Tilia'],
    [1036, 122, 19, 11, 'Tilia'],
    [1047, 116, 22, 12, 'Tilia'],
    [1024, 114, 18, 8, 'Tilia'],
    [959, 156, 11, 7],
    [1006, 118, 14, 6],
    [1014, 120, 11, 5],
    // Donkey's Common
    [971, 202, 19, 14, 'Platanus'],
    [954, 190, 17, 11, 'Platanus'],
    [992, 220, 14, 6],
    [988, 215, 10, 5],
    // Court of the Mansions and the gardens behind it
    [1066, 222, 5, 4],
    [1060, 210, 5, 7],
    [1064, 203, 4.5, 6],
    [1066, 197, 5, 5],
    [1074, 190, 5.5, 7],
    [1084, 191, 7.5, 7],
    [1081, 182, 6, 6],
    [1078, 202, 10, 7],
    [1072, 213, 5.5, 6],
    [1084, 167, 10, 9],
  ],
  walls,
  solids: [
    // Each stair with its steps, as far as the low wall
    ...stairs.map(([a, b], i): [string, Quad, number] => [
      'stair-' + i,
      [front(a, 0), front(b, 0), front(b, verge((a + b) / 2) - 0.12), front(a, verge((a + b) / 2) - 0.12)],
      3,
    ]),
    ['stair-road', [side(14, 0), side(18.5, 0), side(18.5, 1.75), side(14, 1.75)], 3],
    ['bay-north-a', [wing(9, 0), wing(14, 0), wing(14, 1.8), wing(9, 1.8)], 3],
    ['bay-north-b', [wing(21, 0), wing(26, 0), wing(26, 2), wing(21, 2)], 3],
    ['phone', square(phone.x, phone.z, 0.5), 2.4],
    [
      'hut',
      [
        [hut.x - 2.12, hut.z + 0.33],
        [hut.x + 0.33, hut.z + 2.12],
        [hut.x + 2.12, hut.z - 0.33],
        [hut.x - 0.33, hut.z - 2.12],
      ],
      2.6,
    ],
    [
      'store',
      [
        [1056.22, 212.4],
        [1054.45, 211.46],
        [1052.58, 215],
        [1054.35, 215.94],
      ],
      2,
    ],
    ...signals.map(([x, z], i): [string, Quad, number] => ['signal-' + i, square(x, z, 0.12), 3]),
    ...tables.map(([x, z], i): [string, Quad, number] => ['table-' + i, square(x, z, 1), 0.8]),
    ...benches.map(([x, z], i): [string, Quad, number] => [
      'bench-' + i,
      [
        [x - 0.35, z - 0.9],
        [x + 0.35, z - 0.9],
        [x + 0.35, z + 0.9],
        [x - 0.35, z + 0.9],
      ],
      0.9,
    ]),
    ...bins.map(([x, z], i): [string, Quad, number] => ['bin-' + i, square(x, z, 0.3), 0.8]),
  ],
} satisfies PlacePlan
