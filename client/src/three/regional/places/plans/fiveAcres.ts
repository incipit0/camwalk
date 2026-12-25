import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
type Tree = [x: number, z: number, height: number, crown: number]

/** Car park grid in metres. S runs south-west along the aisle and T towards the avenue. */
export const park = (s: number, t: number): Vec2 => [
  -1841.9 - 0.6112 * s - 0.7915 * t,
  -1974.9 + 0.7915 * s - 0.6112 * t,
]
const block = (s: number, S: number, t: number, T: number): Quad => [
  park(s, t),
  park(S, t),
  park(S, T),
  park(s, T),
]
/** One wide bay near the entrance, then eleven of 2.5 m. */
export const bays = [3.6, ...Array.from({ length: 12 }, (_, i) => 7.2 + i * 2.5)]
export const cars: [bay: number, paint: number][] = [
  [2, 4],
  [5, 1],
  [6, 6],
  [10, 0],
]
export const bayCentre = (i: number) => (bays[i] + bays[i + 1]) / 2
export const parkHedge = [park(4, 8.9), park(37.6, 8.9)]

/** Railing between Five Acres and the field. The road lies to its right. */
export const rail: Vec2[] = [
  [-1872.6, -1932.6],
  [-1803, -1878.2],
]
export const railHedge: Vec2[] = [
  [-1872.1, -1933.2],
  [-1802.5, -1878.8],
]
/** Old field hedge, then the part of it that the new road left standing. */
export const oldHedges: Vec2[][] = [
  [
    [-1712, -1936],
    [-1722, -1921.4],
    [-1733.5, -1903.4],
    [-1744.4, -1886.8],
    [-1756, -1868.8],
    [-1769.4, -1849.6],
    [-1775.6, -1839.8],
  ],
  [
    [-1781, -1818.4],
    [-1776.2, -1814.6],
    [-1767.4, -1808.8],
    [-1759, -1803.2],
  ],
]
export const thickets: Vec2[][] = [
  [
    [-1804.6, -1853],
    [-1812.6, -1863.4],
  ],
  [
    [-1810.6, -1829.6],
    [-1809.8, -1839.6],
  ],
  [
    [-1826.4, -1802.6],
    [-1819.4, -1811.4],
  ],
]
export const benches: [x: number, z: number, yaw: number][] = [
  [-1807.4, -2010.8, -1.95],
  [-1809.7, -1990, -1.65],
  [-1841.6, -1930.6, -1.5],
  [-1785.2, -1876.4, 3.1],
]
/** Pull-up bars beside the gravel loop. */
export const bars: Vec2 = [-1807.6, -2002.4]

// Crowns of 2 m and more in lidar of about 2019, moved 1.3 m west, with about
// 3 m of growth. The points between them in both young woods are estimates.
export const young: Tree[] = [
  // Beside the roads and paths.
  [-1781.4, -1870.6, 6.6, 3.6],
  [-1804.4, -1999.4, 6.4, 3.8],
  [-1765.2, -1807.4, 7, 4.6],
  [-1772.2, -1811.8, 6.4, 4.6],
  [-1762.6, -1804.4, 6, 4.4],
  // Wood between the school field and the cycle link.
  [-1817.9, -1862.9, 6, 3.6],
  [-1810.7, -1858.4, 5.6, 3.4],
  [-1803.9, -1855.6, 6.2, 3.8],
  [-1814.6, -1853.2, 5.2, 3.2],
  [-1807.4, -1848.8, 6.4, 3.8],
  [-1820.6, -1855.4, 5.8, 3.6],
  [-1812.2, -1843.6, 6.1, 3.6],
  [-1826.8, -1847.6, 5.4, 3.4],
  [-1819.4, -1844.8, 6.5, 4],
  [-1813.4, -1834, 5.9, 3.6],
  [-1823.4, -1836.8, 6.2, 3.8],
  [-1831.8, -1838.4, 5.5, 3.4],
  [-1811.8, -1824.6, 5.6, 3.4],
  [-1819.6, -1827.6, 6.3, 3.8],
  [-1829.4, -1828.2, 6, 3.6],
  [-1838.8, -1830.4, 5.3, 3.2],
  [-1816.2, -1816.4, 6, 3.6],
  [-1824.8, -1818.2, 5.6, 3.4],
  [-1834.6, -1819.8, 6.4, 3.8],
  [-1845.2, -1821.4, 5.7, 3.4],
  [-1823.8, -1806.8, 6.2, 3.8],
  [-1831.4, -1809.4, 5.8, 3.4],
  [-1841.6, -1811.2, 6.1, 3.6],
  [-1832.6, -1797.6, 5.5, 3.4],
  [-1840.2, -1801.4, 6, 3.6],
  [-1836.4, -1788.6, 5.6, 3.4],
  // Narrow wood along the south-east edge of the field.
  [-1763.6, -1887.4, 4.8, 3],
  [-1759, -1892.6, 5.4, 3.4],
  [-1754.6, -1897, 4.6, 3],
  [-1753.4, -1903.4, 5.2, 3.2],
  [-1748.4, -1901.6, 5.6, 3.4],
  [-1746.6, -1908.4, 4.8, 3],
  [-1743.4, -1913, 5.4, 3.4],
  [-1740.6, -1918.6, 5, 3.2],
  [-1737.4, -1923.4, 5.5, 3.4],
  [-1734.4, -1929.4, 4.8, 3],
]
const upright = (name: string, x: number, z: number, half: number, height: number): [string, Quad, number] => [
  name + '-' + x + '-' + z,
  [
    [x - half, z - half],
    [x - half, z + half],
    [x + half, z + half],
    [x + half, z - half],
  ],
  height,
]

export default {
  bounds: [-1895, -2062, -1694, -1786],
  ways: [
    'w454542120',
    'w1547981254',
    'w501347180',
    'w501347240',
    'w1002078861',
    'w501347218',
    'w501347245',
    'w920886694',
    'w1234933222',
    'w1388501061',
  ],
  walls: [
    ['rail', rail, 0.2, 1.1],
    ['rail-hedge', railHedge, 0.8, 1.1],
    ['park-hedge', parkHedge, 0.9, 1.1],
    ...oldHedges.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 2.2, 3]),
    ...thickets.map((line, i): [string, Vec2[], number, number] => ['thicket-' + i, line, 2.2, 1.6]),
    // The four posts stand in a line at right angles to the path.
    [
      'bars',
      [
        [bars[0] - 1.7, bars[1] + 1.05],
        [bars[0] + 1.7, bars[1] - 1.05],
      ],
      0.2,
      2.2,
    ],
  ],
  solids: [
    ...young.map(([x, z]) => upright('stem', x, z, 0.15, 2.5)),
    ...benches.map(([x, z]) => upright('bench', x, z, 0.6, 0.8)),
    ...cars.map(([i]): [string, Quad, number] => [
      'car-' + i,
      block(bayCentre(i) - 0.92, bayCentre(i) + 0.92, 3.3, 7.7),
      1.4,
    ]),
    ['stands', block(-4.2, -3, 0.6, 6.6), 0.9],
  ],
} satisfies PlacePlan
