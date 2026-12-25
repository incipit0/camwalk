import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Planters against the flint wall of the passage. */
export const planters: Vec2[] = [
  [434.15, 142.28],
  [432.2, 143.29],
  [430.25, 144.3],
]
export const planterYaw = -2.66
const planter = ([x, z]: Vec2): [Vec2, Vec2, Vec2, Vec2] => {
  const c = Math.cos(planterYaw) * 0.24,
    s = Math.sin(planterYaw) * 0.24
  return [
    [x - c - s, z + s - c],
    [x + c - s, z - s - c],
    [x + c + s, z - s + c],
    [x - c + s, z + s + c],
  ]
}

export default {
  bounds: [395, 122, 465, 226],
  homes: ['w191546278', 'w227825140', 'w1184548043', 'w1184548044', 'w1184548045', 'w227825139'],
  // Porch, buttresses and gate of the church, and the columns by the police door.
  solids: [
    [
      'porch',
      [
        [452.31, 145.28],
        [450.2, 141.2],
        [449.0, 141.82],
        [451.11, 145.9],
      ],
      1.4,
    ],
    [
      'buttresses',
      [
        [454.29, 150.85],
        [446.69, 136.15],
        [446.2, 136.4],
        [453.8, 151.1],
      ],
      3,
    ],
    [
      'gate',
      [
        [452.9, 152.63],
        [452.47, 151.79],
        [452.29, 151.88],
        [452.73, 152.72],
      ],
      2.1,
    ],
    [
      'columns',
      [
        [461.78, 161.42],
        [463.62, 164.88],
        [464.02, 164.67],
        [462.18, 161.21],
      ],
      2,
    ],
    ...planters.map((p, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => ['planter' + i, planter(p), 0.8]),
  ],
} satisfies PlacePlan
