import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Outline = [Vec2, Vec2, Vec2, Vec2]
/** One mapped corner of each building and the direction of its local +X. +Z is a quarter turn clockwise. */
export const frames = {
  exchange: [
    [-1858.2, -2224.2],
    [-0.813, -0.582],
  ],
  timbered: [
    [-1855.6, -2207.9],
    [0.772, 0.636],
  ],
  chalet: [
    [-1819.3, -2238.6],
    [0.847, 0.531],
  ],
  cream: [
    [-1805.5, -2259.3],
    [-0.881, -0.473],
  ],
  pair: [
    [-1808.2, -2274.7],
    [0.879, 0.477],
  ],
  finches: [
    [-1840.2, -2272.8],
    [0.494, -0.869],
  ],
  boarded: [
    [-1850.3, -2294],
    [-0.881, -0.473],
  ],
  infill: [
    [-1830.2, -2286.7],
    [0.51, -0.86],
  ],
  court: [
    [-1788.9, -2250.5],
    [-0.509, 0.861],
  ],
  split: [
    [-1767.5, -2204],
    [0.418, -0.909],
  ],
  bungalow: [
    [-1774.2, -2279],
    [0.878, 0.478],
  ],
  low: [
    [-1773.2, -2251.1],
    [-0.872, -0.489],
  ],
} satisfies Record<string, [Vec2, Vec2]>
/** Map point from local X and Z. */
export function spot(name: keyof typeof frames, u: number, v: number): Vec2 {
  const [[x, z], [ux, uz]] = frames[name]
  return [x + u * ux - v * uz, z + u * uz + v * ux]
}
/** The four corners of a rectangle in one of those frames. */
export const box = (at: keyof typeof frames, u: number, U: number, v: number, V: number): Outline => [
  spot(at, u, v),
  spot(at, U, v),
  spot(at, U, V),
  spot(at, u, V),
]

/** Concrete bollards at the edge of the exchange apron, in the frame of its front. */
export const bollards: Vec2[] = [
  [9.4, 3.7],
  [12.9, 2.5],
  [13.4, 0.4],
  [13.4, -1.9],
  [13.4, -4.2],
  [13.4, -6.5],
]

/** Between the cream house and the pair. The survey shows it 2.2 to 2.4 m high. */
export const tallHedge = [spot('cream', 0.4, 2), spot('cream', 9.6, 2)]
/** In front of the cream house, clear of its drive. */
export const roadHedge = [spot('cream', 19.6, -5.4), spot('cream', 19.4, -11.4)]
/** Laurel from the corner hedge of Huntingdon Road to the drive of Finches, seen in 2013. */
export const laurel = [spot('finches', -1.2, 3.5), spot('finches', 0.2, 4.25), spot('finches', 10.7, 4.32)]
// Leafy sides face the road, on the right of each line.
export const lowHedges = [
  [spot('pair', -12, 0), spot('pair', -1.8, 0)],
  [spot('pair', -12.1, 5.7), spot('pair', -12.1, 8.2)],
  [spot('pair', -12.1, -7.8), spot('pair', -12.1, -5.7)],
]

export default {
  bounds: [-1861, -2298, -1747, -2205],
  homes: [
    'w171570899',
    'w171570906',
    'w1436401359',
    'w171570908',
    'w171764977',
    'w171753914',
    'w171753917',
    'w171764982',
    'w171570907',
    'w171570895',
    'w171764975',
    'w1436401357',
    'w1436401356',
  ],
  // Garden crowns behind the trees of Huntingdon Road, from the Environment
  // Agency's 1 m survey, moved 1.3 m west to match the map.
  trees: [
    [-1771.8, -2236.5, 7.8, 6],
    [-1773.8, -2244.5, 9.7, 7],
    [-1787.8, -2267.5, 5.2, 4],
    [-1765.8, -2255.5, 10.2, 7],
    [-1757.2, -2255.5, 9.1, 6],
    [-1783.8, -2284.5, 9.2, 6],
    [-1752.8, -2289.5, 14.8, 6],
    [-1759.8, -2300.5, 8.8, 4],
  ],
  walls: [
    [
      'porch-rail',
      [spot('finches', 0.3, 0.3), spot('finches', 0.3, 3.25), spot('finches', 2.5, 3.25)],
      0.16,
      1.1,
    ],
    ['tall-hedge', tallHedge, 0.9, 2.2],
    ['road-hedge', roadHedge, 0.9, 1.7],
    ['laurel', laurel, 1, 1.95],
    ...lowHedges.map((line, i): [string, Vec2[], number, number] => ['low-hedge-' + i, line, 0.55, 0.9]),
  ],
  solids: [
    ['exchange-porch', box('exchange', 2.72, 4.92, 0, 1.1), 3],
    ['exchange-pier', box('exchange', 10.76, 11.2, -16.3, -15.86), 3],
    ...bollards.map(([u, v], i): [string, Outline, number] => [
      'bollard-' + i,
      box('exchange', u - 0.12, u + 0.12, v - 0.12, v + 0.12),
      0.9,
    ]),
    ['outside-stack', box('finches', 6, 7.6, 0, 0.56), 5],
    ['sun-room', box('boarded', 6.3, 10.25, -10.65, -8.6), 3],
  ],
} satisfies PlacePlan
