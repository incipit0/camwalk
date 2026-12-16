import type { Vec2 } from '../geo'

// Axes follow Pembroke's Old Court, rotated from the OSM metre grid.
// Local (0, 0) is the pavement end of the Porters' Lodge passage.
export const gate: Vec2 = [51.76, 241.65]
export const collegeYaw = Math.asin(0.462)
const c = Math.cos(collegeYaw),
  s = Math.sin(collegeYaw)
export const pembrokeIds = new Set(['w15387748', 'w136601301', 'w140233528', 'w136601302', 'w136601303'])

export function collegePoint(x: number, z: number): Vec2 {
  return [gate[0] + c * x + s * z, gate[1] - s * x + c * z]
}
function local(x: number, z: number): Vec2 {
  return [c * (x - gate[0]) - s * (z - gate[1]), s * (x - gate[0]) + c * (z - gate[1])]
}

export const pembrokeRoute: Vec2[] = [
  [5.45, -10],
  [5.08, 24.1],
  [4.34, 73.97],
  [5.33, 90.74],
  [21.44, 178.39],
  [28.87, 208.95],
  [38.6, 231.39],
  [46.19, 244.75],
  gate,
  [57.69, 238.58],
  collegePoint(10.5, 0),
  collegePoint(21, 16.5),
]

// The mapped Old Court Lawn (w37773076), squared up to the cloister.
export const lawn = { west: 11.6, east: 30.3, north: 2.06, south: 30.96 }
export function onPembrokeLawn(x: number, z: number) {
  const [u, v] = local(x, z)
  return u > lawn.west && u < lawn.east && v > lawn.north && v < lawn.south
}

export const arcade = { start: 17.82, bay: 3.04, count: 6, width: 0.68 }
export const urns: Vec2[] = [
  [10.8, 31.35],
  [30.85, 31.32],
  [29.2, 1.28],
  [9.15, 9.8],
]

// Local x/z extents of all ground-level solids. The walkable gaps
// between them, including the cloister, are shared by physics and routing.
export type Bounds = [x0: number, z0: number, x1: number, z1: number, top: number]
export const collegeWalls: Bounds[] = [
  [0, -9.95, 36.4, -3.4, 8.35], // Old Library
  [-0.36, -3.4, 7, -1.91, 8.35],
  [-0.36, 1.91, 7, 3.4, 8.35],
  [0, 3.4, 6.86, arcade.start, 8.35],
  [0, arcade.start, 3.35, 36.4, 8.35], // wall behind Hitcham's Cloister
  [0, 36.4, 30.68, 47.06, 12.25], // Wren chapel
  [36.4, -9.95, 43.2, 31.85, 11.7], // Hall and Buttery
  [32, 19.6, 36.4, 25.56, 8.7], // projecting oriel
]
export const piers: Bounds[] = Array.from({ length: arcade.count + 1 }, (_, i) => {
  const z = arcade.start + i * arcade.bay
  return [6.09, z - arcade.width * 0.5, 6.98, z + arcade.width * 0.5, 3.65]
})
export const collegeObstacles: Bounds[] = [
  ...collegeWalls,
  ...piers,
  ...urns.map(([x, z]): Bounds => [x - 0.35, z - 0.35, x + 0.35, z + 0.35, 0.76]),
]

export function pembrokeClear(x: number, z: number, r = 0.33) {
  if (x < 43 - r || x > 113 + r || z < 210 - r || z > 286 + r) return true
  const [u, v] = local(x, z)
  return !collegeObstacles.some(([x0, z0, x1, z1]) => u >= x0 - r && u <= x1 + r && v >= z0 - r && v <= z1 + r)
}
