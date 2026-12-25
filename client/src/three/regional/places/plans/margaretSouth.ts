import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
// Metres along a street, then to its right: St Margaret's Road from No. 18 to
// the turning head, and the two reaches of Bandon Road beside these homes.
const frame = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = (b[0] - a[0]) / d,
    v = (b[1] - a[1]) / d
  return (s: number, r: number): Vec2 => [a[0] + s * u - r * v, a[1] + s * v + r * u]
}
const straight = frame([-1883.3, -2570.5], [-1798.1, -2510.1])
/**
 * The front gardens of St Margaret's Road reach out from the mapped fences to
 * the surveyed edge, 6.2 m from the road. The road bends away before No. 13.
 */
export const main = (s: number, r: number): Vec2 => {
  const mapped = s < 35 ? 6.85 : 7.7,
    edge = 6.2 - 0.043 * Math.min(0, s)
  return straight(s, r < 10 ? 10 - ((10 - r) * (10 - edge)) / (10 - mapped) : r)
}
const mouth = frame([-1853.8, -2549.5], [-1885.7, -2506.2]),
  bandon = frame([-1885.7, -2506.2], [-1911.3, -2440.3])
type At = typeof main
const line = (at: At, ...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => at(flat[i * 2], flat[i * 2 + 1]))
const block = (at: At, s: number, S: number, r: number, R: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(s, r),
  at(S, r),
  at(S, R),
  at(s, R),
]
/** Low garden trees, from the same survey. */
const saplings: [x: number, z: number, height: number, crown: number][] = [
  [-1886.8, -2542.8, 6.1, 5],
  [-1865.8, -2521.8, 4.8, 5],
  [-1842.2, -2510.2, 4.6, 6.6],
  [-1847.8, -2502.8, 5.8, 7.6],
  [-1837.8, -2491.8, 4.6, 6.4],
  [-1863.2, -2466.2, 5, 4],
  [-1864.8, -2456.8, 5, 6.4],
  [-1767.2, -2476.2, 6.7, 6],
  [-1771.8, -2468.2, 6.7, 6.4],
]
type Wall = [name: string, line: Vec2[], depth: number, height: number]

// The first word of each name tells ../margaretSouth.ts what to draw.
export default {
  bounds: [-1904, -2571, -1774, -2439],
  homes: [
    'w172912822',
    'w172912833',
    'w172912803',
    'w172912761',
    'w172912773',
    'w172912830',
    'w172912815',
    'w238559417',
    'w172912769',
    'w172912754',
    'w172912831',
    'w172912770',
    'w172912819',
    'w171572747',
    'w171572752',
    'w171572765',
  ],
  trees: [
    ...saplings,
    // Survey positions, moved on to the map. Crowns are full widths.
    [-1881.2, -2525.2, 15.9, 11.8],
    [-1886.8, -2536.2, 7.1, 4],
    [-1896.8, -2548.2, 8.5, 5.2],
    [-1862.8, -2511.8, 7.7, 4.4],
    [-1857.2, -2509.6, 7.3, 3.8],
    [-1861.8, -2495.5, 10.8, 7.2],
    [-1852.8, -2494.2, 8.1, 7.2],
    [-1853.2, -2483.2, 10.2, 8.2],
    [-1879.2, -2500.4, 8.3, 6.4],
    [-1902.8, -2443.2, 9, 7.4],
    // Beside the garage court
    [-1769.8, -2457.8, 12.2, 9.4],
    [-1774.6, -2452.6, 9.4, 7],
    [-1779.2, -2447.2, 10, 8],
  ],
  walls: [
    // No. 11
    ['hedge-11', line(main, 0.8, 7.35, -2.7, 7.35), 0.6, 1],
    ['fence-11', line(main, -9, 7.5, -9.2, 12.8), 0.1, 1],
    // No. 13
    ['hedge-13a', line(main, 4.9, 7.3, 1.7, 7.3), 0.6, 1.2],
    ['hedge-13b', line(main, 8.2, 7.3, 6.2, 7.3), 0.6, 1.25],
    ['fence-13a', line(main, 12.7, 7.3, 12.7, 12.4), 0.1, 1],
    ['fence-13b', line(main, 12.7, 12.4, 12.7, 37), 0.1, 1.7],
    ['gate-13', line(main, 11.9, 12.4, 12.6, 12.4), 0.1, 1.75],
    // No. 15 and its flank on Bandon Road
    ['hedge-15a', line(main, 19.6, 7.35, 16, 7.35), 0.75, 1.95],
    ['hedge-15b', line(main, 28.8, 10.3, 28.8, 7.35, 21, 7.35), 0.65, 1.45],
    ['fence-15', line(main, 28.9, 10.7, 28.9, 19.6), 0.1, 1.2],
    ['hedge-15c', line(main, 28.7, 30.5, 28.8, 20), 0.8, 1.7],
    ['shrubs-15', line(main, 28.3, 36, 28.4, 31.2), 1.4, 2.2],
    ['gate-15', line(main, 12.8, 12.6, 14, 12.6), 0.1, 1.75],
    // No. 17, on the opposite corner
    ['hedge-17a', line(main, 47.4, 8.1, 42.2, 8.1, 42.2, 12.8), 0.7, 1.3],
    ['wall-17', line(main, 51.6, 8, 53.4, 8), 0.24, 0.5],
    ['wall-17b', line(main, 54.8, 8, 57.1, 8), 0.24, 0.5],
    ['hedge-17b', line(main, 42.1, 20.2, 42, 38.6), 0.9, 2.3],
    ['fence-17a', line(main, 57.3, 8.2, 57.3, 12.2), 0.1, 1],
    ['fence-17b', line(main, 57.3, 12.2, 57.3, 39.2), 0.1, 1.7],
    ['gate-17', line(main, 55.9, 12.2, 57.2, 12.2), 0.1, 1.75],
    // No. 19
    ['hedge-19a', line(main, 62.3, 8.15, 57.9, 8.15), 0.75, 1.85],
    ['hedge-19b', line(main, 66.2, 8.15, 63.9, 8.15), 0.65, 1.3],
    ['fence-19a', line(main, 69.7, 8, 69.7, 13), 0.1, 1],
    ['fence-19b', line(main, 69.7, 13, 69.8, 54.4), 0.1, 1.7],
    ['gate-19', line(main, 66.4, 13, 69.6, 13), 0.1, 1.8],
    ['gate-19b', line(main, 57.4, 13, 59.3, 13), 0.1, 1.8],
    // No. 21
    ['hedge-21', line(main, 76.3, 8.15, 70.2, 8.15), 0.65, 1.1],
    ['fence-21a', line(main, 83.4, 8, 83.4, 12), 0.1, 1.1],
    ['fence-21b', line(main, 83.4, 12, 83.4, 54.4), 0.1, 1.7],
    ['gate-21', line(main, 82, 14.9, 83.3, 14.9), 0.1, 1.8],
    // No. 23, beside Pilgrim's Way
    ['hedge-23a', line(main, 87.7, 8.2, 83.9, 8.2), 0.8, 2.1],
    ['wall-23a', line(main, 88.3, 8, 90.4, 8), 0.24, 0.5],
    ['wall-23b', line(main, 94.8, 8, 98.6, 8), 0.24, 0.5],
    ['hedge-23b', line(main, 103, 11.5, 102.6, 8.15, 99.2, 8.15), 0.75, 2],
    // Back of the gardens between the two streets
    ['fence-back', line(main, 42, 39.3, 57.3, 39.3, 57.2, 54.5, 93.6, 54.7), 0.1, 1.7],
    // No. 2A
    ['hedge-2A', line(mouth, 40, -6.4, 44.8, -6.45), 0.7, 1.15],
    ['shrubs-2A', line(mouth, 50.6, -7.1, 53.4, -7.6), 1.4, 2],
    ['fence-2A', line(main, 42.4, 54.2, 57.2, 54.5), 0.1, 1.7],
    ['gate-2A', line(main, 47, 50, 47, 54.2), 0.1, 1.75],
    // Nos 2 to 10
    ['shrubs-2', line(bandon, 4, -6.4, 6.2, -6.2), 1.2, 1.9],
    ['hedge-2', line(bandon, 10.4, -6, 13.2, -6), 0.7, 1.3],
    ['shrubs-2b', line(bandon, 14.8, -6.2, 16.6, -6.3), 1.2, 1.9],
    ['hedge-4', line(bandon, 17.4, -6, 22.7, -6), 0.65, 1.35],
    ['fence-4a', line(bandon, 27.4, -6, 27.4, -13), 0.1, 1],
    ['fence-4b', line(bandon, 27.4, -13, 27.5, -55), 0.1, 1.6],
    ['hedge-6', line(bandon, 32.4, -6, 38.1, -6), 0.65, 1.1],
    ['hedge-8', line(bandon, 38.7, -6, 44.4, -6), 0.75, 1.5],
    ['fence-8', line(bandon, 49.2, -6, 49.4, -13), 0.1, 1.3],
    ['wall-10', line(bandon, 53.4, -5.9, 56, -5.9), 0.24, 0.45],
    ['wall-10b', line(bandon, 57.4, -5.9, 59.2, -5.9), 0.24, 0.45],
    ['shrubs-10', line(bandon, 59.9, -6.3, 61.6, -6.3), 1.2, 1.9],
    ['fence-rear', line(main, 60, 64.7, 94.5, 61.2, 93.6, 54.7), 0.1, 1.7],
    ['fence-rear2', line(main, 94.5, 61.2, 97.9, 80.9, 68.6, 85.6), 0.1, 1.7],
    // North side of the garage court, and its west edge behind the garages
    ['court-north', line(main, 109.9, 23.4, 146.4, 19.7), 0.1, 1.8],
  ] satisfies Wall[],
  // Parts of the homes that stand outside their mapped outlines
  solids: [
    ['ext-17', block(main, 42.45, 46.4, 13.2, 19.4), 6],
    ['back-17', block(main, 47.9, 55.6, 18.5, 21.2), 3],
    ['garage-21', block(main, 78.6, 81.9, 10.9, 15), 2.7],
    ['back-2', block(bandon, 9.5, 16.2, -23.4, -21.3), 3],
    ['back-4', block(bandon, 16.4, 23.2, -23, -21.3), 3],
    ['back-6', block(bandon, 32, 38.4, -23.4, -21.5), 3],
    ['side-10', block(bandon, 57.5, 58.9, -20, -11.6), 6],
  ],
} satisfies PlacePlan
