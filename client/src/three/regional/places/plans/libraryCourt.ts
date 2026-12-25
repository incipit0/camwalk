import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

const frame =
  (x: number, z: number, u: Vec2, v: Vec2) =>
  (a: number, b: number): Vec2 => [x + u[0] * a + v[0] * b, z + u[1] * a + v[1] * b]
/** Metres north along Headly Street from Mill Road, then east of its axis. */
export const headly = frame(1524.4, 538.3, [0.2715, -0.9624], [0.9624, 0.2715])
/** Metres west of the apartments, then south of their north end. */
export const court = frame(1586.7, 499.6, [-0.9618, -0.2733], [-0.2733, 0.9618])
/** Along the west front of the library to the south from its middle, then out from the wall. */
export const front = frame(1534.75, 522.95, [-0.3001, 0.9539], [-0.9539, -0.3001])
/** Along the north end of the library to the east from its middle, then out from the wall. */
export const end = frame(1543.75, 508.1, [0.9565, 0.2906], [0.2906, -0.9565])

type At = typeof headly
type Solid = NonNullable<PlacePlan['solids']>[number]
const block = (name: string, at: At, [a, A]: Vec2, [b, B]: Vec2, height: number): Solid => [
  name,
  [at(a, b), at(A, b), at(A, B), at(a, B)],
  height,
]

/** Old walls of the Kingston Street gardens, either side of a garage. */
export const gardens: Vec2[][] = [
  [headly(22, -4.7), headly(41, -4.7)],
  [headly(46.2, -4.7), headly(58, -4.7)],
]
export const garage = { s: [41, 46.2] as Vec2, o: [-10, -4.6] as Vec2 }
export const shed = { s: [21.8, 28.3] as Vec2, o: [-15, -6.3] as Vec2 }
export const boundary: Vec2[] = [court(14.35, 19.5), court(14.35, 51.5)]
export const yardRail: Vec2[] = [
  [1549.75, 502.2],
  [1547.8, 509.2],
]
/** Gates to the passages beside the store. */
export const sideGates: Vec2[][] = [
  [
    [1552.7, 491.95],
    [1556, 493.2],
  ],
  [
    [1560.25, 494.4],
    [1561.85, 494.75],
  ],
]
/** Brick wall across the south end of the court, open at the path. */
export const southWall: Vec2[][] = [
  [court(14.2, 48.6), court(5.5, 48.6)],
  [court(0.95, 48.6), court(0, 48.6)],
]
/** Its gate stands open beside the path. */
export const openGate: Vec2[] = [court(5.5, 48.4), court(5.5, 46.3)]
/** West and east of the main path: middle of each bench and whether it runs along the path. */
export const benches: [o: number, s: number, along: boolean][] = [
  [7.9, 22.9, false],
  [7.9, 29.1, false],
  [12.1, 37.5, true],
]
export const raised = { o: [5, 8.3] as Vec2, s: [8.6, 11.1] as Vec2 }
export const lamp = headly(25.7, 5.2)
export const cabinets: [x: number, out: number, w: number][] = [[12.5, 0.45, 1.3]]
export const courtStands: Vec2[] = [
  [13, 23.4],
  [13, 24.6],
]

export default {
  bounds: [1515, 473, 1618, 563],
  ways: ['w1361752770', 'w1361752771', 'w1180555479'],
  trees: [
    // Young staked trees, placed as in the view of September 2023
    [...court(7.8, 37.4), 7, 3, 'Betula'],
    [...court(5.95, 27.2), 5.5, 2.6, 'Prunus'],
    [...court(6.7, 18.6), 5, 2.4, 'Malus'],
    [...court(8.3, 43), 5, 2.5, 'Prunus'],
    [1550.1, 505.7, 4, 1.6, 'Betula'],
    // One surveyed crown east of the apartments
    [1622, 520, 13, 9],
    // Garden trees that show above the old walls, with estimated places
    [...headly(36, -8.2), 4.6, 3],
    [...headly(49.4, -7.4), 5, 3.4, 'Malus'],
    [...headly(32, -10.4), 5, 3.2],
  ],
  walls: [
    ...gardens.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['garden-' + i, line, 0.3, 1.95]),
    ['school', boundary, 0.4, 2.1],
    ['yard', yardRail, 0.1, 1.9],
    ...sideGates.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['side-' + i, line, 0.1, 1.9]),
    ...southWall.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['south-' + i, line, 0.3, 1.9]),
    ['open-gate', openGate, 0.1, 1.9],
    ['bed-west', [court(0.42, 1), court(0.42, 47.6)], 0.7, 0.7],
    ['bed-east', [court(-19.35, 1), court(-19.35, 8.5)], 0.7, 0.7],
    ['bed-east-2', [court(-19.35, 11.6), court(-19.35, 33)], 0.7, 0.7],
  ],
  solids: [
    block('ramp', front, [-7.35, 1.3], [0, 1.27], 1.45),
    block('garage', headly, garage.s, garage.o, 2.5),
    block('shed', headly, shed.s, shed.o, 2.6),
    block('cycles', end, [-2.3, 1.1], [0.55, 2.05], 1.1),
    block('court-cycles', court, [12.3, 13.7], [23.1, 24.9], 1),
    block('raised-bed', court, raised.o, raised.s, 0.5),
    block('bin', court, [12.1, 12.7], [40.2, 40.9], 1.1),
    ...cabinets.map(([x, out, w], i) =>
      block('cabinet-' + i, front, [x - w / 2, x + w / 2], [out - 0.24, out + 0.24], 1.1)
    ),
    ...benches.map(([o, s, along], i) => {
      const [a, b] = along ? [0.26, 1.1] : [1.1, 0.26]
      return block('bench-' + i, court, [o - a, o + a], [s - b, s + b], 0.5)
    }),
    [
      'lamp',
      [
        [lamp[0] - 0.12, lamp[1] - 0.12],
        [lamp[0] + 0.12, lamp[1] - 0.12],
        [lamp[0] + 0.12, lamp[1] + 0.12],
        [lamp[0] - 0.12, lamp[1] + 0.12],
      ],
      3,
    ],
    // Parts of the school outside its mapped outline: porch, stack, bays and lean-to
    [
      'school-porch',
      [
        [1539.04, 542.97],
        [1543.42, 544.21],
        [1542.94, 545.89],
        [1538.56, 544.65],
      ],
      3,
    ],
    [
      'school-bay-0',
      [
        [1544.18, 547.99],
        [1546.48, 548.66],
        [1545.93, 549.14],
        [1544.39, 548.7],
      ],
      4,
    ],
    [
      'school-bay-1',
      [
        [1549.99, 549.68],
        [1552.29, 550.35],
        [1551.74, 550.83],
        [1550.2, 550.38],
      ],
      4,
    ],
    [
      'school-lean-to',
      [
        [1554.81, 515.22],
        [1548.67, 513.41],
        [1549.36, 511.06],
        [1555.5, 512.87],
      ],
      3,
    ],
    // Canted bay of the Gatehouse
    [
      'gatehouse-bay',
      [
        [1551.55, 491.27],
        [1548.66, 490.46],
        [1549.39, 489.88],
        [1551.22, 490.4],
      ],
      3,
    ],
  ],
} satisfies PlacePlan
