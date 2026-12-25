import type { PlacePlan } from '../../places'

type Point = [number, number]
type Quad = [Point, Point, Point, Point]
const beside =
  (x: number, z: number, dx: number, dz: number) =>
  (s: number, r: number): Point => [x + dx * s - dz * r, z + dz * s + dx * r]
/** Metres south-east of the crossroads along the main street, then metres to the right. */
export const main = beside(-1840, -2866.2, 0.7848, 0.6198),
  /** Metres down w375554318 from the crossroads, then metres to the right. */
  south = beside(-1840, -2866.2, -0.6192, 0.7852)

/**
 * The thorn belt from west to east: map X/Z of its foot beside the path, then the
 * depth and the heights of the thorn and of the bramble in front. Between the two
 * runs lies a gap to the field.
 */
type Growth = [x: number, z: number, depth: number, thorn: number, bramble: number]
export const belt: Growth[][] = [
  [
    [-1922.9, -3043.7, 6.3, 2.6, 1.5],
    [-1913.3, -3036.8, 6.5, 4, 2.6],
    [-1902.5, -3025.5, 7.2, 3.6, 1.9],
    [-1890.9, -3019.4, 5.2, 3.9, 2.7],
    [-1878.5, -3011, 4.8, 3.6, 2.5],
    [-1867, -3000.7, 5.9, 4.1, 2.8],
    [-1855.7, -2993.1, 5.3, 3.2, 2.2],
    [-1846.8, -2983.6, 6.3, 4.5, 2.4],
    [-1833.2, -2975.8, 5.3, 3.7, 2.7],
    [-1822.8, -2964.8, 7.2, 4.6, 2.5],
    [-1811.5, -2956.9, 6.9, 4.1, 2.9],
    [-1801.8, -2946.8, 8.1, 4.5, 2.7],
    [-1789.7, -2938.3, 6.4, 3.8, 2.2],
    [-1778.1, -2930.1, 6.2, 3.4, 1.9],
    [-1766.7, -2920.6, 6.7, 3, 1.8],
    [-1756.2, -2910.6, 8, 3.3, 2.1],
    [-1744.6, -2903.1, 7.6, 3, 1.8],
    [-1735.8, -2895, 7.2, 2.8, 1.6],
  ],
  [
    [-1730.7, -2890.5, 8, 2.7, 1.5],
    [-1722.6, -2884.2, 8.6, 3.2, 1.4],
    [-1710.9, -2876.8, 7.1, 3.3, 1.9],
    [-1699.4, -2867.8, 6.7, 3, 2.2],
    [-1689.5, -2857, 8.8, 3.8, 2.3],
    [-1678.3, -2848.1, 8.6, 3.4, 1.7],
    [-1665.8, -2840.9, 8.9, 5.2, 2.9],
    [-1653.3, -2833.4, 9.4, 4.9, 2.3],
    [-1643.2, -2823.3, 8.9, 3.9, 2.2],
    [-1631.4, -2814.5, 8.5, 4.2, 1.9],
    [-1619.3, -2805.6, 8.5, 4, 2.2],
    [-1610, -2799.5, 8, 4, 2],
  ],
]

/** The tall hedge between the green and Girton Green, its open side on the right. */
export const screen: [line: Point[], depth: number, height: number] = [
  [main(-25, -5.9), main(-25.2, -14), main(-25.2, -21.6)],
  2.4,
  3.4,
]
/** Shrubs at the street end of that hedge, with their heights. */
export const foot: [at: Point, height: number][] = [
  [main(-25.9, -5.35), 1.7],
  [main(-24.9, -5.15), 1.4],
  [main(-23.95, -5.5), 1.9],
]
/** Rows of separate low shrubs on the green: both ends, how many, depth and height. */
export const shrubs: [from: Point, to: Point, count: number, depth: number, height: number][] = [
  [main(-20.2, -5.1), main(-14.2, -5.1), 7, 1, 1.25],
  [main(-5.3, -8.4), main(-5.25, -15.4), 7, 1.1, 1.05],
  [main(-19.6, -12.2), main(-16.4, -11.4), 4, 1.4, 1.15],
]

/** Young trees: place, height and crown. */
const saplings: [x: number, z: number, height: number, crown: number][] = [
  [...main(-23.6, -4.95), 3.8, 2.2],
  [...main(-17.4, -9.6), 3.4, 2.2],
  [-1766.6, -2912.8, 2.6, 1.5],
  [-1753, -2902.6, 2.4, 1.4],
  [-1746.9, -2897.2, 3.8, 2.2],
  [-1729.6, -2883.8, 2.5, 1.5],
  [-1719.6, -2875.5, 3, 1.8],
  // The survey crown leans over the kerb. The place of its stem beside it is estimated.
  [-1669.6, -2836.4, 4.2, 2.6],
]
/** Lamps with the side of the street that their arms reach over. */
export const lamps: [street: typeof main, s: number, r: number][] = [
  [main, -60.9, -4.72],
  [main, -48.4, 4.72],
  [main, -12.4, -4.72],
  [south, 11.6, -4.75],
  [south, 39, 4.72],
]
export const car: Point = main(-7.6, -5.65)
export const sign: Point = main(-11.95, 4.6)

const post = ([x, z]: Point, half: number): Quad => [
  [x - half, z - half],
  [x + half, z - half],
  [x + half, z + half],
  [x - half, z + half],
]
/** The dense middle of the belt, between two stations. */
const thicket = (
  [x, z, depth]: Growth,
  [u, v, next]: Growth,
  i: number
): NonNullable<PlacePlan['walls']>[number] => {
  const d = Math.hypot(u - x, v - z),
    back = (depth + next) / 4 + 0.1
  const at = (p: number, q: number): Point => [p + ((v - z) / d) * back, q - ((u - x) / d) * back]
  return ['belt-' + i, [at(x, z), at(u, v)], back * 2 - 0.9, 2]
}

export default {
  bounds: [-1925, -3051, -1605, -2798],
  ways: [
    'w1369947957',
    'w1369947958',
    'w1369947959',
    'w375554318',
    // The paved table at the junction beside Girton Green
    'w1369947954',
    'w1369947955',
    'w1369947956',
    'w486138182',
    'w486138213',
    'w679235528',
  ],
  trees: [
    ...saplings,
    // Thorn and field maple that stand above the belt
    [-1906.4, -3034.4, 6.6, 4, 'Crataegus'],
    [-1843.2, -2985.8, 6.6, 4.2, 'Crataegus'],
    [-1812.4, -2963.2, 6.8, 4.2, 'Crataegus'],
    [-1799.6, -2951.8, 6.6, 4.4, 'Crataegus'],
    [-1661.3, -2840.6, 8, 4.8, 'Acer'],
    [-1652.4, -2838.6, 8.2, 5, 'Acer'],
    [-1631.2, -2821.8, 8.8, 5.2, 'Acer'],
    [-1617.4, -2811.6, 8, 4.6, 'Acer'],
  ],
  walls: [
    ...belt.flatMap((run, i) => run.slice(1).map((next, j) => thicket(run[j], next, i * 50 + j))),
    ['screen', screen[0], 2, screen[2]],
    ['foot', [foot[0][0], foot[2][0]], 1, 1.5],
    ...shrubs.map(([a, b, , depth, height], i): NonNullable<PlacePlan['walls']>[number] => [
      'shrubs-' + i,
      [a, b],
      depth * 0.85,
      height,
    ]),
  ],
  solids: [
    ...lamps.map(([at, s, r], i): [string, Quad, number] => ['lamp-' + i, post(at(s, r), 0.09), 6]),
    ['sign', post(sign, 0.06), 2.2],
    ['car', [main(-9.8, -6.55), main(-5.4, -6.55), main(-5.4, -4.75), main(-9.8, -4.75)], 1.45],
  ],
} satisfies PlacePlan
