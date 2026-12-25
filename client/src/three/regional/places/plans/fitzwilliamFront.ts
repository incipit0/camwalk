import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres west along the straight of the college drive, then north towards the road. */
export const drive = (s: number, o: number): Vec2 => [
  -725 - 0.8791 * s + 0.4768 * o,
  -1293.3 - 0.4768 * s - 0.8791 * o,
]
/** Metres south-east along Huntingdon Road from Westfield Road, then towards the college. */
export const road = (s: number, o: number): Vec2 => [
  -764.1 + 0.752 * s - 0.6592 * o,
  -1362.2 + 0.6592 * s + 0.752 * o,
]

/** Parking bays on the road side of the loop, 2.5 m apart. */
export const bays = { from: 18.6, count: 23, front: 11.8, back: 16.9 }
export const cars: [bay: number, paint: number, reversed: boolean][] = [
  [2, 0, false],
  [5, 3, true],
  [6, 6, false],
  [12, 1, false],
  [19, 4, true],
]
export const parked = (bay: number) => drive(bays.from + (bay + 0.5) * 2.5, 14.5)

export const lawnWall: Vec2[] = [
  [-718.6, -1294.5],
  [-723.5, -1296],
  [-723.4, -1301],
  [-732.3, -1305.9],
  [-732.5, -1311.9],
  [-730.6, -1315.5],
]
export const signWall: [Vec2, Vec2] = [
  [-709.87, -1289.3],
  [-711.73, -1290.49],
]
export const board: Vec2 = [-696.6, -1290]
/** Its leafy side is on the right, towards the road. */
export const redHedge = [road(106.5, 9.5), road(100.1, 9.7)]
/** Railings and the two leaves of the cycle yard gate, which hang open. */
export const railings: Vec2[][] = [
  [
    [-709, -1282.4],
    [-707.9, -1281.8],
  ],
  [
    [-704.6, -1280.1],
    [-701.4, -1278.4],
  ],
  [
    [-722.9, -1243.5],
    [-724, -1244.04],
  ],
  [
    [-726.7, -1245.35],
    [-728.5, -1246.2],
  ],
]
export const leaves: [Vec2, Vec2][] = [
  [
    [-707.9, -1281.8],
    [-708.75, -1280.3],
  ],
  [
    [-704.6, -1280.1],
    [-705.2, -1278.6],
  ],
]
/** Posts of the two lift gates, with the direction of the raised arm. */
export const lifts: [at: Vec2, towards: Vec2][] = [
  [
    [-733.6, -1304.7],
    [-1, 0],
  ],
  [
    [-785.55, -1331.05],
    [-0.688, -0.726],
  ],
]

/**
 * The two canopy posts at the North Lodge have no guard. On the 1.2 m routing grid
 * they and the bollards close the porch to the mapped paths that cross it.
 */
export const bollards: Vec2[] = [
  [-713.1, -1290.35],
  [-717.2, -1289.75],
  [-720.8, -1290.2],
  [-708.6, -1289.5],
]
export const posts = [road(89.9, 9.4), road(88.6, 11.8), road(80.6, 9), road(79.4, 11.6)]

type Quad = [Vec2, Vec2, Vec2, Vec2]
const square = ([x, z]: Vec2, r: number): Quad => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]
const car = (bay: number): Quad => {
  const s = bays.from + (bay + 0.5) * 2.5
  return [drive(s - 0.92, 12.3), drive(s + 0.92, 12.3), drive(s + 0.92, 16.7), drive(s - 0.92, 16.7)]
}

export default {
  bounds: [-818, -1386, -689, -1236],
  homes: ['w155187232'],
  ways: [
    'w4195889',
    'w100307863',
    'w1240760095',
    'w1532421695',
    'w1532421696',
    'w1532421697',
    'w1532421698',
    'w1532421699',
    'w1532421700',
    'w1532421701',
    'w1532421702',
    'w1532421703',
    'w1532421705',
    'w1532421706',
  ],
  // Heights and crowns: first returns of the 1 m lidar, December 2019.
  trees: [
    [-716.5, -1298.2, 18.2, 12],
    [-727.5, -1310.6, 19.2, 10],
    [-737.5, -1326, 11.6, 12],
    [-749.5, -1332.2, 12.8, 10],
    [-756.5, -1337.2, 7, 9],
    [-771.5, -1347.2, 9.4, 12],
    [-778.5, -1349.8, 9.3, 11],
    [-791.5, -1348.2, 11, 13],
    [-789.5, -1334.6, 13, 9],
    [-746.5, -1309.4, 10, 6],
    [-693.5, -1279.2, 8.1, 9],
    [-701.8, -1275.2, 6.9, 8],
    [-688.5, -1270.2, 8.4, 6],
  ],
  walls: [
    ['lawn-wall', lawnWall, 0.24, 0.4],
    ['sign-wall', signWall, 0.3, 1],
    ['red-hedge', redHedge, 0.7, 0.7],
    ...railings.map((line, i): [string, Vec2[], number, number] => ['railing-' + i, line, 0.08, 1.9]),
    ...leaves.map((line, i): [string, Vec2[], number, number] => ['leaf-' + i, line, 0.08, 1.9]),
  ],
  solids: [
    ['board', [road(97.5, 9.72), road(99.2, 9.72), road(99.2, 9.88), road(97.5, 9.88)], 1.4],
    ...lifts.map(([at], i): [string, Quad, number] => ['lift-' + i, square(at, 0.18), 1.1]),
    ...bollards.map((at, i): [string, Quad, number] => ['bollard-' + i, square(at, 0.08), 0.95]),
    ...posts.map((at, i): [string, Quad, number] => ['post-' + i, square(at, 0.07), 1.6]),
    ...cars.map(([bay]): [string, Quad, number] => ['car-' + bay, car(bay), 1.45]),
  ],
} satisfies PlacePlan
