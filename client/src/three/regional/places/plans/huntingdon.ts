import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
// The mapped axis of Huntingdon Road, from the fork by the filling station past
// Eddington Avenue to the playing field path. The real carriageway lies about
// 2 m north-east of it.
const axis: Vec2[] = [
  [-1932.9, -2314.6],
  [-1881.6, -2271.5],
  [-1847.8, -2240.9],
  [-1835.4, -2230.4],
  [-1792, -2193.7],
  [-1773.4, -2178],
  [-1734.1, -2146.7],
  [-1724.7, -2139.4],
  [-1691.4, -2112.2],
  [-1674.8, -2100.4],
]
const legs = axis.slice(1).map((b, i) => {
  const a = axis[i],
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { a, b, d, x: (a[1] - b[1]) / d, z: (b[0] - a[0]) / d }
})
/** A point s metres south-east along the axis and o metres to its south-west side. */
export function on(s: number, o: number): Vec2 {
  let i = 0
  while (i < legs.length - 1 && s > legs[i].d) s -= legs[i++].d
  const { a, b, d } = legs[i],
    t = s / d
  // Neighbouring legs share the normal at their joint, so offsets stay continuous.
  const [p, q] = [i - 1, i + 1].map((j) => {
    const other = legs[j] ?? legs[i]
    return [(legs[i].x + other.x) / 2, (legs[i].z + other.z) / 2]
  })
  return [
    a[0] + (b[0] - a[0]) * t + (p[0] + (q[0] - p[0]) * t) * o,
    a[1] + (b[1] - a[1]) * t + (p[1] + (q[1] - p[1]) * t) * o,
  ]
}
/** A point t metres up Thornton Road from the same axis and r metres to its right. */
export const thornton = (t: number, r: number): Vec2 => [
  -1847.8 + 0.501 * t + 0.8655 * r,
  -2240.9 - 0.8655 * t + 0.501 * r,
]
const row = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => on(flat[i * 2], flat[i * 2 + 1]))

// North-east side. Every line runs south-east, with the road on its right.
export const northHedge = row(3, -7, 14, -8.7, 23.6, -9.2)
/** Clipped ivy and privet, carried round the corner into Thornton Road. */
export const cornerHedge = [
  ...row(71, -9.9, 95, -10, 99.5, -10.6, 101.6, -12),
  thornton(15, -6.6),
  thornton(30, -6.4),
]
export const shed = { s: 83.5, o: -13.6, w: 10, d: 3.6 }
export const darkFence = [
  thornton(21, 7.6),
  thornton(16.5, 7.8),
  ...row(119.6, -14, 121.6, -12.4, 125.5, -11, 131, -10.2, 150, -10.1),
]
export const greyFence = row(150, -10.1, 160.2, -10.6)
export const copperHedge = row(160.4, -10.7, 164.4, -10.9)
export const wall = row(165, -10.8, 182, -10.4, 200, -10.6, 203, -11, 204, -12, 204.2, -13.4)
export const secondWall = row(210.6, -13, 210.6, -11.6, 211.4, -11, 220, -11.1)

// South-west side
export const beltFence = row(4, 7.6, 10, 8.1, 20, 8.4, 50, 8.4, 62, 8.1)
/** Undergrowth below the tall trees. */
export const undergrowth = row(3, 12.6, 20, 12.9, 45, 12.6, 62, 13.4, 76, 11.7, 93, 11.6)
export const beltHedge = row(62.4, 8.4, 70, 7.9, 80, 7.5, 94, 7.3)
export const exchangeHedge = row(120.6, 7.4, 119.9, 19, 120.6, 34)
export const frontHedge = row(121.4, 7.1, 138.6, 7, 139.8, 8.6, 140.8, 15)
export const lowFence = row(147, 7.6, 147.6, 6.4, 170, 6.3, 191.6, 6.3)
export const ivyWall = row(192.2, 6.3, 203.6, 6.4)
export const railing = row(204.2, 6.5, 210, 7.5, 215, 9.5, 219, 11.2)
export const pathRailing: Vec2[] = [on(232.6, 11.4), [-1761.6, -2150.6]]

// Street furniture as distance along the road and offset.
export const island = { from: 84, to: 95.5 }
export const guardRails = [row(88.6, -1.9, 85.4, -0.9, 88.6, 0.1), row(91, -1.9, 94.2, -0.9, 91, 0.1)]
export const shelter = { s: 147.4, o: -5.75, w: 3.4, d: 1.15 }
export const cabinet = { s: 153, o: -9.65, w: 1.3, d: 0.5 }
export const bench = { s: 127, o: -9.9, w: 1.6, d: 0.6 }
/** Lamps lean over the road from both sides. */
export const lamps: Vec2[] = [
  [8, -7],
  [40.5, -8.7],
  [80, -8.7],
  [122.5, -9.3],
  [157, -9.3],
  [190, -9.3],
  [219.6, -10.2],
  [30, 7.8],
  [68, 7.8],
  [106, 5.95],
  [135, 5.95],
  [165, 6.12],
  [190, 5.95],
]
export const poles: Vec2[] = [
  [24.5, -9],
  [100.4, -13],
  [203.9, 5.95],
]
export const bins: Vec2[] = [
  [129.4, -9.7],
  [183.6, 5.6],
]
/** Clipped evergreens behind the corner fence, with their radius. */
export const evergreens: [s: number, o: number, r: number][] = [
  [124.6, -13.6, 1.1],
  [127.4, -12.8, 1.15],
  [130.4, -12.2, 1.05],
  [133.4, -12, 0.95],
  [136.4, -11.9, 0.9],
]

type Solid = [name: string, outline: [Vec2, Vec2, Vec2, Vec2], height: number]
/** Keep-left bollards at both ends of the refuge, 0.9 m left of the axis. */
export const refugeEnds = [84.8, 94.7]
const box = (s: number, o: number, w: number, d: number): Solid[1] => [
  on(s - w / 2, o - d / 2),
  on(s + w / 2, o - d / 2),
  on(s + w / 2, o + d / 2),
  on(s - w / 2, o + d / 2),
]

export default {
  bounds: [-1942, -2324, -1756, -2150],
  ways: ['w1032682137', 'w1032682142', 'w1032682141', 'w1032682143', 'w1032682139', 'w204826651', 'w747028910'],
  // The mapped width is 8 m. Strips beside it would lie in the cycle lanes, up to 4 m inside the kerbs.
  unraised: ['w1032682137', 'w1032682142', 'w1032682141', 'w1032682143'],
  // Crowns from the Environment Agency's 1 m survey, moved 1.3 m west to match
  // the map. Trunks stand behind the footways where a crown hangs over them.
  trees: [
    [-1923.9, -2321.6, 11.1, 12],
    [-1939.9, -2301.5, 17.9, 12],
    [-1944.8, -2292.5, 16.7, 8],
    [-1929.6, -2299.6, 15.2, 16],
    [-1929.9, -2293.5, 16.3, 16],
    [-1935.8, -2283.5, 18.7, 12],
    [-1942.7, -2273.5, 7.7, 4],
    [-1906.8, -2309.5, 7.3, 4],
    [-1927.8, -2282.5, 17, 16],
    [-1931.8, -2271.5, 17.8, 8],
    [-1916.8, -2288.5, 11.3, 8],
    [-1941.8, -2248.5, 15.8, 16],
    [-1934.8, -2250.5, 15, 16],
    [-1926.8, -2254.5, 15.5, 6],
    [-1919.9, -2262.5, 22.8, 16],
    [-1933.8, -2243.5, 15.8, 6],
    [-1911.8, -2257.5, 25.1, 16],
    [-1899.8, -2270.5, 24, 16],
    [-1917.8, -2245.5, 18.4, 16],
    [-1904.8, -2260.5, 25.8, 16],
    [-1896.8, -2264.5, 24.7, 16],
    [-1894.8, -2259.5, 26.1, 16],
    [-1901.9, -2250.5, 24.1, 16],
    [-1908.8, -2239.5, 17.3, 16],
    [-1921.8, -2224.5, 18.2, 16],
    [-1864.7, -2285.5, 12.2, 7],
    [-1884.9, -2261.5, 16.5, 16],
    [-1916.8, -2224.4, 18.1, 16],
    [-1867.9, -2275.5, 10, 6],
    [-1901.8, -2234.5, 17, 16],
    [-1915.8, -2218.5, 17.8, 16],
    [-1895.8, -2238.5, 18, 16],
    [-1880.8, -2253.5, 16.4, 16],
    [-1887.8, -2242.4, 19.1, 10],
    [-1888.8, -2228.5, 17.1, 16],
    [-1856.4, -2263.8, 10.9, 8],
    [-1873.8, -2244.5, 19.3, 16],
    [-1892.8, -2219.5, 17.3, 16],
    // Moved clear of the drive beside the exchange
    [-1874.1, -2237.4, 19.2, 16],
    [-1879.9, -2229.2, 18.4, 12],
    [-1898.8, -2203.5, 17.2, 10],
    [-1825.8, -2258.5, 9.8, 12],
    // Clear of the wall of the exchange
    [-1876.4, -2191.5, 5.6, 5],
    [-1846.1, -2228.2, 15.3, 8],
    // The dark conifer between the two houses at the corner
    [-1809.8, -2246.5, 18, 10, 'Taxus'],
    [-1863.8, -2180.5, 12.8, 10, 'Taxus'],
    [-1835.8, -2210.5, 6.2, 6],
    // Tall pines behind the white house. The survey caught only their tips, so
    // their spread follows the photographs.
    [-1831.8, -2202.5, 24.3, 9, 'Taxus'],
    [-1837.8, -2193.5, 21.1, 9, 'Taxus'],
    [-1799.8, -2238.5, 12.5, 8],
    [-1851.8, -2174.5, 17, 10, 'Taxus'],
    [-1824.8, -2205.5, 13.2, 16],
    [-1844.8, -2180.5, 19.1, 8.5, 'Taxus'],
    [-1809.2, -2197, 19.1, 12],
    [-1837.8, -2159.5, 16.2, 16],
    [-1784.8, -2219.5, 16.3, 16],
    [-1784.8, -2213.5, 15.8, 16],
    [-1799.8, -2188.5, 15.1, 16],
    [-1785.1, -2204.3, 14.8, 16],
    [-1804.8, -2180.6, 14.6, 10],
    [-1819.8, -2155.5, 7.8, 6],
    [-1780.3, -2200.3, 14.1, 16],
    [-1811.7, -2160.5, 11.2, 6],
    [-1802.8, -2165.5, 9, 6],
    [-1774.3, -2195.3, 12.7, 12],
    [-1790.8, -2170.4, 18, 10],
    // Moved off the edge of the private drive
    [-1767.1, -2198.2, 12.9, 6],
    [-1783.7, -2175.4, 9.8, 12],
    [-1758.8, -2201.5, 8.2, 11],
    [-1758.8, -2194.5, 11, 16],
    [-1777.8, -2162.5, 14.3, 10],
    [-1754.8, -2186.5, 9.6, 12],
    [-1757.8, -2182.5, 10.9, 6, 'Taxus'],
    // Seen in the photographs but merged with larger crowns in the survey:
    // the magnolia by the corner, and the slender row behind the first wall.
    [...thornton(23, -10.6), 5.6, 5, 'Magnolia'],
    [...on(166.4, -13.4), 13, 7.6],
    [...on(171, -13.2), 14.5, 3.6],
    [...on(174.6, -14), 15.5, 3.8],
    [...on(178, -13.3), 14, 3.4],
    [...on(181.2, -14.3), 16, 3.8],
  ],
  walls: [
    ['north-hedge', northHedge, 1.1, 1.7],
    ['corner-hedge', cornerHedge, 1.1, 2.1],
    ['dark-fence', darkFence, 0.16, 1.8],
    ['grey-fence', greyFence, 0.16, 1.8],
    ['copper-hedge', copperHedge, 1.1, 2.4],
    ['wall', wall, 0.3, 1.9],
    ['second-wall', secondWall, 0.3, 1.9],
    ['belt-fence', beltFence, 0.16, 1.7],
    ['belt-hedge', beltHedge, 1.3, 1.8],
    ['undergrowth', undergrowth, 2, 3.2],
    ['exchange-hedge', exchangeHedge, 1.1, 1.9],
    ['front-hedge', frontHedge, 1.1, 1.8],
    ['low-fence', lowFence, 0.16, 1.5],
    ['ivy-wall', ivyWall, 0.5, 1.6],
    ['railing', railing, 0.9, 1.3],
    ['path-railing', pathRailing, 0.2, 1.1],
    ...guardRails.map((line, i): [string, Vec2[], number, number] => ['island-' + i, line, 0.1, 1]),
  ],
  solids: [
    ...refugeEnds.map((s, i): Solid => ['keep-left-' + i, box(s, -0.9, 0.36, 0.36), 1]),
    ['shed', box(shed.s, shed.o, shed.w, shed.d), 2.9],
    ['shelter', box(shelter.s, shelter.o, shelter.w, shelter.d), 2.3],
    ['cabinet', box(cabinet.s, cabinet.o, cabinet.w, cabinet.d), 1.2],
    ['bench', box(bench.s, bench.o, bench.w, bench.d), 0.9],
    ...[...lamps, ...poles].map(([s, o], i): Solid => ['post-' + i, box(s, o, 0.18, 0.18), 3]),
    ...bins.map(([s, o], i): Solid => ['bin-' + i, box(s, o, 0.5, 0.5), 1]),
    ...evergreens.map(([s, o, r], i): Solid => ['evergreen-' + i, box(s, o, r * 1.7, r * 1.7), 2.3]),
  ],
} satisfies PlacePlan
