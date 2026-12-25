import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
const round = (n: number) => Math.round(n * 100) / 100
/** Metres along an axis from its start, then metres to the right of it. */
const axis =
  ([x, z]: Vec2, [u, v]: Vec2) =>
  (s: number, r: number): Vec2 => [round(x + s * u - r * v), round(z + s * v + r * u)]
/** Adams Road from its west end. The houses here stand on its right. */
export const adams = axis([-1266.9, -312.4], [0.9772, 0.2122])
/** Sylvester Road from Adams Road, with the west on its right. */
export const sylvester = axis([-1069.9, -269.6], [-0.2057, 0.9786])

type Line = [name: string, line: Vec2[], depth: number, height: number]
const row = (
  at: typeof adams,
  kind: string,
  r: number,
  depth: number,
  runs: [from: number, to: number, height: number][]
) =>
  runs.map(
    ([from, to, height]): Line => [
      kind + '-' + (at === adams ? 'a' : 's') + Math.round(from * 10) + (r < 0 ? 'l' : ''),
      [at(from, r), at(to, r)],
      depth,
      height,
    ]
  )

/** Middle of a square post, as a solid. */
const post = (
  name: string,
  [x, z]: Vec2,
  half: number,
  height: number
): NonNullable<PlacePlan['solids']>[number] => [
  name,
  [
    [round(x - half), round(z - half)],
    [round(x - half), round(z + half)],
    [round(x + half), round(z + half)],
    [round(x + half), round(z - half)],
  ],
  height,
]
/** Points before a wall from `a` to `b`: metres from `a`, then metres out. */
const before =
  (a: Vec2, b: Vec2) =>
  (u: number, v: number): Vec2 => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, z] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    return [a[0] + u * x - v * z, a[1] + u * z + v * x]
  }
const porch = before([-875.5, -215.6], [-898, -220.6]),
  portico = before([-1065, -193.3], [-1048.9, -190.2])
/** Posts of the porch at 2 Adams Road, in metres along its street wall. */
export const porchPosts = [7.5, 9.72, 11.94]
/** Columns behind 1 Sylvester Road. */
export const columns = [5.3, 7.25, 9.2, 11.15]
export const stands: Vec2[] = [0, 1, 2, 3].map((i) => adams(307, 12.4 + i * 1.1))
export const bollards: Vec2[] = [
  adams(300.2, 9),
  adams(300.2, 15),
  adams(305.4, 9),
  adams(305.4, 18),
  adams(305.4, 23),
  adams(296.9, 20),
]

// The first word of each wall names its treatment in ../adamsRoad.ts.
export default {
  bounds: [-1165, -287, -822, -112],
  trees: [
    // Beyond the hedge of the Old Field.
    ...(
      [
        [249, 11, 7.5],
        [266, 13.5, 9],
        [281, 10.5, 7],
        [300, 14, 9.5],
        [318, 12, 8],
        [333, 9.5, 6.5],
        [351, 13, 9],
        [368, 11.5, 8],
        [386, 14, 9],
        [404, 12.5, 8.5],
        [421, 10, 7],
        [438, 13, 9],
      ] as const
    ).map(([s, height, crown], i): [number, number, number, number] => [
      ...adams(s, -8.6 - (i % 3) * 0.7),
      height,
      crown,
    ]),
    // Gardens on the south side, from 8 to 2.
    ...(
      [
        [112, 33, 12, 9],
        [128, 38, 14, 10],
        [136, 9.6, 8, 4.5],
        [145, 42, 13, 9],
        [160, 32, 10, 7],
        [171, 37, 13, 9],
        [166.5, 9.4, 7.5, 5],
        [189, 10.2, 7, 4.5],
        [211.5, 14, 12, 8.5],
        [213, 29, 13, 9],
        [221, 38, 14, 10],
        [234, 31, 11, 8],
        [246, 31, 13, 8],
        [250, 41, 12, 9],
        [275, 39, 13, 9],
        [257, 7.3, 6, 3.4],
        [272.5, 8.2, 6.5, 3.6],
        [289, 35, 10, 7],
        [317.2, 18.5, 6.5, 4],
        [326, 33, 13, 9],
        [336, 41, 14, 10],
        [345.5, 9, 8, 5],
        [350, 34, 11, 8],
        [372, 10.8, 9, 6],
        [372.5, 34, 12, 8],
      ] as const
    ).map(([s, r, height, crown]): [number, number, number, number] => [...adams(s, r), height, crown]),
    // Sylvester Road.
    ...(
      [
        [33.5, 10.6, 12, 8],
        [60, 12.5, 13, 9],
        [70.5, 24, 11, 8],
        [72, 11, 9, 6],
        [98, 14, 13, 9],
        [113, 17, 14, 10],
        [126, 11, 11, 6],
        [143, 9.8, 12, 7],
        [131, 27, 12, 8],
        [120, 56, 12, 9],
        [20, -9.8, 11, 7],
        [35, -11, 14, 10],
        [49, -10.4, 10, 7],
        [72, -11, 12, 8],
        [86, -13.5, 13, 9],
        [93, -28, 10, 7],
        [131, -11, 13, 9],
        [147, -9.4, 11, 6],
      ] as const
    ).map(([s, r, height, crown]): [number, number, number, number] => [...sylvester(s, r), height, crown]),
    // Round Thorneycreek.
    [-1010, -145.5, 15, 11],
    [-953, -138, 14, 10],
    [-946, -149, 11, 8],
    [-951, -126, 13, 9],
    [-1001, -170, 9, 6],
  ],
  walls: [
    ...row(adams, 'hedge', 5.8, 0.8, [
      [108, 111.4, 1.6],
      [115.2, 126, 1.6],
      [129.8, 136, 1.6],
      [136.8, 140.6, 1.7],
      [146.6, 171.6, 1.7],
      [178.6, 181.4, 1.5],
      [184.6, 195.3, 1.5],
      [207.7, 222.4, 1.6],
      [229.2, 239.6, 1.4],
      [243, 248.6, 1.4],
      [254, 262.2, 1.1],
      [267.6, 281.2, 1.4],
      [290.7, 299.8, 1.1],
      [322.4, 336.8, 1.3],
      [342.5, 356.4, 1.7],
      [364.6, 372.6, 1.7],
      [395.1, 404, 1.4],
    ]),
    ...row(adams, 'fence', 5.8, 0.14, [[378.2, 389.4, 1.2]]),
    ...row(adams, 'field', -5.9, 1.1, [[241.5, 452, 1.9]]),
    ...row(adams, 'wall', 9.4, 0.26, [[308.8, 315.4, 0.5]]),
    ...row(sylvester, 'hedge', 5.8, 0.8, [
      [6.2, 28, 1.5],
      [49.4, 76.8, 1.5],
      [82.7, 160, 1.6],
    ]),
    ...row(sylvester, 'fence', 5.8, 0.14, [[28.4, 43.8, 1.75]]),
    ...row(sylvester, 'hedge', -5.8, 0.8, [
      [6.2, 57, 1.6],
      [62.9, 97.7, 1.5],
      [103.6, 112, 1.5],
      // The hedge of the Needham Research Institute goes on from here.
      [119, 141.4, 1.6],
    ]),
  ],
  solids: [
    ...porchPosts.map((u, i) => post('porch-' + i, porch(u, 2), 0.13, 2.6)),
    ...columns.map((u, i) => post('column-' + i, portico(u, 1.9), 0.2, 2.7)),
    ...stands.map((p, i) => post('stand-' + i, p, 0.3, 0.8)),
    ...bollards.map((p, i) => post('bollard-' + i, p, 0.1, 0.9)),
  ],
} satisfies PlacePlan
