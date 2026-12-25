import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Line = [name: string, line: Vec2[], depth: number, height: number]
/** Point on the boundary beside the east footway of Grange Road, then to its east. */
export const front = (z: number, e = 0): Vec2 => [
  Math.round((-744.05 - 0.0731 * (z + 797.2) + e) * 100) / 100,
  z,
]
/** The same beside the west footway. */
export const field = (z: number): Vec2 => [Math.round((-754.95 - 0.0731 * (z + 797.2)) * 100) / 100, z]

// The first word names the treatment in ../burrellsGrange.ts.
export const walls: Line[] = [
  // Whewell House
  ['hedge-w1', [front(-385.8, 0.4), front(-382.4, 0.4)], 0.8, 1.6],
  ['hedge-w2', [front(-376.8, 0.4), front(-363.2, 0.4)], 0.8, 1.6],
  ['wall-w1', [front(-385.8), front(-382.4)], 0.3, 0.7],
  ['wall-w2', [front(-376.8), front(-363.2)], 0.3, 0.7],
  ['fence-w', [front(-356.4), front(-341.2)], 0.12, 1.75],
  // Silbury House
  ['wall-x', [front(-334.4), front(-325)], 0.3, 1.05],
  ['wall-x2', [front(-319.4), front(-305.6)], 0.3, 1.05],
  // Lodge and staircase G
  ['wall-g1', [front(-294.6), front(-287.6)], 0.3, 1.05],
  ['wall-g2', [front(-281.4), front(-271.8)], 0.3, 1.05],
  ['hedge-g', [front(-281.2, 0.7), front(-272, 0.7)], 0.8, 1.7],
  // Hedge of the Old Field, west of the road
  ['hedge-f1', [field(-392), field(-364)], 0.9, 1.7],
  ['hedge-f2', [field(-357.4), field(-341)], 0.9, 1.7],
  ['hedge-f3', [field(-341), field(-303)], 0.9, 1.5],
  ['hedge-f4', [field(-303), field(-270)], 0.9, 1.3],
  // Railings between the gate and the north lodge
  [
    'rail',
    [
      [-749.3, -300.5],
      [-748.9, -303.3],
    ],
    0.12,
    1.9,
  ],
]
/** Brick piers at the drives, and the two with lanterns at the main gate. */
export const piers: Vec2[] = [
  front(-340.9),
  front(-334.7),
  front(-324.7),
  front(-319.7),
  front(-287.4),
  front(-281.6),
]
export const lanterns: Vec2[] = [
  [-749.4, -300.2],
  [-748.9, -295],
]
const square = ([x, z]: Vec2, h: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - h, z - h],
  [x - h, z + h],
  [x + h, z + h],
  [x + h, z - h],
]

export default {
  bounds: [-796, -394, -744, -268],
  walls,
  solids: [
    ...piers.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => ['pier-' + i, square(p, 0.32), 2]),
    ...lanterns.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'lantern-' + i,
      square(p, 0.3),
      2.8,
    ]),
    // The lodge south of the gate, up to the passage of the path at its east end
    [
      'lodge',
      [
        [-764.2, -296.7],
        [-763.7, -291.8],
        [-753.1, -290.9],
        [-753.5, -295.75],
      ],
      5.2,
    ],
  ],
} satisfies PlacePlan
