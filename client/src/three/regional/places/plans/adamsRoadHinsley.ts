import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const round = (n: number) => Math.round(n * 100) / 100
/** Metres along a line from `a` to `b`, then metres to its right. */
const from = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return (s: number, r: number): Vec2 => [round(a[0] + s * u - r * v), round(a[1] + s * v + r * u)]
}
/** The long straight of the lane, northwards from its corner by the lodge. */
export const lane = from([-1312.6, -125.7], [-1292.2, -223.7])

/**
 * The terraces by the west and east end of their south walls. `at` gives metres along that wall and
 * then metres into the garden. `reach` is how far their paths run on past the walls, west then east.
 */
export const terraces = (
  [
    [[-1302.3, -162], [-1258.4, -152.3], 11.3, 7, [0.4, 0]],
    [[-1366.4, -173.4], [-1313.6, -161.9], 14.7, 8, [0, 6.4]],
    [[-1292.5, -193.1], [-1258.7, -181.3], 13.3, 5, [4, 0]],
    [[-1346.8, -202.3], [-1319.1, -200.8], 12.3, 4, [0, 20.5]],
    [[-1338.2, -145], [-1314.1, -140], 6.4, 3, [0, 2.4]],
  ] as [Vec2, Vec2, number, number, Vec2][]
).map(([a, b, deep, homes, reach]) => ({
  at: from(a, b),
  long: Math.hypot(b[0] - a[0], b[1] - a[1]),
  deep,
  homes,
  reach,
}))

export const lamps: Vec2[] = [lane(16, -3.3), lane(35, 3.3), lane(58, -3.3), lane(88, 3.3)]
/** Beds beside the lane: from, to, and their middle to the right of it. */
export const beds: [from: number, to: number, r: number][] = [
  [38.4, 51, -4.3],
  [71.8, 83, 4.2],
  [6, 14, -3.7],
  [54, 65, 4],
  [89, 98, -4],
]

export default {
  bounds: [-1369, -225, -1252, -130],
  ways: ['w161481456'],
  unraised: ['w161481456'],
  trees: [
    [...lane(20, 4.6), 5.5, 3, 'Betula'],
    [...lane(31, 5.2), 6, 3.2, 'Betula'],
    [...lane(26, -5), 5, 2.8],
    [...lane(57, 5.4), 6.2, 3.4, 'Betula'],
    [...lane(65, 4.6), 5.4, 3],
    [...lane(60, -5.4), 5.8, 3.2],
    [...lane(68, -7), 6.4, 3.6],
    [...lane(91, -5.2), 6, 3.2, 'Betula'],
    [...lane(96, 5.4), 5.6, 3],
    // Lawns between the terraces.
    ...terraces.slice(0, 4).flatMap(({ at, long }, i): [number, number, number, number][] => [
      [...at(long * 0.3, 7.6), 5.2 + i * 0.4, 3],
      [...at(long * 0.72, 8.2), 6.4 - i * 0.3, 3.4],
    ]),
  ],
  walls: [
    ['wall-west', [lane(38.2, -3.2), lane(51.2, -3.2)], 0.24, 1],
    ['wall-east', [lane(71.6, 3.2), lane(83.2, 3.2)], 0.24, 1],
    // Slatted screens between the garden doors.
    ...terraces.flatMap(({ at, long, homes }, i) =>
      Array.from({ length: homes - 1 }, (_, j): [string, Vec2[], number, number] => {
        const u = ((j + 1) * long) / homes
        return ['screen-' + i + '-' + j, [at(u, 0.12), at(u, 2.3)], 0.1, 1.7]
      })
    ),
  ],
  solids: lamps.map(([x, z], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
    'lamp-' + i,
    [
      [x - 0.1, z - 0.1],
      [x - 0.1, z + 0.1],
      [x + 0.1, z + 0.1],
      [x + 0.1, z - 0.1],
    ],
    3,
  ]),
} satisfies PlacePlan
