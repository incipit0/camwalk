import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** A point from an origin and two unit axes, as used by the matching painter. */
const frame =
  ([x, z]: Vec2, [a, b]: Vec2, [c, d]: Vec2) =>
  (u: number, v: number): Vec2 => [x + a * u + c * v, z + b * u + d * v]
// South along the west wall of the Monitoring Centre, then east to its court.
const centre = frame([-1753.6, -1781.6], [-0.558, 0.83], [0.83, 0.558])
// Along the pavilion's field front, then away from the field.
const pavilion = frame([-1843, -1947.6], [0.6015, -0.7989], [-0.7989, -0.6015])
// Along the junction house's south-east end from the garden, then towards the avenue.
const corner = frame([-1770.9, -2149.2], [0.585, -0.811], [0.811, 0.585])
const box = (at: typeof centre, u: number, U: number, v: number, V: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(u, v),
  at(U, v),
  at(U, V),
  at(u, V),
]

export const hedges = {
  court: [centre(9, 22.7), centre(2.4, 23), centre(-2.7, 24.8), centre(-8, 25.3)],
  north: [
    [-1757.3, -1787.6],
    [-1750, -1785.9],
    [-1740, -1785.4],
    [-1727.4, -1783.8],
    [-1726.6, -1775.6],
  ],
  west: [
    [-1757.7, -1787.2],
    [-1769.5, -1769],
    [-1778, -1755.6],
    [-1788, -1742],
  ],
  east: [
    [-1724.6, -1754.5],
    [-1731, -1738],
    [-1737.5, -1722.5],
    [-1743.2, -1715.4],
  ],
} satisfies Record<string, Vec2[]>
export const rails: Vec2[] = [centre(9.7, 24.4), centre(2.6, 24.6), centre(-2.5, 26.4), centre(-8, 26.9)]
export const compound: Vec2[] = [
  [-1868.4, -2000.2],
  [-1861.5, -2010.6],
  [-1877.9, -2021.4],
  [-1887.4, -2007.2],
  [-1870.8, -1995.9],
  [-1868.4, -2000.2],
]
export const boards: Vec2[] = [corner(-9, 3), corner(9.7, 3)]
export const frontHedge: [Vec2[], Vec2[]] = [
  [corner(9.7, 2.6), corner(9.7, -3.6)],
  [corner(9.7, -5.1), corner(9.7, -10)],
]

// Lidar crowns of about 2019, moved 1.3 m west to match the map, with 1 to
// 1.5 m of growth. The new road cleared the rest. The shared tree starts its
// branches at 5 m, so the painter draws the low ones.
export const low: [x: number, z: number, height: number, crown: number][] = [
  [-1748.6, -1785.1, 6.2, 4.2],
  [-1743.7, -1784.4, 6.4, 4.2],
  [-1733, -1779, 6.6, 5],
  [-1752, -1799.1, 6.7, 4.6],
  [-1735.6, -1753, 7.7, 5],
  // Birch beside the wing
  [-1747.2, -1753.9, 6.8, 4],
  [-1767, -1730.2, 7.8, 5.5],
  [-1782, -1738, 6.4, 4.8],
  [-1787.6, -1738.6, 6.3, 4.8],
  [-1766, -1725.2, 6, 4.4],
]
const stem = ([x, z]: (typeof low)[number]): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
  'stem-' + x + '-' + z,
  [
    [x - 0.15, z - 0.15],
    [x - 0.15, z + 0.15],
    [x + 0.15, z + 0.15],
    [x + 0.15, z - 0.15],
  ],
  2.5,
]

export default {
  bounds: [-1790, -1801, -1722, -1713],
  homes: ['w501347177', 'w919829409', 'w171764949', 'w171764986', 'w171776617'],
  trees: [
    [-1728.2, -1796.6, 9.1, 6],
    [-1731.7, -1769.4, 9, 6.4],
    [-1743.8, -1733.8, 9.5, 6],
    [-1741.6, -1730.6, 10.5, 6.5],
    [-1788, -1722, 9, 6.4],
    [-1748.2, -1711.4, 8.8, 6.4],
  ],
  walls: [
    ['rails', rails, 0.2, 1.2],
    ['gate', [centre(9.2, 27.4), centre(9.7, 24.4)], 0.2, 1.1],
    ['court', hedges.court, 1.8, 2],
    ['north', hedges.north, 1.8, 2.4],
    ['west', hedges.west, 1.8, 2],
    ['east', hedges.east, 1.7, 1.8],
    ['compound', compound, 0.12, 2],
    ['boards', boards, 0.14, 1.8],
    ['front', frontHedge[0], 0.7, 1.5],
    ['return', frontHedge[1], 0.7, 1.5],
  ],
  solids: [
    ...low.map(stem),
    ['pole', box(centre, 15.4, 15.7, 17.4, 17.7), 3],
    ['cycles', box(centre, 22.2, 24.2, 18.6, 22.8), 1],
    // The map omits these corners of the pavilion and the junction house's rear.
    ['store', box(pavilion, 0, 2.2, 6.75, 8.95), 2.6],
    ['stores', box(pavilion, 27.75, 29.92, 6.75, 8.95), 2.6],
    ['rear', box(corner, -2.4, 0, -7.3, -2.8), 3],
  ],
} satisfies PlacePlan
