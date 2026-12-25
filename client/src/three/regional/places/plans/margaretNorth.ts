import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Points to the right of the middle of a line, then in front of it. */
const frame = (a: Vec2, b: Vec2) => {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    x = (b[0] - a[0]) / w,
    z = (b[1] - a[1]) / w
  return (u: number, v: number): Vec2 => [(a[0] + b[0]) / 2 + x * u - z * v, (a[1] + b[1]) / 2 + z * u + x * v]
}
/** Points along a mapped segment, then to its right. */
const along = (a: Vec2, b: Vec2) => {
  const from = frame(a, b),
    half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2
  return (s: number, r: number): Vec2 => from(s - half, r)
}
const main = along([-1883.3, -2570.5], [-1798.1, -2510.1])
/** Metres along the last straight of St Margaret's Road, then north of it. */
export const road = (s: number, n: number): Vec2 => main(s, -n)
export const head = along([-1792.4, -2497.6], [-1783.2, -2514.3]),
  drive = along([-1786, -2516.1], [-1770.1, -2541.3])
export const lane = along([-1798.1, -2510.1], [-1811.3, -2489.7]),
  laneEnd = along([-1811.3, -2489.7], [-1822.3, -2478.3])
export const at36 = frame([-1763.3, -2543.5], [-1754.2, -2538.5]),
  at40 = frame([-1763.9, -2527.6], [-1768.5, -2519.5]),
  at42 = frame([-1768.9, -2518], [-1774.7, -2508.4]),
  at44 = frame([-1777.3, -2504.9], [-1783.3, -2495.1]),
  at46 = frame([-1786.3, -2490.5], [-1792.3, -2480.7])

const box = (at: (u: number, v: number) => Vec2, u: number, v: number, w: number, d: number): Quad => [
  at(u - w / 2, v + d / 2),
  at(u + w / 2, v + d / 2),
  at(u + w / 2, v - d / 2),
  at(u - w / 2, v - d / 2),
]

/** Cars on the hardstandings, with the heading of the nose. */
export const cars: [name: string, at: Vec2, yaw: number, paint: number][] = [
  ['car-26', road(53.9, 7.5), 2.53, 3],
  ['car-34', road(100.5, 7.4), 2.53, 4],
  ['car-46', at46(-8.4, 1.6), -2.12, 0],
]

/** Loose planting in the gardens: position, size and kind. */
export const shrubs: [at: Vec2, size: number, kind: 'green' | 'gold' | 'purple' | 'grey'][] = [
  [road(33.2, 9.2), 0.9, 'grey'],
  [road(35.4, 9.3), 1.1, 'green'],
  [road(38.6, 9), 0.9, 'gold'],
  [road(56.7, 8.6), 1.2, 'green'],
  [road(66.6, 7), 1.9, 'green'],
  [road(68.4, 6.4), 1.8, 'green'],
  [road(77.1, 6.4), 1.9, 'purple'],
  [road(78.8, 8), 1.2, 'grey'],
  [road(82.6, 7.8), 1.3, 'green'],
  [road(98.2, 6.1), 0.9, 'grey'],
  [road(103.5, 5.9), 1.5, 'gold'],
  [road(104.4, 7.7), 2.5, 'purple'],
  [at42(1.2, 7), 1.9, 'green'],
  [at42(3.6, 1), 0.9, 'grey'],
  [at44(4.6, 1), 1, 'green'],
  [at46(4.9, 1.1), 1, 'gold'],
  [at40(3.6, 1), 1, 'green'],
  [at36(3.8, 1), 1.1, 'grey'],
]

/** Young or low trees. The shared trees would raise their crowns too high. */
export const saplings: [x: number, z: number, height: number, crown: number][] = [
  [...road(105.1, 8.9), 5.6, 3],
  [-1801.8, -2488.8, 6.8, 5],
  [-1826.2, -2493.2, 5.8, 5],
  [-1790.6, -2538.6, 5.8, 5.4],
  [-1784.2, -2551.2, 5.2, 5.4],
  [-1760.8, -2487.8, 5.7, 5],
]

const quads: [name: string, outline: Quad, height: number][] = [
  // An unmapped garage shared by the plots of 38 and 40, seen in the lidar.
  ['garage-40', box(at40, -7.1, -8.7, 3.6, 5.5), 2.5],
  ['bay-42', box(at42, 0, 0.3, 3, 0.6), 3],
  ['bay-44', box(at44, 1.4, 0.35, 3, 0.7), 3],
  ['bay-46', box(at46, 0.3, 0.35, 3, 0.7), 3],
  ...saplings.map(([x, z], i): [string, Quad, number] => [
    'stem-' + i,
    box((u, v) => [x + u, z + v], 0, 0, 0.3, 0.3),
    3,
  ]),
  // Shrubs that are too large to walk through.
  ...shrubs
    .filter(([, size]) => size >= 1.5)
    .map(([[x, z], size], i): [string, Quad, number] => [
      'shrub-' + i,
      box((u, v) => [x + u, z + v], 0, 0, size * 0.75, size * 0.75),
      size,
    ]),
  // The single-storey back of No. 34 runs past its outline.
  ['back-34', [road(98, 19), road(104.6, 19), road(104.6, 21.3), road(98, 21.3)], 3],
  ...cars.map(([name, [x, z], yaw]): [string, Quad, number] => {
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    return [name, box((u, v) => [x + u * c + v * s, z - u * s + v * c], 0, 0, 1.8, 4.4), 1.45]
  }),
]

// The first word of each wall names its planting or material in the painter.
// Hedges are leafiest on the right of their line, so that side faces the road.
export default {
  bounds: [-1859, -2600, -1750, -2469],
  homes: [
    'w172912806',
    'w172912776',
    'w172912765',
    'w172912814',
    'w172912825',
    'w172912756',
    'w172912823',
    'w172912824',
    'w172912762',
    'w172912811',
    'w172912780',
    'w172912753',
    'w172912775',
  ],
  ways: ['w4076153'],
  // Surveyed crowns, moved on to the map as in the terrain survey.
  trees: [
    [-1806.2, -2578.8, 19.8, 12.4],
    [-1805.2, -2558.8, 17.1, 11],
    [-1808.2, -2565.8, 16.3, 13.4],
    [-1795.2, -2556.8, 12.5, 8],
    [-1792.8, -2575.2, 8.1, 7.6],
    [-1788.8, -2576.2, 8.6, 6.8],
    [-1776.2, -2558.2, 14.2, 8.6],
    [-1746.8, -2556.2, 10.4, 4.8],
    [-1751.8, -2500.2, 7.4, 8.6],
    [-1757.2, -2493.2, 7.3, 8.4],
    [-1807.8, -2490.1, 8.9, 5.2],
    [-1816.8, -2476.2, 8.9, 7.4],
    [-1814.6, -2481.4, 7.2, 6],
    [-1816.2, -2493.8, 7, 5],
    [-1820.8, -2465.8, 11, 5.6],
    [-1823.8, -2458.8, 10.2, 6.6],
    [-1837.4, -2478.5, 8.3, 4.8],
    [-1854.2, -2450.8, 14.1, 8],
  ],
  walls: [
    ['privet-22', [road(30.8, 5.15), road(36.2, 5.15)], 0.55, 0.85],
    ['privet-party', [road(36.7, 5.2), road(36.7, 9.6)], 0.5, 1],
    ['shrubs-24', [road(37.6, 5.9), road(41, 5.9)], 1.7, 2.35],
    ['privet-24', [road(47.4, 5.2), road(47.4, 11)], 0.6, 1.4],
    ['privet-26', [road(48, 5.2), road(51.7, 5.2)], 0.65, 1.25],
    ['brick-26', [road(56.3, 5), road(59, 5)], 0.24, 0.62],
    ['privet-28', [road(62.7, 5.15), road(68, 5.15)], 0.55, 0.8],
    ['privet-30', [road(69.4, 5.2), road(69.4, 10.2)], 0.6, 1.2],
    ['beech-30', [road(74.7, 5.2), road(84.8, 5.2)], 0.7, 1.45],
    ['fence-32', [road(91.1, 5), road(91.1, 11.4)], 0.12, 1.1],
    ['brick-34', [road(92, 5), road(94.2, 5)], 0.24, 0.6],
    ['pale-34', [road(104, 5.05), road(105.95, 5.05), road(105.7, 12.4)], 0.12, 0.95],
    // Garden fences behind the row, as far as the plots of Thornton Road.
    ...[36.7, 47.4, 58.6, 69.4, 80.5, 91.1].map((x, i): [string, Vec2[], number, number] => [
      'rear-' + i,
      [road(x, i === 2 ? 22.4 : 21), road(x, 52.9)],
      0.08,
      1.7,
    ]),
    ['rear-end', [road(25, 53), road(103.8, 53)], 0.08, 1.7],
    // Side gates and the short fences that close the gaps between houses.
    ['gate-22', [road(24.9, 12.8), road(26.75, 12.8)], 0.1, 1.8],
    ['gate-24', [road(46.4, 12.6), road(48.65, 12.6)], 0.1, 1.8],
    ['gate-28', [road(68.4, 11.8), road(70.35, 11.8)], 0.1, 1.8],
    ['gate-32', [road(90.2, 11.8), road(92.15, 11.8)], 0.1, 1.8],
    ['gate-36', [at36(5.25, -1.4), at36(8.4, -1.4)], 0.1, 1.8],
    ['gate-38', [at40(-5.35, -6.2), at40(-4.65, -6.2)], 0.1, 1.8],
    ['gate-40', [at40(4.7, -1.2), at42(-5.7, -1.2)], 0.1, 1.8],
    // Turning head and drive.
    ['privet-46', [head(-1.8, -0.4), head(-1.8, -6.6)], 0.65, 1.1],
    ['beech-44', [head(13.7, 5.1), head(3.7, 5.1)], 0.6, 1.15],
    ['privet-44', [head(18.1, 5.2), at42(5.2, 0.8)], 0.5, 0.9],
    ['brick-42', [head(18.2, 4.85), head(20, 4.4)], 0.24, 0.55],
    ['privet-42', [drive(8.2, 3.7), drive(4.4, 3.7)], 0.6, 1.1],
    ['privet-40', [drive(8.5, 4), at40(4.9, 0.6)], 0.5, 1],
    ['brick-40', [drive(9.2, 3.5), drive(16.9, 3.5)], 0.24, 0.55],
    // Pilgrim's Way: hedges by the gardens to the west, and a belt of tall
    // growth in front of the garage walls.
    ['privet-lane', [[-1819.6, -2488.7], lane(23.2, 2.3), lane(12.3, 1.9)], 0.7, 1.7],
    [
      'wild-west',
      [
        [-1836.6, -2478.4],
        [-1833.4, -2484.4],
        [-1828.4, -2488.9],
        [-1819.6, -2488.7],
      ],
      1.3,
      2.4,
    ],
    [
      'privet-west',
      [
        [-1839.7, -2471.2],
        [-1836.6, -2478.4],
      ],
      0.8,
      1.9,
    ],
    [
      'gate-25w',
      [
        [-1837.4, -2471],
        [-1839.6, -2471.3],
      ],
      0.1,
      1.7,
    ],
    [
      'wild-belt',
      [lane(11, -3.6), lane(21.4, -3.5), laneEnd(1, -3), laneEnd(13.6, -2.9), laneEnd(18.2, -2.9)],
      1.7,
      2.5,
    ],
    [
      'wild-court',
      [
        [-1793, -2481.3],
        [-1797.4, -2484.1],
        [-1801.4, -2486.4],
      ],
      1.3,
      2.2,
    ],
    ['gate-25', [laneEnd(19.2, -2.9), [-1826.5, -2472.6]], 0.1, 1.7],
  ],
  solids: quads,
} satisfies PlacePlan
