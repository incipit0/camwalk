import type { PlacePlan } from '../../places'

type Point = [number, number]
// The screen across the court follows the mapped fence. Local X runs east from
// its middle and Z runs out towards the road.
const middle: Point = [-1883.8, -638.55],
  along: Point = [0.994, 0.1095]
const front = (x: number, z: number): Point => [
  middle[0] + x * along[0] - z * along[1],
  middle[1] + x * along[1] + z * along[0],
]
const box = (l: number, r: number, back: number, out: number): [Point, Point, Point, Point] => [
  front(l, out),
  front(l, back),
  front(r, back),
  front(r, out),
]

export default {
  bounds: [-1960, -678, -1812, -599],
  homes: ['w25644866', 'w164348275', 'w364164755'],
  // The court paving covers its three paths. The forecourt covers the passage
  // below the west block, the link to its gate and the path along the front.
  ways: ['w1099459951', 'w1099459952', 'w1099459953', 'w1099459954', 'w1575394627', 'w1575393568'],
  trees: [[-1863, -674.6, 7, 5]],
  walls: [
    [
      'avenue-wall',
      [
        [-1864.4, -637.27],
        [-1861.03, -636.92],
        [-1853.65, -663.74],
        [-1852.65, -673.3],
      ],
      0.3,
      2.1,
    ],
    [
      'end-wall',
      [
        [-1852.3, -675.85],
        [-1850.55, -675.75],
        [-1850.25, -677.4],
      ],
      0.3,
      2.1,
    ],
    [
      'shed-hedge',
      [
        [-1876, -672.8],
        [-1857.6, -670.4],
      ],
      0.9,
      2.2,
    ],
  ],
  solids: [
    ['court-screen', box(-3.95, 0.6, 0.1, 1.1), 2.7],
    ['front-planter', box(0.6, 6.8, 0, 1), 1.2],
    [
      'raised-bed',
      [
        [-1887.5, -641],
        [-1886.2, -651.6],
        [-1877.9, -650.6],
        [-1879.2, -639.9],
      ],
      0.6,
    ],
    [
      'grit-bin',
      [
        [-1868.2, -634.6],
        [-1868.13, -635.3],
        [-1866.95, -635.18],
        [-1867.02, -634.48],
      ],
      0.85,
    ],
  ],
} satisfies PlacePlan
