import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres along the drive front of the priory from its east end, then out towards the drive. */
export const priory = (u: number, v: number): Vec2 => [
  -546 - 0.7842 * u + 0.6205 * v,
  -1077.2 - 0.6205 * u - 0.7842 * v,
]
type Quad = [Vec2, Vec2, Vec2, Vec2]
const block = (l: number, r: number, b: number, f: number): Quad => [
  priory(l, b),
  priory(r, b),
  priory(r, f),
  priory(l, f),
]

/** White brick wall of the college along the west side of the drive. */
export const college: Vec2[] = [
  [-586.6, -1127.8],
  [-587.1, -1125.6],
  [-586.2, -1123.2],
  [-565.5, -1107.9],
  [-562, -1106.2],
  [-559.1, -1106.4],
]
/** Posts of the delivery gate and the ends of its two open leaves. */
export const gate: [post: Vec2, leaf: Vec2][] = [
  [priory(32.2, 6.9), priory(30.3, 6.75)],
  [priory(32.3, 10.9), priory(30.4, 11.1)],
]
/** Boarded gate beside the chapel bay, and the fences each side of the drive gate. */
export const boards: Vec2[][] = [
  [priory(45.4, 4.7), priory(47.6, 4.6)],
  [priory(32.2, 6.9), priory(36.7, 4.95)],
  [priory(32.3, 10.9), priory(32.4, 12.2)],
]
export const hedges: [line: Vec2[], depth: number, height: number][] = [
  [
    [
      [-594.6, -1115.4],
      [-611.4, -1085.4],
    ],
    1.1,
    1.8,
  ],
  [[priory(48.1, 4.4), priory(57.5, 4.1), priory(63.4, 3.7)], 1, 1.9],
  [[priory(-0.4, -17.6), priory(-0.6, -0.6)], 0.8, 0.7],
]

export default {
  bounds: [-613, -1130, -542, -1060],
  ways: ['w136023218', 'w155166001'],
  // Crowns: first returns of the 1 m lidar. The two tall trees by the south
  // garden belong to the plan of St Edmund's College.
  trees: [
    [-593, -1113.2, 14, 10],
    [-570.5, -1112.8, 7, 5],
  ],
  walls: [
    ['college', college, 0.26, 1.7],
    ...gate.map(([post, leaf], i): NonNullable<PlacePlan['walls']>[number] => [
      'gate-' + i,
      [post, leaf],
      0.1,
      1.6,
    ]),
    ...boards.map((at, i): NonNullable<PlacePlan['walls']>[number] => ['boards-' + i, at, 0.12, 2]),
    ...hedges.map(([at, depth, height], i): NonNullable<PlacePlan['walls']>[number] => [
      'hedge-' + i,
      at,
      depth,
      height,
    ]),
  ],
  solids: [
    ['bay', block(40.5, 44.7, 4.9, 6.4), 4.3],
    ['stair', block(3.2, 8.9, 0, 2.4), 6],
    ['step', block(5.2, 6.9, 2.4, 3.2), 0.3],
    ['porch', block(20.7, 23.3, 0, 0.9), 0.2],
  ],
} satisfies PlacePlan
