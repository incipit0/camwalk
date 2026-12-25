import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
// The mapped axis of Station Road, from the lights at Hills Road to the hotel.
const axis: Vec2[] = [
  [984, 998.4],
  [1159.1, 1039.6],
  [1238.9, 1060],
  [1286.5, 1070.1],
]
const legs = axis.slice(1).map((b, i) => {
  const a = axis[i],
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { a, b, d, x: (a[1] - b[1]) / d, z: (b[0] - a[0]) / d }
})
export const roadEnd = 311
/** A point s metres east along the axis and o metres to its south side. */
export function on(s: number, o: number): Vec2 {
  let i = 0
  while (i < legs.length - 1 && s > legs[i].d) s -= legs[i++].d
  const { a, b, d } = legs[i],
    t = s / d,
    u = Math.max(0, Math.min(1, t))
  // Neighbouring legs share the normal at their joint, so offsets stay continuous.
  const [p, q] = [i - 1, i + 1].map((j) => {
    const other = legs[j] ?? legs[i]
    return [(legs[i].x + other.x) / 2, (legs[i].z + other.z) / 2]
  })
  return [
    a[0] + (b[0] - a[0]) * t + (p[0] + (q[0] - p[0]) * u) * o,
    a[1] + (b[1] - a[1]) * t + (p[1] + (q[1] - p[1]) * u) * o,
  ]
}

/** Lamps at the back of the south footway. */
export const lamps: Vec2[] = [
  [995.9, 1009],
  [1025.1, 1015.9],
  [1054.3, 1022.7],
  [1083.5, 1029.6],
  [1112.7, 1036.5],
  [1141.9, 1043.4],
]
export const bin: Vec2 = [1028.8, 1004.6]
/** Position, and the point that the lights face. */
export const signals: [at: Vec2, to: Vec2][] = [
  [
    [961.9, 990.1],
    [945, 992],
  ],
  [
    [956, 1002.6],
    [962, 1016],
  ],
  [
    [965.8, 997.9],
    [985, 1001],
  ],
  [
    [963.7, 1008.7],
    [984, 1003],
  ],
  [
    [968.6, 1020.2],
    [980, 1040],
  ],
]
/** Keep-left bollards on the splitter island and the two refuges in Tenison Road. */
export const bollards: Vec2[] = [
  [955.7, 999.6],
  [964, 997.7],
  [1163.25, 1026.1],
  [1161.85, 1031.5],
]
export const guardRail: Vec2[] = [
  [945.2, 985.85],
  [957, 988.85],
  [961.3, 990.05],
]

type Solid = [name: string, outline: [Vec2, Vec2, Vec2, Vec2], height: number]
const post = (name: string, [x, z]: Vec2, w: number, height: number): Solid => [
  name,
  [
    [x - w / 2, z - w / 2],
    [x + w / 2, z - w / 2],
    [x + w / 2, z + w / 2],
    [x - w / 2, z + w / 2],
  ],
  height,
]
const roads = [
  'w134578407',
  'w1474783221',
  'w134578410',
  'w134578415',
  'w903238229',
  'w903238230',
  'w903238231',
  'w1541012994',
  'w1541012995',
  'w1541012996',
  'w261096864',
  'w261096866',
  'w436875351',
]

export default {
  bounds: [943, 981, 1295, 1085],
  ways: [...roads, 'w1474783222', 'w1472002912', 'w1472002911', 'w1472002916', 'w1472002918', 'w1546121633'],
  // The real kerbs lie up to 2.8 m outside the mapped edge, where the map would
  // raise a pavement. Tenison Road beyond its mouth keeps the standard one.
  unraised: roads,
  walls: [['guard-rail', guardRail, 0.1, 1.05]],
  solids: [
    ...lamps.map((p, i) => post('lamp-' + i, p, 0.2, 3)),
    ...signals.map(([p], i) => post('signal-' + i, p, 0.18, 3)),
    ...bollards.map((p, i) => post('bollard-' + i, p, 0.34, 1)),
    post('bin', bin, 0.55, 1.2),
  ],
} satisfies PlacePlan
