import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// The edge of the playable area from west to east. The field fence stands on
// it, so the timber takes the place of the standard rail along this reach.
const axis: Vec2[] = [
  [-1993, -496],
  [-1893, -481],
  [-1599, -441.9],
]
const normals = axis.map((_, i): Vec2 => {
  const [a, b] = [axis[Math.max(0, i - 1)], axis[Math.min(axis.length - 1, i + 1)]]
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
})
/** A point `r` metres south of the fence, which stands near map `x`. Negative is towards the hedge. */
export function across(x: number, r: number): Vec2 {
  const i = Math.max(
    1,
    Math.min(
      axis.length - 1,
      axis.findIndex(([u]) => u >= x)
    )
  )
  const [a, b, n, m] = [axis[i - 1], axis[i], normals[i - 1], normals[i]],
    t = (x - a[0]) / (b[0] - a[0])
  return [x + r * (n[0] + (m[0] - n[0]) * t), a[1] + (b[1] - a[1]) * t + r * (n[1] + (m[1] - n[1]) * t)]
}
/** The stretch of a parallel line between two stations, with the bends between them. */
export function beside(from: number, to: number, r: number): Vec2[] {
  const [low, high] = [Math.min(from, to), Math.max(from, to)]
  const bends = axis.map(([x]) => x).filter((x) => x > low + 0.5 && x < high - 0.5)
  if (from > to) bends.reverse()
  return [from, ...bends, to].map((x) => across(x, r))
}

// Hedge belt. Each row has its distance from the fence, then the height and
// depth at stations along it. The leafy side is on the right, so rows from west
// to east face the path and the others face the buildings. Openings: the paved
// route at x -1905 to -1895, the boardwalk and ramp at -1879 to -1870, and the
// gate path at -1822.
export const belt: [r: number, stations: [x: number, height: number, depth: number][]][] = [
  [
    -6.9,
    [
      [-1923.4, 4.5, 3.2],
      [-1918, 5, 3.4],
      [-1910.5, 4.4, 3],
      [-1907, 3.6, 2.8],
    ],
  ],
  [
    -7.1,
    [
      [-1888, 4.4, 3.2],
      [-1883.4, 6.2, 3.6],
      [-1881.4, 5.4, 3.2],
    ],
  ],
  [
    -7.1,
    [
      [-1866.8, 5.8, 3.4],
      [-1861.8, 3.8, 3],
      [-1857.5, 4.4, 3.2],
      [-1851, 3.9, 3],
      [-1845, 5.1, 3.2],
      [-1837, 4.6, 3.2],
      [-1830, 6, 3.6],
      [-1826.4, 5.6, 3.4],
    ],
  ],
  [
    -7.1,
    [
      [-1818, 5.2, 3.2],
      [-1813.5, 6.4, 3.6],
      [-1803.5, 6.6, 3.6],
      [-1793, 4, 3],
      [-1782.5, 6.1, 3.6],
      [-1774, 4.4, 3],
      [-1766.5, 6, 3.4],
      [-1759, 4.9, 3.2],
      [-1748.5, 5.4, 3.2],
      [-1739, 6.4, 3.6],
      [-1733.4, 5.4, 3.2],
    ],
  ],
  [
    -10.4,
    [
      [-1887.2, 5.9, 2.8],
      [-1892.6, 6.2, 2.8],
    ],
  ],
  [
    -9.7,
    [
      [-1837, 3.4, 2.4],
      [-1847, 2.6, 2.4],
      [-1859, 3.1, 2.4],
    ],
  ],
  [
    -10.4,
    [
      [-1797.6, 5.2, 3],
      [-1804, 6.7, 3.4],
      [-1815.6, 5.4, 3.2],
    ],
  ],
]

export const fence = beside(-1899, -1732.6, 0)
/** Timber beside the paved route. The second length starts at the end of its steel rail. */
export const returns: Vec2[][] = [
  beside(-1905.4, -1899.6, -5.4),
  [
    [-1891.2, -485.95],
    [-1887.6, -485.45],
  ],
]
export const lamps = [-1887, -1865.2, -1845, -1818, -1791, -1764, -1737].map((x) => across(x, -5.2))
export const post = across(-1890.6, -4.95)

const upright = (
  name: string,
  [x, z]: Vec2,
  half: number,
  height: number
): NonNullable<PlacePlan['solids']>[0] => [
  name,
  [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
  ],
  height,
]

export default {
  bounds: [-1926, -496, -1728, -414],
  ways: ['w1215537393'],
  trees: [
    // North of the hedge, by the way in to the old laboratory.
    [-1744.5, -476, 6.4, 4],
    [-1738, -480.5, 6.7, 3.8],
    [-1732, -479.5, 6.5, 4],
    // Taller trees that stand out of the hedge.
    [-1883.2, -486.4, 6.6, 5],
    [-1866, -484.2, 6.2, 4.6],
    [-1828.6, -479.7, 7.6, 6.4, 'Quercus'],
    [-1813.5, -478.2, 6.9, 5],
    [-1804, -480.6, 7.1, 5.2],
    [-1782.5, -474.4, 6.4, 4.8],
    [-1738.5, -470.6, 7.6, 5.8],
  ],
  walls: [
    ...belt.map(([r, stations], i): NonNullable<PlacePlan['walls']>[0] => [
      'hedge' + i,
      beside(stations[0][0], stations.at(-1)![0], r),
      3.2,
      4.5,
    ]),
    ['fence', fence, 0.3, 1.1],
    ...returns.map((line, i): NonNullable<PlacePlan['walls']>[0] => ['return' + i, line, 0.2, 1.1]),
  ],
  solids: [...lamps.map((p, i) => upright('lamp' + i, p, 0.09, 4.9)), upright('sign', post, 0.06, 2.7)],
} satisfies PlacePlan
