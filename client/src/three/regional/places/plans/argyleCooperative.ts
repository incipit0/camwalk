import type { PlacePlan } from '../../places'
import { beyond } from './geldartTerrace'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along the long front from its south end, and out towards Argyle Street. */
export const front = beyond([1649.2, 676.7], [1659.7, 649])

/** Middle of each parked car, the way it points along its bay, and its paint. The last is a van. */
export const cars: [at: Vec2, along: Vec2, paint: number][] = [
  [front(15.6, 2.15), [0.354, -0.935], 5],
  [front(20.9, 2.15), [0.354, -0.935], 4],
  [front(26.2, 2.15), [-0.354, 0.935], 0],
  [[1654.7, 642.3], [-0.29, -0.957], 6],
]
export const van: [at: Vec2, along: Vec2] = [
  [1648.5, 636.9],
  [-0.86, -0.51],
]
export const bay = ([x, z]: Vec2, [u, v]: Vec2, long: number, wide: number): Quad =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(
    ([a, b]): Vec2 => [x + (a * u * long - b * v * wide) / 2, z + (a * v * long + b * u * wide) / 2]
  ) as Quad

/** Clipped hedges before the two lower houses, with a gap at each door. */
export const hedges: Vec2[][] = [
  [front(0.3, 0.5), front(0.3, 3.85), front(1.92, 3.85)],
  [front(3.38, 3.85), front(8.02, 3.85)],
  [front(9.48, 3.85), front(12.2, 3.85), front(12.2, 0.6)],
]
export const fence: Vec2[] = [
  [1670.2, 632.8],
  [1667.3, 640.3],
]
/** Evergreens under the planes, with their size. */
export const evergreens: [x: number, z: number, size: number][] = [
  [1666, 640, 3],
  [1665, 637.6, 3.6],
  [1668.6, 634, 2.6],
  [1661, 633, 3.2],
  [1657.5, 630, 2.8],
  [1664.6, 632.4, 2.4],
  [1652.4, 626.6, 2.5],
]

export default {
  bounds: [1637, 612, 1674, 680],
  homes: ['w133172076', 'w133172080', 'w133172086', 'w133172077'],
  trees: [
    // London planes that arch over the foot of the bridge
    [1667.6, 636.2, 14, 10, 'Platanus'],
    [1662.5, 629.5, 15, 11, 'Platanus'],
    [1655.6, 626.6, 14, 10, 'Platanus'],
    [1646, 620.5, 13, 9, 'Platanus'],
    [1629, 655, 8, 5],
    [1633, 624, 10, 6],
  ],
  walls: [
    ...hedges.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 0.6, 1.1]),
    ['fence', fence, 0.1, 1.1],
  ],
  solids: [
    ...cars.map(([at, along], i): [string, Quad, number] => ['car-' + i, bay(at, along, 4.2, 1.75), 1.45]),
    ['van', bay(...van, 4.9, 1.95), 2.1],
    ...evergreens.map(([x, z, size], i): [string, Quad, number] => [
      'shrub-' + i,
      bay([x, z], [1, 0], size * 0.7, size * 0.7),
      size * 0.9,
    ]),
  ],
} satisfies PlacePlan
