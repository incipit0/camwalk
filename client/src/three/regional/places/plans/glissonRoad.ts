import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]

/** The mapped line of the street, from Hills Road to the crossroads. The kerbs are measured from it. */
export const axis: [Vec2, Vec2, Vec2] = [
  [857.7, 811.8],
  [877.1, 795.9],
  [967.1, 724.9],
]
const bend = 25.08
/** Metres along the street, then to its north side. */
export function on(s: number, n: number): Vec2 {
  const [[x, z], [X, Z]] = s < bend ? [axis[0], axis[1]] : [axis[1], axis[2]],
    d = Math.hypot(X - x, Z - z),
    t = s < bend ? s : s - bend
  return [x + ((X - x) * t + (Z - z) * n) / d, z + ((Z - z) * t - (X - x) * n) / d]
}

const line = (n: number, s: number, S: number): Vec2[] => [on(s, n), on(S, n)]
export const front = { north: 7.85, south: -5.45 }
/** Turn that puts the length of a car along or across the street. */
export const heading = { along: 0.668 + Math.PI / 2, across: 0.668 }
export const cars: [at: Vec2, yaw: number, paint: number][] = [
  [on(45, -2.25), heading.along, 3],
  [on(51.2, -2.2), heading.along, 6],
  [on(70.8, -2.25), heading.along + Math.PI, 1],
  [on(88, -2.2), heading.along, 0],
  [on(55.3, 4.3), heading.along + Math.PI, 5],
  [on(73.4, 4.35), heading.along, 7],
  [on(84, 4.3), heading.along + Math.PI, 2],
  [on(106.5, 4.3), heading.along + Math.PI, 4],
  // Yard behind No. 5
  [on(31, 25.4), heading.across, 4],
  [on(33.7, 25.3), heading.across + Math.PI, 1],
  [on(18, 29.3), heading.along, 6],
]
export const poles: Vec2[] = [on(33, 5.75), on(98.5, 5.75)]
/** Lamps at the backs of the footways. A negative offset is the south side. */
export const lamps: [s: number, n: number][] = [
  [40.5, -5.05],
  [71, -5.05],
  [112, -5],
  [101.4, 7.5],
  [131, 5.8],
]
export const posts: Vec2[] = [on(13.7, 4.35), on(15.3, 4.1)]
export const bins = { litter: [on(29.7, 8.2), on(30.6, 8.2)], yard: [on(24.2, 32.3), on(24.2, 33.7)] }
/** Garages between the houses: stations, then the front and the back. */
export const garages = {
  dark: [74.45, 79.75, -7.6, -12.5],
  red: [93.15, 96.5, -7.3, -12],
}

/** Each name starts with what ../glissonRoad.ts draws there. */
const walls: Wall[] = [
  // North side: town houses, then villas. The gaps are gates.
  ...[
    [40, 44.8],
    [46.3, 51.6],
    [53.1, 58.4],
    [59.9, 60.4],
  ].map(([a, b], i): Wall => ['town-' + i, line(front.north, a, b), 0.26, 1.4]),
  ...[
    [67.9, 72.3],
    [73.7, 82.1],
    [83.5, 88],
    [90.4, 94.9],
    [96.3, 100],
    [107.9, 114.9],
    [116.3, 120.8],
  ].map(([a, b], i): Wall => ['low-' + i, line(front.north, a, b), 0.26, 0.75]),
  ['blue-gable', line(front.north, 102.1, 106.6), 0.08, 1],
  ['blue-side', line(9.6, 100.25, 102.1), 0.08, 1.8],
  ['hedge-23', line(8.35, 116.5, 120.7), 0.6, 1.4],
  ['hedge-21', line(8.35, 108.2, 114.7), 0.6, 1.4],
  // South side
  ...[
    [21.2, 25.5],
    [27, 31.9],
    [33.5, 37.8],
    [39.3, 44.9],
    [45.6, 49.9],
    [51.4, 57.3],
    [62.3, 67.4],
    [69.2, 74.3],
    [79.9, 85.4],
    [87.6, 93],
  ].map(([a, b], i): Wall => ['rail-' + i, line(front.south, a, b), 0.26, 1.1]),
  // Between the houses
  ['white-gate', [on(14.45, 10.3), on(16.25, 9.8)], 0.1, 2.1],
  ['leaf-west', [on(24.15, 10), on(24.3, 11.9)], 0.06, 1.9],
  ['leaf-east', [on(27.8, 10.6), on(27.85, 12.5)], 0.06, 1.9],
  ['brick-a', line(10.2, 60.35, 61.6), 0.24, 1.5],
  ['brick-b', line(10.2, 66.75, 67.7), 0.24, 1.5],
  ['board-17', line(9.9, 88, 90.4), 0.1, 1.9],
  ['board-23', line(9.6, 120.8, 121.6), 0.1, 1.9],
  ['brick-6', line(-7.2, 32, 33.5), 0.24, 1.9],
  ['brick-8', line(-7.2, 44.9, 45.65), 0.24, 1.9],
  ['board-drive', line(-8, 57.45, 62.3), 0.1, 1.9],
  ['board-16', line(-7.4, 96.5, 101.4), 0.1, 1.8],
  // Plots behind them
  ['board-4', [on(20.6, -6.6), on(20.6, -20)], 0.1, 1.8],
  ['brick-yard', [on(40.45, 22.4), on(43.6, 36.6)], 0.24, 1.8],
  ['board-notch', [on(13.4, 24.2), on(16.7, 25.8)], 0.1, 1.8],
  ...[
    [67.4, 22.6],
    [77.9, 15.6],
    [89.3, 18.6],
    [101.3, 18.2],
    [111.4, 15.1],
    [121.5, 17.6],
  ].map(([s, n], i): Wall => ['board-n' + i, [on(s, n), on(s, 31)], 0.1, 1.7]),
  ...[
    [32.8, -12.9, -25.7],
    [45.3, -13, -26.9],
    [59.9, -8.2],
    [77, -12.7],
    [96.4, -12.2],
  ].map(([s, n, end = -33], i): Wall => ['board-s' + i, [on(s, n), on(s, end)], 0.1, 1.7]),
]

const box = (name: string, [s, S]: Vec2, [n, N]: Vec2, height: number): Solid => [
  name,
  [on(s, n), on(S, n), on(S, N), on(s, N)],
  height,
]
const post = (name: string, [x, z]: Vec2, r: number, height: number): Solid => [
  name,
  [
    [x - r, z - r],
    [x + r, z - r],
    [x + r, z + r],
    [x - r, z + r],
  ],
  height,
]

export default {
  bounds: [828, 710, 972, 819],
  homes: [
    'w134799577',
    'w134799572',
    'w134811794',
    'w134811791',
    'w134811797',
    'w134811802',
    'w964684638',
    'w134811804',
    'w134811792',
    'w134811793',
    'w134799578',
    'w134799570',
    'w134799576',
    'w134799587',
    'w134799574',
  ],
  ways: ['w43868018'],
  unraised: ['w43868018'],
  trees: [
    [867.6, 797.4, 5, 2.5],
    [866, 766, 6.5, 5.5],
    [922, 724, 6, 4.5],
    [909.6, 731.4, 5.5, 3.4],
    [936.4, 722.6, 6.3, 4],
    [948, 777, 11, 5.5],
  ],
  walls,
  solids: [
    ...cars.map(([[x, z], yaw], i): Solid => {
      const at = (u: number, v: number): Vec2 => [
        x + u * Math.cos(yaw) + v * Math.sin(yaw),
        z - u * Math.sin(yaw) + v * Math.cos(yaw),
      ]
      return ['car-' + i, [at(-0.9, -2.2), at(0.9, -2.2), at(0.9, 2.2), at(-0.9, 2.2)], 1.45]
    }),
    // Shopfront and side steps of No. 5, then the steps and bays of the town houses
    box('shop', [28.7, 36.4], [9.2, 10.4], 3.6),
    box('side', [37.8, 39.3], [8.8, 10], 1.4),
    ...[39.9, 46.7, 53.5].flatMap((s, i): Solid[] => [
      box('bay-' + i, [s + 1.1, s + 3.6], [9, 9.9], 3),
      box('steps-' + i, [s + 5, s + 6.3], [8.25, 9.9], 1.2),
    ]),
    ...[64.8, 71.85].map((s, i): Solid => box('stone-' + i, [s - 1.4, s + 1.4], [-6.7, -5.9], 3)),
    box('dark', [garages.dark[0], garages.dark[1]], [garages.dark[2], garages.dark[3]], 2.7),
    box('red', [garages.red[0], garages.red[1]], [garages.red[2], garages.red[3]], 2.7),
    box('cabinet', [4.5, 5.5], [9.6, 10.1], 1.3),
    box('tickets', [102.7, 103.1], [7.2, 7.6], 1.6),
    ...poles.map((at, i) => post('pole-' + i, at, 0.13, 8)),
    ...lamps.map(([s, n], i) => post('lamp-' + i, on(s, n), 0.09, 6)),
    ...posts.map((at, i) => post('post-' + i, at, 0.08, 1)),
    ...[...bins.litter, ...bins.yard].map((at, i) => post('bin-' + i, at, i < 2 ? 0.3 : 0.55, 1.2)),
  ],
} satisfies PlacePlan
