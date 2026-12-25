import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres along Mortimer Road from its first bend, then east of the axis. */
export const road = (s: number, n: number): Vec2 => [
  1014 - 0.4721 * s + 0.8815 * n,
  227.8 + 0.8815 * s + 0.4721 * n,
]
/** Metres along Mill Road from the junction, then south of the axis. */
const mill = (s: number, n: number): Vec2 => [1016.6 + 0.843 * s - 0.538 * n, 224 + 0.538 * s + 0.843 * n]

// The mapped fronts of the four pairs, north corner first, with the station of
// the wall between their two paths. The houses stand 2.2 m behind these lines.
export const pairs: { id: string; a: Vec2; b: Vec2; path: number }[] = [
  { id: 'w134912759', a: [1012, 241.8], b: [1005, 255.1], path: 20.8 },
  { id: 'w134912766', a: [1000.7, 263.8], b: [993.6, 277.3], path: 45.65 },
  { id: 'w134912775', a: [990.6, 282.9], b: [983.8, 296.7], path: 67.3 },
  { id: 'w134912765', a: [980.7, 302.8], b: [973.3, 316.8], path: 89.75 },
]
/** A point by its distance from the middle of a front and its depth behind it. */
export function plot(i: number, x: number, v: number): Vec2 {
  const { a, b } = pairs[i],
    d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, w] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return [(a[0] + b[0]) / 2 + u * x + w * v, (a[1] + b[1]) / 2 + w * x - u * v]
}
type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]
const block = (name: string, i: number, [x, X]: Vec2, [v, V]: Vec2, height: number): Solid => [
  name,
  [plot(i, x, v), plot(i, X, v), plot(i, X, V), plot(i, x, V)],
  height,
]
const across = (name: string, i: number, v: number, x: number, X: number): Wall => [
  name,
  [plot(i, x, v), plot(i, X, v)],
  0.1,
  1.9,
]
const pier = (name: string, [x, z]: Vec2, size: number, height: number): Solid => {
  const h = size / 2
  return [
    name,
    [
      [x - h, z - h],
      [x + h, z - h],
      [x + h, z + h],
      [x - h, z + h],
    ],
    height,
  ]
}

/** Sheds and garages: pair, sides, depths, height and look. Sides count from the middle of the pair. */
export const sheds: [i: number, x: Vec2, v: Vec2, height: number, kind: 'gable' | 'flat', doors: number][] = [
  [0, [-13.6, -10.6], [4, 9], 2.8, 'gable', 2],
  [1, [-16.1, -14.3], [3.4, 7.4], 3, 'gable', 1],
  [1, [-13.4, -8.2], [3.2, 9.5], 3, 'flat', 2],
  [2, [-12.6, -10.2], [3.2, 7], 3, 'gable', 1],
  [3, [-13.4, -8.2], [3.2, 8.5], 3, 'flat', 2],
]
/** The cricket front of the Fenners Building is an arc about this point. Stations run from its west end. */
export const fenners = (s: number, back: number): Vec2 => {
  const turn = ((s / 1.2898 - 150.35) * Math.PI) / 180
  return [975.85 + (73.9 + back) * Math.cos(turn), 432.14 + (73.9 + back) * Math.sin(turn)]
}
/** Bays of the car park stand square to the wall beside the footpath. */
export const bay = (s: number, out: number): Vec2 => [
  955.7 - 0.8483 * s - 0.5295 * out,
  330.45 - 0.5302 * s + 0.8483 * out,
]
export const cars = [
  { at: bay(4.9, 3), yaw: Math.atan2(0.5295, -0.8483), paint: 2 },
  { at: bay(9.9, 2.9), yaw: Math.atan2(-0.5295, 0.8483), paint: 5 },
]
export const gatePiers = {
  stop: [961.05, 333.2],
  mid: [961.95, 332.4],
  east: [965.1, 329.45],
  west: [956.1, 330.7],
} satisfies Record<string, Vec2>

// Lines start with the name of the part that ../mortimerRoad.ts draws.
const walls: Wall[] = [
  ['rail-corner', [[1005.6, 223.4], [1009, 226.4], road(22.55, -5.1)], 0.12, 1],
  ['rail-verge', [road(25, -5.1), road(93.9, -5.2)], 0.12, 1],
  [
    'hedge-park',
    [
      [964.8, 308.5],
      [953.3, 302],
    ],
    0.9,
    1.4,
  ],
  // The corner of No. 1, then the front walls between the paths and drives.
  [
    'low-corner',
    [road(8.2, 4.65), road(3.6, 4.65), road(2.3, 4.95), mill(5.7, 5.6), mill(7.3, 5.3)],
    0.24,
    0.75,
  ],
  ['hedge-corner', [road(7.9, 5.6), road(4.1, 5.6), mill(6.4, 6.55), mill(7.9, 6.2)], 0.85, 1.75],
  ['mill', [mill(7.3, 5.3), mill(24, 5.3), [1052.9, 254.35], [1051, 258.3]], 0.26, 1.9],
  ['low-1', [road(11.9, 4.65), road(19.05, 4.65)], 0.24, 0.7],
  ['low-2', [road(22.55, 4.65), road(31.6, 4.65)], 0.24, 0.65],
  ['low-3', [road(37.8, 4.65), road(43.9, 4.65)], 0.24, 0.6],
  ['low-4', [road(47.4, 4.65), road(57, 4.65)], 0.24, 0.65],
  ['low-5', [road(60.2, 4.65), road(65.55, 4.65)], 0.24, 0.6],
  ['low-6', [road(69.05, 4.65), road(75.6, 4.65)], 0.24, 0.65],
  ['low-7', [road(81.5, 4.65), road(88, 4.65)], 0.24, 0.6],
  ['low-8', [road(91.5, 4.65), [970.5, 319]], 0.24, 0.7],
  [
    'garden',
    [
      [970.5, 319],
      [969.4, 321.4],
      [968.7, 323.7],
      [972.5, 325.8],
    ],
    0.26,
    1.8,
  ],
  [
    'garden-rear',
    [
      [1036.1, 242.8],
      [1031, 253],
      [992, 329],
      [989.8, 333.2],
    ],
    0.26,
    1.8,
  ],
  // Boarded side gates, which close the back gardens with the sheds.
  across('gate-1', 0, 4.2, -10.6, -7.45),
  ['board-1', [plot(0, -13.6, 4.2), mill(8.6, 5.5)], 0.1, 1.8],
  across('gate-2', 1, 3.6, -17.3, -16.1),
  across('gate-2b', 1, 3.6, -14.3, -13.4),
  across('gate-3', 1, 3.6, -8.2, -7.45),
  across('gate-4', 2, 3.6, -14.1, -12.6),
  across('gate-5', 2, 3.6, -10.2, -7.45),
  across('gate-6', 3, 3.6, -14.6, -13.4),
  across('gate-7', 3, 3.6, -8.2, -7.45),
  ['gate-8', [plot(3, 7.45, 4), plot(3, 11.2, 4), [972.5, 325.8]], 0.1, 1.8],
  // The south end. All leaves stand open.
  ['dwarf', [gatePiers.east, gatePiers.mid], 0.34, 1.6],
  ['dwarf-inside', [gatePiers.stop, [967.1, 343.2]], 0.3, 1.6],
  [
    'leaf-1',
    [
      [967.75, 324.35],
      [969.9, 325.15],
    ],
    0.08,
    1.9,
  ],
  [
    'leaf-2',
    [
      [965.75, 328.8],
      [967.95, 329.7],
    ],
    0.08,
    1.9,
  ],
  [
    'leaf-3',
    [
      [960.7, 333.3],
      [960.4, 335.6],
    ],
    0.08,
    1.9,
  ],
  [
    'leaf-4',
    [
      [956.6, 331.1],
      [955.5, 333.2],
    ],
    0.08,
    1.9,
  ],
  [
    'gault',
    [
      [955.7, 330.45],
      [950.5, 327.2],
      [941.8, 321.85],
    ],
    0.34,
    1.9,
  ],
  [
    'hedge-bay',
    [
      [947.4, 336.6],
      [951.6, 339],
    ],
    1.3,
    0.8,
  ],
  // Planted edge of the car park. More bays lie to the west of it.
  [
    'hedge-edge',
    [
      [937.7, 322],
      [937.4, 335],
      [937.4, 347.8],
    ],
    0.9,
    0.85,
  ],
  [
    'hedge-tower',
    [
      [968.6, 341.9],
      [975.4, 341.4],
    ],
    0.9,
    1.1,
  ],
  // Timber seats along the cricket front.
  ['seats', Array.from({ length: 13 }, (_, i) => fenners(5 + i * 4.6, -1.35)), 2.4, 1.15],
]

export default {
  bounds: [935, 222, 1055, 356],
  homes: [...pairs.map(({ id }) => id), 'w663834525'],
  // The red-brown drive in front of the Fenners Building and its link to the passage
  ways: ['w108047438', 'w813410468'],
  trees: [
    // West verge
    [1001, 234, 17, 11, 'Tilia'],
    [994, 232, 16, 11, 'Tilia'],
    [989, 252, 9.5, 6, 'Tilia'],
    [984, 264, 7, 5, 'Tilia'],
    [978, 275, 7, 5, 'Tilia'],
    [972, 287, 7, 5, 'Tilia'],
    [967, 298, 7, 5, 'Tilia'],
    [976, 236, 8.5, 8],
    [983, 241, 7, 7],
    [956, 319, 8, 6],
    [950.6, 329, 6, 4],
    // Gardens
    [1004.4, 258.4, 11, 5],
    [1021, 267, 20, 9],
    [1032, 272, 20, 10],
    [1041, 276, 15, 8],
    [1046, 266, 13, 8],
    [1029, 242, 4, 5],
    [1026, 256, 4, 4],
    [1028, 298, 5.5, 7],
    [1020, 296, 5.5, 5],
    [1016, 290, 4.5, 5],
    [1010, 287, 5, 6],
    [1014, 303, 5.5, 5],
    [1000, 310, 4, 4],
    [1010, 314, 5, 4],
    [1004, 325, 5, 5],
    [988, 328, 4, 4],
    [997, 334, 12, 9],
    [973, 322, 5, 5, 'Prunus'],
  ],
  walls,
  solids: [
    // The houses reach further back than their outlines, and the walls between the paths further forward.
    ...pairs.flatMap((_, i) => [
      block('rear-' + i, i, [-7.45, 7.45], [9.8, 11.8], 8),
      block('wing-' + i, i, [-3.15, 3.15], [11.8, 14], 8),
    ]),
    ...pairs.map(
      ({ path }, i): Solid => [
        'pier-' + i,
        [road(path - 0.35, 4.45), road(path + 0.35, 4.45), plot(i, 0.35, 0.3), plot(i, -0.35, 0.3)],
        1.6,
      ]
    ),
    ...sheds.map(([i, x, v, height], j) => block('shed-' + j, i, x, v, height)),
    ...cars.map(({ at: [x, z], yaw }, i): Solid => {
      const [u, w] = [Math.sin(yaw) * 2.2, Math.cos(yaw) * 2.2],
        [p, q] = [Math.cos(yaw) * 0.9, -Math.sin(yaw) * 0.9]
      return [
        'car-' + i,
        [
          [x + u + p, z + w + q],
          [x + u - p, z + w - q],
          [x - u - p, z - w - q],
          [x - u + p, z - w + q],
        ],
        1.45,
      ]
    }),
    ...Object.entries(gatePiers).map(([name, at]) =>
      pier('pier-' + name, at, name === 'west' ? 0.95 : 0.7, 2.2)
    ),
  ],
} satisfies PlacePlan
