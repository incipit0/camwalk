import type { PlacePlan } from '../../places'

type Point = [number, number]
type Quad = [Point, Point, Point, Point]
const frame =
  (x: number, z: number, ux: number, uz: number) =>
  (u: number, v: number): Point => [x + ux * u - uz * v, z + uz * u + ux * v]
/** Metres down the main street from its north-west junction, then metres towards the village. */
export const front = (t: number, o: number) => street(t, -o)
const street = frame(-1902.1, -2915.4, 0.7848, 0.6198)
/** The setting-out of the two ranges: metres along, then towards the south-west. */
export const sw = frame(-1904.5, -2951.9, 0.7604, 0.6494),
  ne = frame(-1903.6, -2983.8, 0.7826, 0.6225)

const row = (at: typeof front, ...line: Point[]) => line.map(([u, v]) => at(u, v))

/** Flat-topped railings between the street and the building. */
export const rails: Point[][] = [
  row(front, [-61.5, 13], [-61.5, 5.6], [-52, 5.9], [-40, 6.4], [-31.4, 6.6], [-31.4, 9.4]),
  row(front, [-28.3, 9.4], [-28.3, 6.6], [-15.1, 6.6]),
  // The rails step out round the rings of slabs.
  row(front, [-12.9, 6.6], [-3.9, 6.6], [-3.3, 5.15], [2.5, 5.15], [3.1, 6.6], [5, 6.6], [5, 7.7]),
  row(front, [5.6, 4.9], [9, 4.9]),
  row(front, [14.8, 4.9], [17.6, 4.9]),
  row(front, [18, 7.7], [18, 6.6], [27.6, 6.6], [27.6, 7.7]),
  row(front, [28.2, 4.9], [31.3, 4.9]),
  row(front, [36.4, 4.9], [39.4, 4.9]),
  row(front, [39.8, 7.7], [39.8, 6.6], [43.2, 6.6], [43.8, 5.85], [48.6, 5.85], [49.2, 6.6], [53, 6.6]),
]

/** Clipped hedges: depth, height, then the line. The first three stand behind the parking. */
export const boxHedges: [depth: number, height: number, ...line: Point[]][] = [
  [1.2, 1.5, front(5.2, 8.3), front(11, 8.3)],
  [1.2, 1.5, front(12.1, 8.3), front(32.8, 8.35)],
  [1.2, 1.4, front(35, 8.2), front(40, 8.1)],
  [1, 0.9, [-1852.5, -2942.4], [-1849.4, -2940.7]],
  [1.3, 1.1, ne(-1.4, -13.4), ne(-1.4, -21)],
  // Ends of both ranges
  [0.85, 0.9, [-1850.6, -2905.9], [-1846.4, -2910.7]],
  [0.8, 0.95, ne(90.5, -3.3), ne(90.5, -10.2)],
  [1.1, 1.2, ne(88.5, -16.3), ne(88.5, -22.8)],
  [1.3, 1.2, ne(-1.4, -4), ne(-1.4, -11)],
  // Turning circle
  [1.1, 1, sw(1.2, -9.8), sw(9, -9.9)],
]
/** Hedges clipped to round tops beside both circles: depth, height, then the line. */
export const roundHedges: [depth: number, height: number, ...line: Point[]][] = [
  [1.5, 0.95, [-1860.4, -2926.4], [-1858, -2924.5]],
  [1.4, 0.9, [-1857.5, -2929.6], [-1855.3, -2928.1]],
  [1.3, 1.05, [-1857.6, -2921.4], [-1855.6, -2920.1], [-1853.9, -2919.4], [-1852.3, -2919.6]],
  [1.2, 0.95, [-1848.5, -2922.3], [-1848.1, -2924.6], [-1849.1, -2926.8]],
  [1.4, 1.1, [-1844.6, -2935.5], [-1842.6, -2934.2], [-1840.2, -2932.7]],
]
/** Dense shrubs: depth, height, leaf, then the line. */
export const hedges: [depth: number, height: number, leaf: number, ...line: Point[]][] = [
  // Garden
  [1.2, 1, 1, [-1848.7, -2930.9], [-1847.1, -2929.9]],
  [1.1, 1.3, 1, [-1861.9, -2947.8], [-1857.4, -2945.1]],
  // Recess beside the street
  [0.9, 1.1, 1, sw(23.6, 10.1), sw(23.6, 7.2)],
  [0.9, 1, 1, sw(28.2, 11.2), sw(28.2, 6.6)],
]
/** Low shrubs in the beds: height, leaf, then the line. */
export const shrubs: [height: number, leaf: number, ...line: Point[]][] = [
  ...(
    [
      [-59, -56.5, 6.6, 1, 0.6],
      [-52, -48.6, 6.9, 2, 0.55],
      [-45.5, -42, 7.3, 3, 0.55],
      [-38.4, -34, 7.2, 1, 0.6],
      [-27.6, -23.4, 7.4, 1, 0.55],
      [-21.4, -20, 5.7, 1, 0.4],
      [-18.6, -16.4, 5.8, 3, 0.45],
      [-11.4, -9.8, 5.6, 1, 0.4],
      [-12.2, -7, 7.5, 1, 0.7],
      [-6.2, -4, 7.5, 3, 0.75],
      [3.2, 4.6, 5.6, 1, 0.4],
      [3, 4.4, 7.6, 2, 0.6],
      [18.8, 20.4, 5.5, 3, 0.4],
      [24.4, 26.8, 5.6, 1, 0.45],
      [18.8, 27, 7.4, 1, 0.65],
      [40.6, 42.2, 5.6, 2, 0.4],
      [46.6, 49, 5.5, 1, 0.45],
      [40.8, 42.4, 7.4, 1, 0.6],
      [50.5, 52, 7.4, 1, 0.6],
    ] as const
  ).map(([t, T, o, leaf, height]): [number, number, ...Point[]] => [height, leaf, front(t, o), front(T, o)]),
  // Inside both rings of slabs
  [0.7, 1, front(-0.9, 11.8), front(0.7, 10.2)],
  [0.7, 2, front(45.3, 9.2), front(46.9, 9.6)],
]
/** Low arc of planting round the summer house. */
export const summerhouse: Point = [-1837.9, -2919.7]
export const arc: Point[] = Array.from({ length: 9 }, (_, i) => {
  const a = 2.5 + i * 0.34
  return [summerhouse[0] + 4.1 * Math.cos(a), summerhouse[1] + 4.1 * Math.sin(a)]
})
/** Raised timber planters on both sides of the terrace. */
export const planters: Point[][] = [
  [
    [-1869.7, -2939.4],
    [-1867.8, -2937.5],
    [-1866.2, -2935.4],
  ],
  [
    [-1863, -2946.6],
    [-1861.6, -2944.6],
    [-1858.9, -2942.9],
  ],
]
/** Rear and front middle of the pergola, and half its width. */
export const pergola = { from: [-1864, -2941.25] as Point, to: [-1860, -2937.6] as Point, half: 1.05 }
/** Turned to face the middle of the circle with the bird bath. */
export const benches: Point[] = [
  [-1854.1, -2921.4],
  [-1850, -2925.4],
]
export const birdbath: Point = [-1853.2, -2924.6],
  roses: Point = [-1849.1, -2935.7]
export const bollards: Point[] = [
  [-1861.5, -2932.3],
  [-1863.5, -2936.4],
  [-1859.8, -2942.4],
  [-1847.6, -2920.6],
  [-1849.8, -2931.8],
  [-1846, -2932.3],
  [-1844.2, -2917.5],
  [-1837.5, -2930],
  [-1827.2, -2927.7],
  [-1846.6, -2903.8],
]
/** Shelter for cycles, closed to walkers. */
export const shelter = { t: -19.4, o: 7.95, w: 6, d: 2.1 }
export const lamps: Point[] = [
  front(-26.2, 9.3),
  front(-11.6, 9.1),
  front(2.6, 8.7),
  front(24.6, 9.2),
  front(49.4, 7.6),
  front(-34.2, 8.2),
  front(-46.8, 7),
  [-1905.6, -2968.4],
  [-1887.5, -2962.5],
  [-1894.4, -2976.3],
]
export const cars: { t: number; o: number; paint: number }[] = [
  { t: 7.6, o: 6.3, paint: 1 },
  { t: 29.9, o: 6.3, paint: 6 },
  { t: 38, o: 6.3, paint: 3 },
]
export const tables: Point[] = [front(-34.6, 11.8), front(-37, 9.2), front(-33.4, 15.4)]

/**
 * Young trees: place, height and crown, then the shape and leaf. Heights follow
 * the aerial view of 2024. The 2019 survey found most of them bare.
 */
export type Young = [at: Point, height: number, crown: number, kind: 'slim' | 'round' | 'golden' | 'birch']
export const young: Young[] = [
  [front(-25, 7.5), 6.4, 1.9, 'slim'],
  [front(-8.6, 7.8), 6.9, 2.1, 'slim'],
  [front(-5, 7.7), 7.2, 2, 'slim'],
  [front(-1.4, 7.8), 6.6, 1.9, 'slim'],
  [front(20.4, 7.1), 6.7, 2.1, 'slim'],
  [front(23.2, 7.1), 7, 2.2, 'slim'],
  [front(26, 7.1), 6.5, 2, 'slim'],
  [front(41.4, 7.7), 6.6, 2.1, 'slim'],
  [front(51.2, 8), 5.8, 2.6, 'round'],
  [front(-0.1, 11), 5.6, 4, 'golden'],
  [front(-32.6, 7.6), 6.6, 2.6, 'birch'],
  [front(-43.4, 7.2), 6.2, 1.8, 'slim'],
  [front(-49.6, 7), 5.8, 2.2, 'birch'],
  [front(46.2, 9.4), 3.6, 2.4, 'round'],
  // Garden
  [[-1853.5, -2935.3], 5.6, 4.4, 'golden'],
  [[-1850.9, -2939.2], 5.4, 4.2, 'golden'],
  [[-1843.7, -2928.7], 4.8, 3, 'round'],
  [[-1857.4, -2934.9], 4.2, 2, 'birch'],
  [[-1855.2, -2930.4], 3.4, 2.2, 'round'],
  [[-1833.4, -2922.9], 3.8, 3, 'round'],
  [[-1843, -2907.2], 4, 2.8, 'round'],
  // Beside the paving. A mapped tree stands in the turning circle.
  [[-1882.2, -2956.6], 3.6, 1.7, 'slim'],
  [ne(29, 4.4), 4.6, 1.8, 'slim'],
]

const square = ([x, z]: Point, half: number): Quad => [
  [x - half, z - half],
  [x + half, z - half],
  [x + half, z + half],
  [x - half, z + half],
]
const box = (at: typeof front, t: number, o: number, w: number, d: number): Quad => [
  at(t - w / 2, o - d / 2),
  at(t + w / 2, o - d / 2),
  at(t + w / 2, o + d / 2),
  at(t - w / 2, o + d / 2),
]
/** The posts of the pergola. */
export const posts = (() => {
  const { from: a, to: b, half } = pergola,
    d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return [0, 1 / 3, 2 / 3, 1].flatMap((t) =>
    [-half, half].map((s): Point => [a[0] + u * d * t - v * s, a[1] + v * d * t + u * s])
  )
})()

type Wall = NonNullable<PlacePlan['walls']>[number]
type Solid = NonNullable<PlacePlan['solids']>[number]
export default {
  bounds: [-1948, -3009, -1812, -2885],
  ways: [
    ...[65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82].map((n) => 'w13699372' + n),
    'w1369726245',
    'w1369726246',
    'w1370038509',
    'w1370038510',
  ],
  walls: [
    ...rails.map((line, i): Wall => ['rails-' + i, line, 0.12, 1.25]),
    ...[...boxHedges, ...roundHedges].map(
      ([depth, height, ...line], i): Wall => ['clipped-' + i, line, depth * 0.95, height]
    ),
    ...hedges.map(([depth, height, , ...line], i): Wall => ['hedge-' + i, line, depth * 0.85, height]),
    ...shrubs.map(([height, , ...line], i): Wall => ['shrubs-' + i, line, 0.6, height]),
    ...planters.map((line, i): Wall => ['planter-' + i, line, 0.9, 0.9]),
    ['arc', arc, 0.6, 0.6],
  ],
  solids: [
    ['shelter', box(front, shelter.t, shelter.o, shelter.w, shelter.d), 2],
    ['summerhouse', square(summerhouse, 1.25), 2.4],
    ['birdbath', square(birdbath, 0.25), 1],
    ['roses', square(roses, 0.75), 0.9],
    ...posts.map((p, i): Solid => ['pergola-' + i, square(p, 0.09), 2.3]),
    ...benches.map((p, i): Solid => ['bench-' + i, square(p, 0.6), 0.8]),
    ...bollards.map((p, i): Solid => ['bollard-' + i, square(p, 0.1), 0.9]),
    ...lamps.map((p, i): Solid => ['lamp-' + i, square(p, 0.08), 5]),
    ...tables.map((p, i): Solid => ['table-' + i, square(p, 0.95), 0.9]),
    ...cars.map(({ t, o }, i): Solid => ['car-' + i, box(front, t, o, 4.3, 1.8), 1.45]),
    ...young.map(([p], i): Solid => ['stem-' + i, square(p, 0.13), 3]),
  ],
} satisfies PlacePlan
