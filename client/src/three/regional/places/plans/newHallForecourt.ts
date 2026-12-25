import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres north-east along Huntingdon Road from the bend at (-571, -1197.9), then towards the college. */
export const road = (s: number, o: number): Vec2 => {
  const [u, v] = s < 0 ? [0.7618, 0.648] : [0.7775, 0.6289]
  return [-571 + u * s - v * o, -1197.9 + v * s + u * o]
}
/** A point round the lodge: degrees from east through south, then metres from the middle of its drum. */
export const lodge = (turn: number, r: number): Vec2 => {
  const a = (turn * Math.PI) / 180
  return [-577.2 + r * Math.cos(a), -1134.7 + r * Math.sin(a)]
}
/** Outward edges of the five steps in front of the lodge. The walk is level there. */
export const steps = [10.72, 11.17, 11.62, 12.07, 12.52]
/** Edge of the raised paving along the wing and the rectory wall. */
export const kerbs: Vec2[][] = [
  [
    [-568.4, -1128.6],
    [-561.7, -1124.9],
    [-549.3, -1117.9],
  ],
  [
    [-562.6, -1151],
    [-561.7, -1150.2],
    [-554.6, -1140.7],
    [-551.4, -1137],
  ],
]

/** White brick walls of the rectory garden and beside the gate. */
export const walls: { line: Vec2[]; height: number }[] = [
  {
    line: [
      [-543.6, -1136.8],
      [-541.5, -1135.4],
      [-535.6, -1135.7],
      [-526.1, -1148.9],
      [-547.4, -1167.4],
      [-548.3, -1167.5],
    ],
    height: 1.45,
  },
  {
    line: [
      [-560.8, -1151.5],
      [-556.3, -1147],
      [-552.8, -1140.9],
      [-551.3, -1138.2],
      [-548.9, -1137.1],
      [-543.6, -1136.8],
    ],
    height: 1.1,
  },
  {
    line: [
      [-553.5, -1171.7],
      [-553.7, -1172.6],
      [-574.2, -1189.5],
    ],
    height: 1.45,
  },
]
/** Middle of the gateway. The road frame gives the rest of it. */
export const gate: Vec2 = [-550.9, -1169.6]
const [ux, uz] = [0.7775, 0.6289]
/** Metres north-east across the gateway, then into the college. */
export const gateway = (x: number, z: number): Vec2 => [gate[0] + ux * x - uz * z, gate[1] + uz * x + ux * z]
export const leaf = 1.35
export const pier = 1.72

/** White hooped railings between the footway and the long range. */
export const railings: Vec2[][] = [
  [
    [-577.4, -1192.1],
    [-582, -1195.9],
  ],
  [
    [-583.4, -1197.1],
    [-647.6, -1249.7],
  ],
]
/** Tall shrubs behind the road walls of the rectory, and beside the long range. */
export const screens: {
  line: Vec2[]
  depth: number
  height: number
  leaves: 'laurel' | 'evergreen' | 'berried'
}[] = [
  {
    line: [
      [-528.8, -1149.6],
      [-547.2, -1165.5],
    ],
    depth: 1.9,
    height: 3.7,
    leaves: 'laurel',
  },
  {
    line: [
      [-536.4, -1137.4],
      [-528.4, -1148.5],
    ],
    depth: 2.1,
    height: 4,
    leaves: 'evergreen',
  },
  {
    line: [
      [-555.8, -1172.8],
      [-566, -1181.2],
    ],
    depth: 1.8,
    height: 3,
    leaves: 'berried',
  },
]
/** Low walls in the bed between the range and the first court. */
export const beds: Vec2[][] = [
  [
    [-587.5, -1143.3],
    [-582.2, -1153.2],
  ],
  [
    [-579.6, -1149.6],
    [-579.3, -1153.5],
    [-581.4, -1155.7],
    [-583.4, -1155.7],
  ],
]
/** Round brick bed in the turning circle: its middle and radius. */
export const round = [-549, -1126.5, 2.8] as const
/** Boxes of flowers: middle, turn of the long side, length. */
export const boxes: [x: number, z: number, yaw: number, w: number][] = [
  [-564.9, -1128.45, -0.504, 1.5],
  [-567.45, -1141, 0.576, 2],
]
/** Cycle stands at the end of the wing, from south to north. */
export const stands = [0, 1, 2, 3, 4, 5].map((i): Vec2 => [-557.2 + i * 0.5, -1112.5 - i * 0.97])
/** Lamps in the verges: metres along the road and off its axis. */
export const lamps: Vec2[] = [
  [9.7, -5.3],
  [40, 7.9],
  [-48, 7.9],
]
export const postBox: Vec2 = [46.3, -6.6]
export const busFlag: Vec2 = [52.5, 5]

type Quad = [Vec2, Vec2, Vec2, Vec2]
const turned = ([x, z]: Vec2, w: number, d: number, yaw: number): Quad => {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
  const p = (u: number, v: number): Vec2 => [
    x + (u * w * c) / 2 + (v * d * s) / 2,
    z - (u * w * s) / 2 + (v * d * c) / 2,
  ]
  return [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]
}
const along = Math.atan2(-uz, ux)
const ring = Array.from({ length: 8 }, (_, i): Vec2 => {
  const a = ((i + 0.5) * Math.PI) / 4
  return [round[0] + round[2] * Math.cos(a), round[1] + round[2] * Math.sin(a)]
})

export default {
  bounds: [-679, -1289, -524, -1109],
  homes: ['w155165972', 'w368669961'],
  ways: [
    'w155165998',
    'w155165999',
    'w155166000',
    'w155166003',
    'w155166005',
    'w155166007',
    'w155166008',
    'w155166009',
    'w155166011',
    'w155166012',
    'w155166014',
    'w155166015',
    'w155166016',
    'w155166025',
    'w155166026',
  ],
  trees: [
    // Upright hornbeams beside the wing
    [-560, -1127.4, 10, 3.5, 'Carpinus'],
    [-555.2, -1124.9, 10, 3.5, 'Carpinus'],
    [-550.4, -1122.3, 10, 3.5, 'Carpinus'],
    // Crowns in the lidar survey of December 2019
    [-575, -1172, 21, 14],
    [-565.5, -1109, 10, 7],
    [-554, -1112, 9, 6],
    [-536, -1140.5, 8, 6],
    [-531.5, -1150.6, 10, 9, 'Taxus'],
    [-541.5, -1160.6, 5, 4],
    [-561.8, -1176, 6, 5],
  ],
  walls: [
    ...walls.map(({ line, height }, i): [string, Vec2[], number, number] => ['wall-' + i, line, 0.26, height]),
    ...railings.map((line, i): [string, Vec2[], number, number] => ['railing-' + i, line, 0.12, 1.5]),
    ...screens.map(({ line, depth, height }, i): [string, Vec2[], number, number] => [
      'screen-' + i,
      line,
      depth,
      height,
    ]),
    ...beds.map((line, i): [string, Vec2[], number, number] => ['bed-' + i, line, 0.3, 0.6]),
    ...[-1, 1].map((s): [string, Vec2[], number, number] => [
      'gate-' + (s + 1),
      [gateway(s * pier, 0), gateway(s * 3.3, 0)],
      0.5,
      1.6,
    ]),
    ...[-1, 1].map((s): [string, Vec2[], number, number] => [
      'leaf-' + (s + 1),
      [gateway(s * leaf, 0.1), gateway(s * (leaf + 0.12), 1.35)],
      0.12,
      1.9,
    ]),
  ],
  solids: [
    ['round-a', [ring[0], ring[1], ring[2], ring[3]], 0.5],
    ['round-b', [ring[3], ring[4], ring[7], ring[0]], 0.5],
    ['round-c', [ring[4], ring[5], ring[6], ring[7]], 0.5],
    ...boxes.map(([x, z, yaw, w], i): [string, Quad, number] => ['box-' + i, turned([x, z], w, 0.8, yaw), 0.6]),
    ['stands', turned([-555.95, -1114.93], 6.6, 1.7, 1.095), 0.9],
    ...lamps.map((p, i): [string, Quad, number] => ['lamp-' + i, turned(road(...p), 0.2, 0.2, along), 3]),
    ['post-box', turned(road(...postBox), 0.5, 0.5, along), 1.6],
    ['bus-flag', turned(road(...busFlag), 0.12, 0.12, along), 3],
    ...[-0.8, 0.8].map((x): [string, Quad, number] => [
      'bollard-' + x,
      turned(gateway(x, -3.2), 0.16, 0.16, along),
      1,
    ]),
  ],
} satisfies PlacePlan
