import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres along the private path from its bend beside the bungalows, on the north side. */
const beside = (s: number): Vec2 => [1128.57 + 0.974 * s, 954.43 + 0.2268 * s]
/** Shrub rows beside the private path. Each gap leads to a door or a garden. */
export const shrubRows: Vec2[][] = [
  [
    [1109.4, 956.5],
    [1115.2, 958.35],
  ],
  [
    [1117.2, 958.95],
    [1124.9, 960.8],
  ],
  ...[
    [1.9, 6.9],
    [10.7, 16.6],
    [18, 24.5],
    [26.3, 32.9],
    [36.5, 39.6],
  ].map(([a, b]) => [beside(a), beside(b)]),
]
/** Board fences between the rear gardens of the four houses. */
export const gardenFences: Vec2[][] = [
  [
    [1107.65, 949],
    [1106.6, 952.9],
  ],
  [
    [1112.45, 951.2],
    [1111.3, 955.5],
  ],
  [
    [1117.05, 953.6],
    [1115.9, 957.4],
  ],
  [
    [1121.75, 956.1],
    [1120.8, 958.9],
  ],
  [
    [1126.45, 957.6],
    [1125.7, 960.1],
  ],
]

/** Brick cheeks of the porch at the flats, on either side of its door. */
const cheeks = [-0.95, 0.95].map((u): Vec2[] => [
  [1150.95 - 0.973 * u, 943.55 - 0.231 * u],
  [1151.2 - 0.973 * u, 942.48 - 0.231 * u],
])

export default {
  bounds: [1104, 936, 1175, 968],
  homes: ['w134686480', 'w134686541', 'w134686556', 'w134686526', 'w134686510', 'w134686490', 'w134686540'],
  walls: [
    ...shrubRows.map((line, i): [string, Vec2[], number, number] => ['shrubs-' + i, line, 0.55, 0.9]),
    ...cheeks.map((line, i): [string, Vec2[], number, number] => ['porch-' + i, line, 0.12, 2.4]),
    ...gardenFences.map((line, i): [string, Vec2[], number, number] => ['fence-' + i, line, 0.1, 1.5]),
  ],
} satisfies PlacePlan
