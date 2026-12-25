import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Four = [Vec2, Vec2, Vec2, Vec2]

/** Metres west along each house from the end of its back wall, then towards the street. */
export const at56 = (u: number, v: number): Vec2 => [
  -1109.8 + 0.893 * u + 0.45 * v,
  -1211.9 + 0.45 * u - 0.893 * v,
]
export const at58 = (u: number, v: number): Vec2 => [
  -1090.3 + 0.896 * u + 0.444 * v,
  -1203.2 + 0.444 * u - 0.896 * v,
]
/** Metres up Storey's Way, then north of its middle. The footway ends 4.9 m south of it. */
export const street = (s: number, q: number): Vec2 => [
  -946.5 - 0.8947 * s + 0.4466 * q,
  -1157.3 - 0.4466 * s - 0.8947 * q,
]
const block = (put: typeof at56, [u, U]: Vec2, [v, V]: Vec2): Four => [
  put(u, v),
  put(U, v),
  put(U, V),
  put(u, V),
]
const post = ([x, z]: Vec2, w: number): Four => [
  [x - w, z - w],
  [x + w, z - w],
  [x + w, z + w],
  [x - w, z + w],
]

/** Clipped yews each side of the door of No. 56, by their place along the house. */
export const yews = [5.25, 9.95]
/** Purple plums on the lawn of No. 58. */
export const plums: [Vec2, seed: number][] = [
  [[-1071.6, -1211.8], 0],
  [[-1078, -1215], 2.2],
]
export const bollards: Vec2[] = [at58(8.7, 13.1), at58(10.3, 13.1), at58(8.7, 15), at58(10.3, 15)]
export const shrubs: [Vec2, size: number, tint: string][] = [
  [at58(11.6, 9.8), 1.2, '#5f7f45'],
  [at58(12.9, 9.7), 1.05, '#7b8f52'],
  [at58(6.4, 9.7), 0.9, '#6f8a4b'],
  [at58(4.6, 9.6), 0.75, '#8c9a55'],
  [at58(16.6, 9.7), 0.9, '#5f7f45'],
  [at56(13.2, 10.4), 0.8, '#6f8a4b'],
  [at56(14.9, 10.5), 1, '#5d7a44'],
  [at56(10.6, 8.6), 0.9, '#7b8f52'],
  [at56(1, 11.6), 1.1, '#5d7a44'],
  [at56(3.9, 11.6), 0.8, '#8c9a55'],
]

// The first word of each name tells ../churchillHomes.ts what to draw.
export default {
  bounds: [-1144, -1233, -1064, -1139],
  homes: ['w148247855', 'w148247859'],
  trees: [
    [-1092, -1146.5, 20, 8],
    [-1087.5, -1152.5, 8.9, 9],
    [-1087.5, -1160.5, 12.6, 9],
    [-1096, -1158.5, 7.6, 7.5],
    [-1111, -1155, 7.3, 10],
    [-1110, -1162, 6.6, 8],
    [-1115, -1145.5, 6, 8.5],
    [-1087.5, -1169.5, 7.5, 7],
    [-1093.5, -1199.5, 6.1, 6.5],
    [-1112, -1208.5, 8.9, 7],
    [-1117, -1189.5, 11.6, 5],
  ],
  walls: [
    // The hedge runs up the street, so that its leafy side faces the footway.
    ['clipped-front', [street(155.8, -5.38), street(161.9, -5.38)], 0.9, 1.9],
    ['clipped-front', [street(163.7, -5.38), street(175.6, -5.38)], 0.9, 1.9],
    [
      'mixed-west',
      [
        [-1105.6, -1230.4],
        [-1107.3, -1223.6],
        [-1111.6, -1211.5],
        [-1114.4, -1205],
        [-1142.3, -1150.4],
      ],
      0.9,
      2,
    ],
    [
      'mixed-return',
      [
        [-1091.2, -1215.2],
        [-1088.5, -1221.2],
      ],
      0.8,
      1.7,
    ],
    [
      'fence',
      [
        [-1093.2, -1197.5],
        [-1122.8, -1142.2],
      ],
      0.12,
      1.8,
    ],
    // Garage gate of No. 58 and the panel beside No. 56
    ['gate', [at58(0, 8.2), at58(-2.05, 8.45)], 0.14, 1.8],
  ],
  solids: [
    ...yews.map((u, i): [string, Four, number] => [
      'yew-' + i,
      block(at56, [u - 1.45, u + 1.45], [10.9, 13.7]),
      4.5,
    ]),
    ...plums.map(([p], i): [string, Four, number] => ['plum-' + i, post(p, 0.18), 3]),
    ...bollards.map((p, i): [string, Four, number] => ['bollard-' + i, post(p, 0.06), 0.7]),
    ...shrubs.map(([p, size], i): [string, Four, number] => ['shrub-' + i, post(p, size * 0.42), size]),
    ['shed', block(at58, [17.75, 20.5], [0.4, 5]), 2.5],
    ['garden-room', block(at58, [12.5, 17.5], [-2, 2.1]), 2.5],
    ['porch', block(at58, [8.2, 8.95], [8.7, 9.9]), 1],
    ['porch-east', block(at58, [10.1, 10.6], [8.7, 9.9]), 1],
  ],
} satisfies PlacePlan
