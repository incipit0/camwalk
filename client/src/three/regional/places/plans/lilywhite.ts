import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
type Wall = NonNullable<PlacePlan['walls']>[number]
type Solid = NonNullable<PlacePlan['solids']>[number]

/** Metres along Lilywhite Drive from its corner by the southern flats to the northern ones, then to its right. */
export const drive = (s: number, r: number): Vec2 => [
  344.8 + 0.6968 * s + 0.7173 * r,
  -1354.1 - 0.7173 * s + 0.6968 * r,
]
/** The same along the arm to the south-east, which starts at that corner. Its left side is negative. */
export const arm = (s: number, r: number): Vec2 => [
  344.8 + 0.7138 * s - 0.7003 * r,
  -1354.1 + 0.7003 * s + 0.7138 * r,
]
const box = ([x, z]: Vec2, half: number): Quad => [
  [x - half, z - half],
  [x + half, z - half],
  [x + half, z + half],
  [x - half, z + half],
]
const between = ([x, z]: Vec2, [X, Z]: Vec2, t: number): Vec2 => [x + (X - x) * t, z + (Z - z) * t]

/** Close-boarded fences round the back gardens, 1.8 m high. */
export const fences: Vec2[][] = [
  // Behind the north-west side
  [
    [282, -1384.4],
    [277.4, -1389.3],
    [315.7, -1425.3],
    [324.6, -1443.6],
    [366.3, -1486.2],
    [371.2, -1481.4],
  ],
  // Between the two sides at the north corner
  [
    [377.8, -1474.9],
    [379.4, -1472.2],
  ],
  // Behind the north-east side, as far as its last house
  [
    [386.3, -1478.9],
    [391.8, -1484.4],
    [424.7, -1452.8],
    [419.3, -1447.3],
  ],
  // Behind the pair at the west corner of the lawn
  [
    [333.5, -1431],
    [336.5, -1426.3],
  ],
  [
    [336, -1411.2],
    [328.6, -1417.6],
    [321.2, -1420],
  ],
  // Behind the row towards Green's Road
  [
    [302.1, -1370.3],
    [296.9, -1365.1],
    [318.6, -1343.7],
    [323.8, -1348.9],
  ],
  // The gardens between the two rows of three storeys
  [
    [335.8, -1404.3],
    [356.7, -1383.7],
  ],
  ...Array.from({ length: 5 }, (_, i): Vec2[] => {
    const t = (i + 1) / 6
    return [between([328.1, -1396.4], [349.8, -1375], t), between([343.2, -1411.8], [363.1, -1392.4], t)]
  }),
]
/** Brown brick wall of those gardens beside the path. */
export const brickwork: Vec2[] = [
  [350.1, -1375.1],
  [363.7, -1392.8],
]
/** Clipped hedges, with their depth and height. */
export const hedges: [line: Vec2[], depth: number, height: number][] = [
  [
    [
      [328.4, -1396.7],
      [343.1, -1411.7],
    ],
    0.8,
    1.7,
  ],
  [
    [
      [341, -1415.2],
      [336.4, -1411],
      [329, -1412],
    ],
    0.8,
    1.5,
  ],
  [[drive(15.5, 9.1), drive(24, 9.1), drive(24, 4.2)], 1.2, 0.95],
  [[drive(26, 9.1), drive(33.2, 9.1), drive(33.2, 4.2)], 1.2, 0.95],
  [[drive(41.5, 4.4), drive(41.5, 9.6)], 1.2, 0.95],
]

/** White posts on the lawn: map position, then height. */
export const posts: [x: number, z: number, height: number][] = [
  [377.6, -1423.8, 1.9],
  [378.9, -1425.4, 2.3],
  [379.7, -1422.4, 1.7],
  [380.8, -1424.4, 2.6],
  [381.4, -1421.6, 2.1],
  [382.3, -1423.3, 1.8],
  [383.2, -1425, 2.5],
  [383.7, -1421.9, 2.2],
  [384.9, -1423.6, 1.6],
  [385.8, -1422, 2.4],
]
/** Cubes to sit on beside the lower path. */
export const cubes: Vec2[] = [
  [369.5, -1434.2],
  [373.4, -1434.4],
  [377.4, -1433.6],
]
export const seat = { at: [383.4, -1446.6] as Vec2, yaw: 0.56 }
/** Corners of the metal roof over the way in to the southern flats, from the inner corner of the walls. */
export const canopy: Quad = [
  [370.9, -1350.8],
  [366.9, -1354.5],
  [363.1, -1350.4],
  [367.1, -1346.7],
]
export const canopyPosts: Vec2[] = [
  [363.6, -1350.4],
  [365.1, -1348.9],
  [365.1, -1352],
]
export const lamps: [x: number, z: number, yaw: number][] = [
  [...drive(6.5, -5.6), 0.8],
  [...drive(35.5, -5.6), 0.8],
  [...arm(18, -9.9), 3.9],
]

export default {
  bounds: [277, -1487, 425, -1329],
  ways: ['w397118955', 'w397118956', 'w554623277', 'w439772852'],
  unraised: ['w397118955', 'w397118956', 'w554623277', 'w439772852'],
  trees: [
    // Callery pears between the parking spaces of the houses
    [310.1, -1389.1, 5.6, 2.4, 'Pyrus'],
    [317.2, -1395.7, 5.2, 2.3, 'Pyrus'],
    [324.1, -1402.1, 5.5, 2.4, 'Pyrus'],
    [322.3, -1382.1, 4.8, 1.9, 'Pyrus'],
    [329.1, -1375.1, 4.9, 1.9, 'Pyrus'],
    [336.1, -1368, 4.7, 1.9, 'Pyrus'],
    [330.3, -1362.5, 4.8, 1.9, 'Pyrus'],
    [323.3, -1369.4, 5, 2, 'Pyrus'],
    // Round the lawn
    [381.3, -1450.7, 6.2, 2.8],
    [388, -1444.8, 6, 2.6],
    [394.7, -1438.7, 6.4, 2.9],
    [399.9, -1434.1, 5.8, 2.6],
    [356.6, -1431.4, 5.6, 2.8, 'Pyrus'],
    [362.8, -1437.9, 5.2, 2.6, 'Pyrus'],
    [369.6, -1445.4, 5.5, 2.7, 'Pyrus'],
    [383.2, -1412, 6.2, 2.7],
    [390, -1419.3, 6.5, 3],
    [396.2, -1425.7, 6, 2.7],
    [373.6, -1413.9, 5.4, 2.5],
    // Beside the drive and at the flats
    [...drive(8.2, -4.9), 6, 2.6],
    [...drive(22, -4.9), 5.4, 2.4],
    [...drive(39, -4.9), 6.2, 2.7],
    [...drive(26, -10.2), 5, 2.6],
    [...drive(25, 6.6), 5.4, 2.4],
    [...drive(34.4, 6.6), 5.6, 2.4],
  ],
  walls: [
    ...fences.map((line, i): Wall => ['fence-' + i, line, 0.12, 1.85]),
    ['garden', brickwork, 0.24, 2],
    ...hedges.map(([line, depth, height], i): Wall => ['hedge-' + i, line, depth, height]),
  ],
  solids: [
    ...posts.map(([x, z, height], i): Solid => ['post-' + i, box([x, z], 0.08), height]),
    ...cubes.map((p, i): Solid => ['cube-' + i, box(p, 0.24), 0.45]),
    ...canopyPosts.map((p, i): Solid => ['canopy-' + i, box(p, 0.07), 2.6]),
    ...lamps.map(([x, z], i): Solid => ['lamp-' + i, box([x, z], 0.1), 5]),
    ['seat', box(seat.at, 0.7), 0.5],
  ],
} satisfies PlacePlan
