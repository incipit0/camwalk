import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Four = [Vec2, Vec2, Vec2, Vec2]

/** Metres up the straight of Storey's Way, then north of its middle. */
export const at = (s: number, q: number): Vec2 => [
  -946.5 - 0.8947 * s + 0.4466 * q,
  -1157.3 - 0.4466 * s - 0.8947 * q,
]
/** A frame from one corner of a building, along its front and then out from it. */
const from =
  ([x, z]: Vec2, [ux, uz]: Vec2) =>
  (s: number, t: number): Vec2 => [x + s * ux - t * uz, z + s * uz + t * ux]
const block = (put: (s: number, t: number) => Vec2, [s, S]: Vec2, [t, T]: Vec2): Four => [
  put(s, t),
  put(S, t),
  put(S, T),
  put(s, T),
]
const post = ([x, z]: Vec2, w = 0.3): Four => [
  [x - w, z - w],
  [x + w, z - w],
  [x + w, z + w],
  [x - w, z + w],
]

/** Beaufort House: metres south along the west front, then out from it. */
export const front = from([-811.1, -1120.7], [-0.413, 0.911])
export const beaufort = {
  forecourt: [front(-2.5, 0.05), front(17, 0.05), front(19.5, 2.2), front(19.5, 5), front(-2.5, 5.4)],
  bed: [front(9.9, 0.02), front(15.4, 0.02), front(15.4, 1.5), front(10.2, 1.5)],
  box: [[front(-2.3, 5.9), front(9.2, 5.9)] as Vec2[]],
  rails: [
    [at(-118.6, 4.7), at(-133.6, 5)],
    [at(-137.2, 5.1), at(-148.5, 5.3)],
  ] as [Vec2, Vec2][],
  lamp: front(14.6, 7.3),
  shrubs: [
    [...front(11.2, 0.85), 0.7, '#6f8a4e'],
    [...front(12.4, 0.8), 0.8, '#7f9a52'],
    [...front(14.4, 0.85), 0.9, '#5f7f45'],
    [...front(10.8, 7.2), 1.1, '#8ba04a'],
    [...front(4.4, 7.6), 1.3, '#a3a649'],
    [...front(-0.4, 7.4), 1.2, '#7f9a52'],
    [...front(8.5, 9.4), 1.1, '#6f8a4e'],
    [...front(21.4, 7.4), 1.2, '#5f7f45'],
  ] as [number, number, number, string][],
}

/** Nursery shed between Nos 74 and 72, along its fence. */
export const shed = from([-894.1, -1122.3], [-0.913, -0.407])
const house68 = from([-961.6, -1149.4], [-0.891, -0.454]),
  house62 = from([-1026.6, -1180.9], [-0.886, -0.464]),
  house64 = from([-1004, -1170.3], [-0.896, -0.444])
/** Raised bed in front of No. 64. */
export const bed = [house64(9.2, 3.2), house64(13.6, 3.2), house64(13.6, 4.8), house64(9.2, 4.8)] as Four
/** Cars by position, with the way they face and their paint. */
export const cars: [Vec2, yaw: number, paint: number][] = [
  [at(-13.6, -7.6), 1.108, 6],
  [at(39.4, -11.9), 1.108, 2],
  [at(63.8, -7.6), 1.108, 0],
]
export const cabinets: Vec2[] = [at(-64.6, -4.35), at(113.4, -4.35)]
export const piers: [Vec2, size: number, height: number][] = [
  [at(-45.7, -5.3), 0.55, 1.7],
  [at(55.4, -5.2), 0.5, 1.3],
  [at(60.1, -5.2), 0.5, 1.3],
]
/** Gate posts of No. 74. */
export const posts: Vec2[] = [
  [-862.9, -1085.9],
  [-862.7, -1089.5],
]
/** Mirrors opposite the bend, on a pole and on a lamp column. */
export const pole: Vec2 = [-850, -1098.6]
export const mirrorLamp: Vec2 = [-860.5, -1119]
const south = (s: number, S: number): Vec2[] => [at(s, -5.2), at(S, -5.2)]

// The first word of each name tells ../storeysWayHomes.ts what to draw. A hedge
// beside the street runs up it, so that its leafy side faces the footway.
export default {
  bounds: [-1191, -1283, -848, -1024],
  homes: [
    'w148247865',
    'w139486347',
    'w139486341',
    'w148247864',
    'w148248194',
    'w148247863',
    'w148247862',
    'w148247861',
  ],
  ways: ['w139486340', 'w139486344', 'w139486352', 'w139486354', 'w148247971', 'w155187237'],
  trees: [
    // No. 74
    [-865.5, -1098.6, 5.8, 7, 'Prunus'],
    [-868.3, -1106.7, 5, 5],
    [-880.1, -1114, 6.5, 5],
    // Nos 72 and 70
    [-900.7, -1128.2, 6.3, 6, 'Prunus'],
    [-923.1, -1132.6, 9, 8, 'Acer'],
    [-911.9, -1108.1, 15, 8, 'Taxus'],
    [-942.8, -1147.3, 10.5, 9],
    [-970, -1119.6, 16, 11, 'Taxus'],
    // Nos 68 and 66
    [-976.9, -1165.2, 8, 7],
    [-986.8, -1170.4, 10, 9],
    [-984.3, -1144, 12, 11],
    [-991.3, -1145.2, 12, 10],
    // Nos 64 and 62
    [-997.6, -1174, 8.3, 7, 'Fagus'],
    [-1008.6, -1176.4, 11, 8, 'Fagus'],
    [-1021.3, -1186.7, 7, 6],
    [-1041, -1141, 19, 15],
    // No. 60
    [-1051.7, -1202, 5, 6],
    [-1060.8, -1208.7, 6.4, 6],
    // Beaufort House
    [-824, -1104.6, 14, 9, 'Acer'],
    [-811.6, -1128, 17, 11, 'Acer'],
    [-819.7, -1126.3, 13, 10, 'Taxus'],
  ],
  walls: [
    [
      'rail-74',
      [
        [-863.3, -1085.4],
        [-865.2, -1080.4],
      ],
      0.12,
      1.15,
    ],
    [
      'yew-74',
      [
        [-862.8, -1090.3],
        [-861.6, -1093.5],
        [-861.5, -1103],
        [-865, -1109.3],
        [-869.9, -1113.9],
      ],
      0.9,
      1.5,
    ],
    [
      'gate-74',
      [
        [-870.1, -1114.1],
        [-871.2, -1114.75],
      ],
      0.08,
      1.3,
    ],
    [
      'yew-74-west',
      [
        [-871.4, -1114.85],
        [-881, -1119.8],
        [-885, -1121.6],
      ],
      0.9,
      1.5,
    ],
    [
      'fence-dark',
      [
        [-885.6, -1121.9],
        [-889, -1123.4],
      ],
      0.1,
      1.7,
    ],
    [
      'fence-shed',
      [
        [-889, -1123.4],
        [-902, -1129.2],
      ],
      0.1,
      1.8,
    ],
    ['beech-72', [at(-45.2, -5.3), [-918.9, -1137.8]], 0.9, 1.8],
    [
      'beech-72-west',
      [
        [-926, -1141.5],
        [-928.9, -1143],
      ],
      0.9,
      2.1,
    ],
    ['beech-70', [[-934.2, -1145.6], at(-1, -5.2)], 0.9, 2],
    ['beech-68', south(4.2, 8.5), 0.9, 2],
    ['beech-68-west', south(12.2, 31), 0.9, 2],
    ['beech-66', south(35, 55), 0.9, 2],
    ['beech-64', south(60.6, 72), 0.9, 1.3],
    ['green-62', south(76.7, 99), 0.95, 1.6],
    ['beech-60', south(101, 105), 0.9, 2.5],
    ['beech-60-west', south(107, 117), 0.9, 2.5],
    ['laurel-60', [at(123.9, -5.5), at(126.2, -5.8)], 1.3, 1.7],
    ['leaf-74', [posts[1], [posts[1][0] - 1.08, posts[1][1] + 0.65]], 0.08, 1.45],
    // Boundaries between the plots, all estimated
    ['laurel-side-70', [at(6.4, -13.7), at(6.4, -6.2)], 0.8, 1.7],
    ['gate-68', [at(8, -14.7), at(9.8, -14.6)], 0.08, 1.9],
    ['laurel-side-66', [at(28.7, -20), at(28.7, -6.2)], 0.9, 2],
    ['laurel-side-64', [at(52.5, -13), at(52.5, -6.2)], 1.2, 2.4],
    ['gate-64', [at(53.4, -15), at(57.2, -15)], 0.08, 1.9],
    ['green-side-62', [at(71.6, -13.4), at(71.6, -6.2)], 0.6, 1.5],
    ['green-side-60', [at(100, -22), at(100, -6.2)], 0.8, 1.8],
    ['laurel-side-58', [at(126.4, -23), at(126.4, -7)], 1, 2],
    ...beaufort.box.map((line, i): [string, Vec2[], number, number] => ['box-57-' + i, line, 0.6, 0.65]),
    ...beaufort.rails.map((line, i): [string, Vec2[], number, number] => ['rails-57-' + i, line, 0.1, 2.4]),
  ],
  solids: [
    ['shed', block(shed, [-2.75, 2.75], [-1.35, 1.35]), 2.5],
    ['garage-68', block(house68, [12.3, 16.4], [-4.7, 0]), 2.8],
    ['porch-62', block(house62, [7.2, 9.45], [-0.1, 0.95]), 2.7],
    ['bed-64', bed, 0.35],
    ['front-57', block(front, [0.7, 10.1], [0, 0.85]), 3.4],
    ...cars.map(([[x, z], yaw], i): [string, Four, number] => {
      const [u, v] = [Math.sin(yaw), Math.cos(yaw)]
      const put = (a: number, b: number): Vec2 => [x + u * a + v * b, z + v * a - u * b]
      return ['car-' + i, [put(-2.2, -0.9), put(2.2, -0.9), put(2.2, 0.9), put(-2.2, 0.9)], 1.45]
    }),
    ...piers.map(([p, w, h], i): [string, Four, number] => ['pier-' + i, post(p, w / 2), h]),
    ...posts.map((p, i): [string, Four, number] => ['post-' + i, post(p, 0.12), 1.7]),
    ...cabinets.map((p, i): [string, Four, number] => [
      'cabinet-' + i,
      block(from(p, [-0.8947, -0.4466]), [-0.45, 0.45], [-0.2, 0.2]),
      1.2,
    ]),
    ['pole', post(pole, 0.15), 3],
  ],
} satisfies PlacePlan
