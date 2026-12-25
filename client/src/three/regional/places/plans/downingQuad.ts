import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Corners of a rectangle against a wall, from its middle, its bearing, half its width and its depth. */
const against = ([x, z]: Vec2, yaw: number, half: number, out: number, from = -0.1): Quad => {
  const at = (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return [at(-half, out), at(-half, from), at(half, from), at(half, out)]
}

/** Doors with two stone steps, drawn here for the West Range and the block west of the chapel. */
export const doors: [wall: Vec2, yaw: number][] = [
  [[388.4, 381.1], 2.11],
  [[393.6, 390.1], 2.11],
  [[398.9, 401.8], 2.11],
  [[390, 324.3], 0.53],
]
/**
 * Steps of the blocks and of the doors above. At a door the solid holds the top step alone,
 * so that the mapped way in front of it stays open.
 */
const steps: [wall: Vec2, yaw: number, half: number, out: number][] = [
  ...doors.map(([wall, yaw]): [Vec2, number, number, number] => [wall, yaw, 1.05, 0.27]),
  [[413.95, 310.27], 0.54, 1.05, 0.27],
  [[433.75, 295.86], 0.515, 1.05, 0.27],
  [[450.09, 307.18], -1.045, 1.05, 0.24],
  [[485.7, 300.5], 0.505, 4.65, 0.35],
  [[488.42, 280], 2.084, 1.75, 0.8],
]
export const lamps: Vec2[] = [
  [463, 346],
  [478, 371],
  [494.6, 398.8],
  [443, 304],
  [413, 328],
]
/** Teak benches against the range east of the chapel. */
export const benches: [Vec2, number][] = [
  [[426.35, 300.55], 0.515],
  [[437.35, 294.3], 0.515],
]
const chapel: Vec2 = [403.25, 319.9]

export default {
  bounds: [372, 258, 508, 451],
  ways: [
    'w28344638',
    'w134801779',
    'w134800839',
    'w134800840',
    'w134800841',
    'w134800820',
    'w134800833',
    'w134800801',
    'w362738256',
    'w134801774',
    'w134801780',
    'w134885184',
    'w134801763',
    'w134801777',
    'w134800810',
    'w134800830',
    'w134800800',
    'w134801757',
    'w134801765',
    'w134801768',
  ],
  closed: [
    'w134801774',
    'w134801780',
    'w134885184',
    'w134801763',
    'w134801777',
    'w134800810',
    'w134800830',
    'w134800800',
    'w134801757',
    'w134801765',
    'w134801768',
  ],
  trees: [
    // The avenue along the north path
    [401.2, 360.3, 13.1, 11, 'Tilia'],
    [391.5, 367.7, 14.2, 10, 'Tilia'],
    [416.3, 362, 15.1, 13, 'Tilia'],
    [407.2, 367, 13.6, 11, 'Tilia'],
    [396.5, 374.4, 14, 12, 'Tilia'],
    [446.1, 334, 12.1, 8, 'Tilia'],
    [440.9, 336.8, 13.2, 9, 'Tilia'],
    [451.3, 331.2, 12.1, 8, 'Tilia'],
    [455.6, 337.7, 12.5, 7.5, 'Tilia'],
    [451.4, 340.5, 12.7, 8, 'Tilia'],
    [445.2, 344.2, 12.9, 9.5, 'Tilia'],
    [435.8, 350.8, 14.6, 12, 'Tilia'],
    [402.9, 345.5, 12.5, 12, 'Tilia'],
    [386.9, 355.1, 10.9, 11, 'Tilia'],
    [428.7, 332, 13.9, 10, 'Tilia'],
    [423.9, 332.5, 13.8, 10, 'Tilia'],
    // Single trees near the East Range
    [464.9, 362.9, 12.9, 11],
    [474.5, 379.2, 10.7, 10],
    [474.4, 393.3, 14.9, 12],
    // North of the chapel, and round the library
    [422.7, 279.2, 19.1, 14],
    [408.2, 279.4, 21.5, 15],
    [407.8, 293.4, 18.1, 11],
    [456.6, 283.9, 11.8, 7.5],
    [476.4, 270.2, 10.2, 9],
    [489.6, 271, 12.6, 8],
    [463.6, 274.4, 9.6, 8],
    [493.7, 278.6, 10.4, 9],
  ],
  solids: [
    // Steps of the chapel, and the plinths beyond both ends of its mapped front
    ['chapel-steps', against(chapel, 0.526, 6.5, 0.35), 0.5],
    ...[-1, 1].map((side): [string, Quad, number] => [
      'chapel-end-' + side,
      against(
        [chapel[0] + side * 5.9 * Math.cos(0.526), chapel[1] - side * 5.9 * Math.sin(0.526)],
        0.526,
        0.6,
        0.1,
        -2.9
      ),
      3,
    ]),
    ...steps.map(([wall, yaw, half, out], i): [string, Quad, number] => [
      'steps-' + i,
      against(wall, yaw, half, out),
      0.5,
    ]),
    ...lamps.map((p, i): [string, Quad, number] => ['lamp-' + i, against(p, 0.5, 0.15, 0.15, -0.15), 3.7]),
    ...benches.map(([p, yaw], i): [string, Quad, number] => ['bench-' + i, against(p, yaw, 0.95, 0.72), 0.9]),
  ],
} satisfies PlacePlan
