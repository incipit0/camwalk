import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres along a line from a to b, then to its left. */
const beside = ([a, b]: [Vec2, Vec2]) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, w] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return (s: number, t: number): Vec2 => [a[0] + u * s + w * t, a[1] + w * s - u * t]
}
/** Along the front of Wollaston Lodge from its west corner, then behind it. */
export const lodge = beside([
  [1021.3, 340.2],
  [1039.2, 351.2],
])
/** Along Wollaston Road from its bend by the lodge, then north of its axis. */
export const road = beside([
  [1008.2, 345.3],
  [1043.8, 364.9],
])
/** Along the field front of the pavilion, then behind it. */
export const pavilion = beside([
  [1010, 363.9],
  [1022.2, 372.1],
])
/** Along the garden front of the Centenary Building from its south corner, then behind it. */
export const centenary = beside([
  [1077.8, 341.3],
  [1087.4, 326.2],
])

type Frame = typeof lodge
type Solid = NonNullable<PlacePlan['solids']>[number]
const block = (name: string, at: Frame, [s, S]: Vec2, [t, T]: Vec2, height: number): Solid => [
  name,
  [at(s, t), at(S, t), at(S, T), at(s, T)],
  height,
]
/** Distance along Wollaston Road, then north of its axis and the paint of the car. */
export const cars: [s: number, t: number, paint: number][] = [
  [19.4, -4.2, 1],
  [22.1, -4.35, 6],
  [27.6, -4.25, 3],
]
/** Round clipped shrubs: position and size. */
export const domes: [at: Vec2, size: number][] = [
  // Against the gables of Block A and beside the path
  [[1040.3, 326.5], 1.15],
  [[1038.4, 325], 1.05],
  [[1039.6, 321.1], 1],
  [[1041.6, 317.9], 1.1],
  [[1043.5, 315], 1],
  // In front of Blocks B and C
  [[1042.5, 306.6], 1.1],
  [[1049.2, 310.7], 1],
  [[1056, 315.1], 1.1],
  [[1061.6, 318.6], 1],
  [[1065.8, 321.1], 1.05],
  // Behind the forecourt wall of the lodge
  [lodge(0.9, -6), 1.9],
  [lodge(8.6, -5.9), 1.4],
  [lodge(16, -5.3), 2],
]
export const seat = { at: [1049.5, 326.5] as Vec2, yaw: -0.55 }
export const lantern: Vec2 = [1052, 317.4]
export const lamp = lodge(12.4, -8)

export default {
  bounds: [970, 300, 1090, 396],
  homes: ['w135037409', 'w135921522', 'w135037412', 'w136176023', 'w135037411', 'w135921523'],
  ways: [
    'w135921499',
    'w135921501',
    'w135921502',
    'w135921504',
    'w135921505',
    'w135921506',
    'w135921509',
    'w135921510',
    'w136176028',
    'w136177195',
    'w136177197',
    'w136177198',
    'w136177200',
    'w136177207',
    'w136177209',
    'w108047597',
  ],
  // The outside stair of the pavilion
  closed: ['w108047597'],
  trees: [
    [1032, 307, 19, 10],
    [1012, 328, 8.5, 6],
    [1008, 336, 6, 6],
    [1019.6, 319, 7, 6],
    [1027, 326, 8.5, 6],
    [1037, 331, 5, 4],
    [1054, 276, 6.5, 4],
    [1054.8, 298, 4, 5],
    [1074, 305, 6.5, 8],
    [1049, 380.6, 10, 7],
    [1059.2, 383.4, 5.5, 6],
    [1079, 390, 7.5, 6],
    [1011, 352, 6.5, 5.5],
    [1016.5, 355, 7, 4],
    [1004.6, 349, 6, 5],
  ],
  walls: [
    ['north', [[972.5, 325.8], [989.8, 333.35], [1009.4, 342.6], lodge(-5.6, -7.9)], 0.26, 1.8],
    ['side', [lodge(-5.6, -7.9), lodge(-5.3, 40.6)], 0.26, 1.9],
    ['front-west', [lodge(-2.4, -7.85), lodge(21, -6.75)], 0.26, 0.62],
    ['front-east', [lodge(24.2, -6.6), lodge(27.6, -6.4)], 0.26, 0.62],
    ['south', [road(-6.9, -6.6), road(8.2, -6.6)], 0.3, 1.9],
    ['south-east', [road(9.8, -6.6), road(40, -6.7), road(60, -8), road(84, -8.9)], 0.3, 1.9],
  ],
  solids: [
    block('terrace', pavilion, [1.4, 24.6], [-6.5, 0], 1.2),
    block('stair', pavilion, [15.7, 17.1], [-5.8, 0], 2.6),
    block('bed-south', centenary, [0.3, 9.3], [-0.9, 0], 0.9),
    block('bed-north', centenary, [11, 17.6], [-0.9, 0], 0.9),
    block('bed-lodge', lodge, [17.6, 20.8], [-6.5, -5.2], 0.7),
    ...cars.map(([s, t], i) => block('car-' + i, road, [s - 0.95, s + 0.95], [t - 2.2, t + 2.2], 1.45)),
    ...domes.map(
      ([[x, z], size], i): Solid => [
        'dome-' + i,
        [
          [x - size * 0.42, z - size * 0.42],
          [x + size * 0.42, z - size * 0.42],
          [x + size * 0.42, z + size * 0.42],
          [x - size * 0.42, z + size * 0.42],
        ],
        size,
      ]
    ),
    ...(
      [
        ['seat', seat.at, 0.7, 0.8],
        ['lantern', lantern, 0.14, 3],
        ['lamp', lamp, 0.12, 5],
      ] as const
    ).map(
      ([name, [x, z], h, height]): Solid => [
        name,
        [
          [x - h, z - h],
          [x + h, z - h],
          [x + h, z + h],
          [x - h, z + h],
        ],
        height,
      ]
    ),
  ],
} satisfies PlacePlan
