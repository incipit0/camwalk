import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]

/** Bench tables in the yard of the Panton Arms. Their long sides run with Coronation Street. */
export const tables: Vec2[] = [
  [515.4, 850.1],
  [519.4, 849.2],
  [516.2, 853.4],
  [520.2, 852.5],
]
export const tableYaw = 0.222
/** A rectangle about a point, turned like the tables. */
const about = ([x, z]: Vec2, w: number, d: number): Quad => {
  const [c, s] = [Math.cos(tableYaw), Math.sin(tableYaw)]
  const at = (u: number, v: number): Vec2 => [x + (u * w * c + v * d * s) / 2, z + (v * d * c - u * w * s) / 2]
  return [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]
}

// The yard gates stand 4.85 m from the middle of Panton Street, at the back of the footway.
export const gates = {
  post: [507.15, 847.55] as Vec2,
  hinges: [
    [507.48, 849.02],
    [508.26, 852.54],
  ] as [Vec2, Vec2],
  corner: [509.28, 857.05] as Vec2,
}
/** End of each open leaf, inside the yard. */
export const leaves: [Vec2, Vec2] = [
  [509.24, 848.95],
  [510.02, 852.47],
]

export const yard: Vec2[] = [
  [507.05, 847.45],
  [511.9, 846.3],
  [512.1, 847.3],
  [525.5, 844.3],
  [526.7, 849.5],
  [527.5, 853.1],
  [521.7, 854.3],
  [512.2, 856.4],
  [509.35, 857.05],
]

/** Low wall in front of the church, with its gate in line with the porch. */
export const church: { wall: [Vec2, Vec2][]; north: [Vec2, Vec2]; gate: [Vec2, Vec2] } = {
  wall: [
    [
      [512.39, 922.82],
      [511.77, 919.32],
    ],
    [
      [511.35, 916.95],
      [510.71, 913.36],
    ],
  ],
  north: [
    [510.71, 913.36],
    [501.6, 915],
  ],
  gate: [
    [511.77, 919.32],
    [511.35, 916.95],
  ],
}

/** Ends of the front of The Alma, from the left. */
export const alma: [Vec2, Vec2] = [
  [545.47, 885.95],
  [532.6, 888.4],
]

export default {
  bounds: [488, 833, 549, 933],
  trees: [[512.4, 854.6, 8, 5.5]],
  walls: [
    ['railings', [gates.post, gates.hinges[0]], 0.12, 2.1],
    ['leaf-north', [gates.hinges[0], leaves[0]], 0.12, 2.1],
    ['leaf-south', [gates.hinges[1], leaves[1]], 0.12, 2.1],
    ['yard-street', [gates.hinges[1], gates.corner], 0.24, 1.9],
    ['yard-south', [gates.corner, [512.1, 856.4]], 0.24, 1.9],
    ['yard-east', [yard[4], yard[5], yard[6]], 0.12, 1.9],
    ['church-south', church.wall[0], 0.24, 0.95],
    ['church-north', church.wall[1], 0.24, 0.95],
    ['church-side', church.north, 0.24, 0.95],
  ],
  solids: [
    ...tables.map((at, i): [string, Quad, number] => ['table-' + i, about(at, 1.8, 1.5), 0.75]),
    // Porch of the church with its steps
    [
      'porch',
      [
        [502.18, 921.43],
        [504.15, 921.1],
        [503.59, 917.84],
        [501.62, 918.17],
      ],
      4.5,
    ],
  ],
} satisfies PlacePlan
