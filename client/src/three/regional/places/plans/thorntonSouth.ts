import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Outline = [Vec2, Vec2, Vec2, Vec2]
/** Metres along Thornton Road from Huntingdon Road, then to the right of its mapped axis. */
export const road = (s: number, r: number): Vec2 => [
  -1847.8 + 0.5009 * s + 0.8655 * r,
  -2240.9 - 0.8655 * s + 0.5009 * r,
]
const row = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => road(flat[i * 2], flat[i * 2 + 1]))
/** Metres to the right of the shop front of the filling station, then out towards the pumps. */
export const forecourt = (u: number, v: number): Vec2 => [
  -1882.3 + 0.9201 * u - 0.3916 * v,
  -2305.05 + 0.3916 * u + 0.9201 * v,
]
/** The same in the frame of the canopy, from the middle of its edge towards the road. */
export const canopy = (u: number, v: number): Vec2 =>
  forecourt(2.67 + 0.9534 * u - 0.3017 * v, 18.91 + 0.3017 * u + 0.9534 * v)
const box = (at: typeof road, u: number, v: number, w: number, d: number): Outline => [
  at(u - w / 2, v - d / 2),
  at(u + w / 2, v - d / 2),
  at(u + w / 2, v + d / 2),
  at(u - w / 2, v + d / 2),
]

/** Canopy columns. Each one stands on a kerbed island with a pump on both long sides. */
export const columns: Vec2[] = [
  [-4.2, -3.7],
  [4.2, -3.7],
  [-4.2, -11.4],
  [4.2, -11.4],
]
export const totem: Vec2 = [18.3, 20.8]
/** Lamp columns stand at the back of the verges. The sign is the side they reach from. */
export const lamps: Vec2[] = [
  [29, -2.55],
  [70.5, 4.95],
  [91, -2.55],
  [126.3, 4.95],
  [156, -2.55],
  [188.6, 4.95],
  [224, -2.55],
  [257, 4.95],
  [285, -2.55],
  [316, 4.95],
]
export const nameSign: Vec2 = [20.4, -2.6]

/**
 * Parked cars: place, direction of the nose clockwise from up the road, and paint. The row by
 * the lawns and the two in the lay-by follow a survey day. The rest are estimates.
 */
export const cars: [s: number, r: number, turn: number, paint: number][] = [
  [71, -0.6, 0, 4],
  [120.6, -0.58, 0, 1],
  [138.4, -1.95, 0, 6],
  [146.6, -1.93, 180, 2],
  [165, -0.6, 0, 3],
  [177.2, -0.58, 0, 0],
  [183.4, -0.6, 0, 7],
  [212, -0.6, 0, 5],
  [87.1, 11.6, 90, 2],
  [120.2, 10.6, 270, 5],
  [110.4, -8.4, 90, 6],
]
export const visitors: [at: Vec2, turn: number, paint: number][] = [
  [canopy(-4.4, -5.9), 0, 3],
  [forecourt(13.2, -10.2), 95, 4],
]
const radians = (degrees: number) => (degrees * Math.PI) / 180
/** Body of a car, whose nose points a number of degrees clockwise from up the road. */
const body = ([x, z]: Vec2, heading: number): Outline => {
  const u = Math.sin(heading),
    v = Math.cos(heading)
  const at = (along: number, across: number): Vec2 => [x + u * along + v * across, z + v * along - u * across]
  return [at(-2.15, -0.9), at(2.15, -0.9), at(2.15, 0.9), at(-2.15, 0.9)]
}
/** Yaw of the nose from a direction clockwise from up Thornton Road. */
export const heading = (turn: number) => Math.atan2(0.5009, -0.8655) - radians(turn)
/** The same from the direction to the right along the shop front. */
export const alongShop = (turn: number) => Math.atan2(0.9201, 0.3916) - radians(turn)

export default {
  bounds: [-1909, -2513, -1685, -2259],
  homes: [
    'w171570888',
    'w171570904',
    'w171570897',
    'w171570891',
    'w171753915',
    'w171753908',
    'w171753916',
    'w171753912',
    'w171753911',
    'w543032571',
    'w543032572',
  ],
  ways: ['w4076057', 'w4076058'],
  unraised: ['w4076057'],
  // Crowns from the Environment Agency's 1 m survey, moved 0.6 m to match the map.
  trees: [
    [-1838.6, -2306.1, 6, 7],
    [-1848.2, -2316.4, 6.2, 8],
    [-1834, -2326, 7.1, 8.4],
    [-1864.6, -2335.9, 12.3, 6, 'Taxus'],
    [-1881.5, -2340.3, 8.4, 9.4],
    [-1875.2, -2352.2, 8.2, 9],
    [-1856.4, -2343.6, 6.3, 9],
    [-1861.4, -2346.8, 6.2, 9],
    [-1867.2, -2350.9, 12.6, 8.2],
    [-1832.5, -2339.9, 14.2, 11.2],
    [-1833.5, -2345.5, 14.2, 12.8],
    [-1824.4, -2342.7, 7.7, 10],
    [-1831.6, -2354.4, 7.1, 11],
    [-1832.4, -2360.3, 10.5, 10.4],
    [-1870.5, -2374, 6.7, 11],
    [-1867.6, -2379.6, 7.4, 9.6],
    [-1765.8, -2292, 6, 5.8],
    [-1758.6, -2297.8, 8.9, 6.6],
    [-1767.1, -2315, 6.4, 4.8],
    [-1759.2, -2310.8, 7.5, 4.4],
    [-1752.3, -2344.6, 6.8, 7.2],
    [-1747.9, -2323.5, 8.2, 6.4],
    [-1762.5, -2371.9, 6, 9],
    [-1759.3, -2376.8, 6, 8.4],
    [-1744.7, -2398.4, 10.4, 8],
  ],
  walls: [
    // Keep the open side of each planted line on its right.
    ['clipped-142', row(60.8, -5.2, 66.2, -5.2), 0.9, 1.8],
    ['clipped-140', row(80.9, -5.15, 93, -5.15), 0.8, 1.25],
    ['wild-142', row(80.5, -9, 80.5, -5.9), 0.8, 1.1],
    ['wild-138', row(98.2, -10.2, 98.2, -5.4), 1.3, 1.4],
    ['low-138', row(99.4, -9.2, 105.4, -9.2), 0.9, 0.9],
    ['clipped-brambles', row(67.7, 10.4, 67.7, 27), 0.8, 1.15],
    ['clipped-141', row(74.6, 9.2, 70.4, 9.2), 1.1, 1.5],
    ['tall-141', row(79.9, 9.5, 76.4, 9.4), 1.9, 2.2],
    ['tall-139', row(95.8, 10.7, 92.7, 11), 2.3, 2.1],
    ['tall-137', row(107, 10.1, 103.6, 10.3), 1.9, 1.8],
    ['wild-135', row(126.6, 11.9, 124.3, 10.4), 1.3, 1.2],
    ['wild-133', row(136.9, 14.6, 136.9, 8.6), 1.3, 2.1],
    ['clipped-133', row(144.6, 8.3, 137.9, 8.3), 0.9, 1.8],
    // Boundaries of the rear gardens. None was seen, so their lines, kinds and
    // heights are estimates.
    ['fence-141', row(90.2, 28.5, 90.2, 50), 0.16, 1.8],
    ['wild-139', row(107.2, 50, 107.2, 30.6), 1.1, 1.9],
    ['fence-137', row(123.6, 26.5, 123.6, 48), 0.16, 1.8],
    ['fence-142', row(80.7, -29.8, 80.7, -17.5), 0.16, 1.8],
    ['fence-140', row(97.6, -30, 97.6, -12), 0.16, 1.8],
    ['clipped-forecourt', [forecourt(-23.6, 9), forecourt(-12.3, 12.4)], 1, 1.35],
    ['wild-forecourt', [forecourt(-18.9, 9.2), forecourt(-18.7, 0.4)], 1.1, 1.6],
  ],
  solids: [
    ...columns.map(([u, v], i): [string, Outline, number] => ['pump-' + i, box(canopy, u, v, 3.3, 1.42), 1.9]),
    ['totem', box(forecourt, ...totem, 1.6, 0.6), 5],
    ['display', box(forecourt, -4.3, 0.55, 6.2, 1), 1],
    ['stores', box(forecourt, 8.75, -2.9, 1, 3), 1.8],
    ...lamps.map(([s, r], i): [string, Outline, number] => ['lamp-' + i, box(road, s, r, 0.18, 0.18), 3]),
    ['name', box(road, ...nameSign, 1.7, 0.16), 1.1],
    ...cars.map(([s, r, turn], i): [string, Outline, number] => [
      'car-' + i,
      body(road(s, r), heading(turn)),
      1.4,
    ]),
    ...visitors.map(([at, turn], i): [string, Outline, number] => [
      'visitor-' + i,
      body(at, alongShop(turn)),
      1.4,
    ]),
  ],
} satisfies PlacePlan
