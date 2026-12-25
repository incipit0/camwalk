import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
const from = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = (b[0] - a[0]) / d,
    v = (b[1] - a[1]) / d
  return (x: number, out: number): Vec2 => [a[0] + u * x - v * out, a[1] + v * x + u * out]
}
/** Metres along the front of College Terrace from its north end, then out from the wall. */
export const terrace = from([1067.4, 1179.9], [1095.2, 1236.7])
/** The same for the restaurant at No. 125. */
export const steak = from([1098.1, 1243.2], [1104.5, 1256.1])
export const plot = 63.24 / 12
/** Middle of the bay and of the door of each house. The plans are handed, so doors stand in pairs. */
export const bayAt = (i: number) => (i + (i % 2 ? 0.71 : 0.29)) * plot
export const doorAt = (i: number) => (i + (i % 2 ? 0.17 : 0.83)) * plot

/** Garden fronts by house, from the north: what stands beside the footway. */
export const gardens = [
  'wall',
  'cars',
  'hedge',
  'wall',
  'cars',
  'rail',
  'wall',
  'cars',
  'rail',
  'hedge',
  'cars',
  'wall',
] as const
const fronts = gardens.flatMap((kind, i): [string, Vec2[], number, number][] => {
  if (kind === 'cars') return []
  // Leave the path to the door open.
  const door = doorAt(i),
    [x, X] = i % 2 ? [door + 0.85, (i + 1) * plot - 0.1] : [i * plot + 0.1, door - 0.85]
  return [
    [
      `${kind}-${i}`,
      [terrace(x, 3.75), terrace(X, 3.75)],
      kind === 'hedge' ? 0.6 : 0.25,
      { wall: 0.65, rail: 0.95, hedge: 1.2 }[kind],
    ],
  ]
})
const box = (at: typeof terrace, x: number, X: number, y: number, Y: number): Quad => [
  at(x, y),
  at(X, y),
  at(X, Y),
  at(x, Y),
]

/** Wheelie bins: distance along the terrace and lid colour. */
export const bins: [x: number, tint: string][] = [
  [8.6, '#2f4f86'],
  [9.3, '#2b2d2e'],
  [54.4, '#2f6a3c'],
  [55.1, '#2b2d2e'],
]
/** Cars stand along the front, 26 degrees from south. */
export const cars: [at: Vec2, paint: number][] = [
  [terrace(23, 2.65), 4],
  [terrace(40.2, 2.65), 2],
]

export default {
  bounds: [1060, 1173, 1118, 1262],
  homes: ['w105301818', 'w207224825'],
  walls: [
    ...fronts,
    // Rear yards, from the back of the corner plot
    [
      'yard',
      [
        [1084.6, 1178.2],
        [1105.6, 1223.4],
      ],
      0.24,
      1.8,
    ],
    [
      'yard-end',
      [
        [1077.2, 1174.9],
        [1084.6, 1178.2],
      ],
      0.24,
      1.8,
    ],
    // North side of the lane
    [
      'lane',
      [
        [1108.7, 1230.5],
        [1114.9, 1227.4],
        [1116.6, 1221.6],
        [1110.9, 1211.6],
      ],
      0.24,
      1.5,
    ],
    // Before the restaurant, with a gap at its door
    ['steak-north', [steak(3.4, 1.25), steak(8, 1.25)], 0.24, 0.8],
    ['steak-south', [steak(9.5, 1.25), steak(14.3, 1.25)], 0.24, 0.8],
    ['steak-gate', [steak(14.5, -1.2), steak(16.4, -1.2)], 0.12, 1.8],
  ],
  solids: [
    ...gardens.map((_, i): [string, Quad, number] => [
      'bay-' + i,
      box(terrace, bayAt(i) - 1.16, bayAt(i) + 1.16, 0, 0.74),
      2.8,
    ]),
    ...bins.map(([x], i): [string, Quad, number] => [
      'bin-' + i,
      box(terrace, x - 0.29, x + 0.29, 2.8, 3.5),
      1.1,
    ]),
    ...cars.map(([[x, z]], i): [string, Quad, number] => {
      const u: Vec2 = [0.44, 0.898]
      const at = (a: number, b: number): Vec2 => [x + u[0] * a - u[1] * b, z + u[1] * a + u[0] * b]
      return ['car-' + i, [at(-2.1, -0.9), at(2.1, -0.9), at(2.1, 0.9), at(-2.1, 0.9)], 1.45]
    }),
    ['steak-bins', box(steak, 14.7, 16.2, -0.7, 0.3), 1.2],
  ],
} satisfies PlacePlan
