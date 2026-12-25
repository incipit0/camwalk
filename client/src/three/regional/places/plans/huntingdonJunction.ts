import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Outline = [Vec2, Vec2, Vec2, Vec2]
/** Middle of the hedge before the playing field. It runs south-east, with the road on its right. */
export const hedge: Vec2[] = [
  [-1757.2, -2179.6],
  [-1754.6, -2177.4],
  [-1743, -2168],
  [-1735.4, -2161.6],
  [-1727.9, -2155],
  [-1720.1, -2148.6],
  [-1712.6, -2142.1],
  [-1704.9, -2135.8],
  [-1681.7, -2117.1],
  [-1671.4, -2109.5],
]
/** The first stands on the grass of the south-west side. */
export const lamps: Vec2[] = [
  [-1756.6, -2155.5],
  [-1735.2, -2160.3],
  [-1708.5, -2137.6],
]
export const bin: Vec2 = [-1751.4, -2173.5]
/** Two for city-bound traffic, then two for traffic from Cambridge. */
export const signals: Vec2[] = [
  [-1740.6, -2163.1],
  [-1743, -2153.9],
  [-1715, -2131.9],
  [-1714.7, -2125.5],
]
/** One at the approach end of each island */
export const bollards: Vec2[] = [
  [-1745.5, -2155.9],
  [-1712.1, -2129.5],
]
const square = ([x, z]: Vec2, r: number): Outline => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export default {
  bounds: [-1782, -2186, -1666, -2092],
  ways: ['w1032682144', 'w1032682145', 'w1032682140'],
  // As in huntingdon, strips beside the mapped width would lie in the cycle lanes.
  unraised: ['w1032682144', 'w1032682145', 'w1032682140'],
  // Crowns from the Environment Agency's 1 m survey of 2023. Trunks stand
  // behind the hedge where a crown hangs over it. Spreads are estimated.
  trees: [
    [-1737.6, -2165.2, 10.8, 7],
    [-1733.1, -2162.3, 10.8, 7],
    [-1729.1, -2158.3, 10, 7],
    [-1724.6, -2154.4, 8.9, 6],
    [-1719.9, -2150.5, 7, 5],
    [-1710.7, -2150.1, 8.7, 6],
    [-1708.9, -2142.5, 13.9, 9],
    [-1703.2, -2141.2, 13.7, 9],
    [-1702.5, -2136.5, 12.9, 8],
    [-1698.6, -2142.1, 15.7, 9],
    [-1692.4, -2137.8, 13.3, 8],
    [-1692.6, -2129.8, 12.2, 8],
    [-1687.9, -2124.3, 11.8, 8],
    [-1682.7, -2120.7, 10.2, 7],
    [-1677.7, -2120.7, 10.6, 7],
    [-1676.5, -2115.8, 9.5, 6],
    [-1671.6, -2115.3, 10.9, 7],
  ],
  walls: [['hedge', hedge, 1.1, 2.2]],
  solids: [
    ...[...lamps, ...signals].map((p, i): [string, Outline, number] => ['post-' + i, square(p, 0.09), 3]),
    ...bollards.map((p, i): [string, Outline, number] => ['bollard-' + i, square(p, 0.18), 1.1]),
    ['bin', square(bin, 0.25), 1],
  ],
} satisfies PlacePlan
