import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]

/** Turn of the terrace front, and a point by metres north of the hotel and metres out to the street. */
export const turn = 1.8255
export const at = (u: number, v: number): Vec2 => [
  +(291.6 + u * Math.cos(turn) + v * Math.sin(turn)).toFixed(2),
  +(649.6 - u * Math.sin(turn) + v * Math.cos(turn)).toFixed(2),
]
const box = (u: number, U: number, v: number, V: number): Quad => [at(u, v), at(U, v), at(U, V), at(u, V)]
/** The same in the frame of the laboratories: metres east and south of their south-west corner. */
const labs = (u: number, U: number, v: number, V: number): Quad => {
  const map = (e: number, d: number): Vec2 => [209.2 + 0.9713 * e + 0.238 * d, 716.6 - 0.238 * e + 0.9713 * d]
  return [map(u, v), map(U, v), map(U, V), map(u, V)]
}

/** Railing line to the street, with the openings before the doors and the two mapped paths. */
export const front = 6.1
export const railings: Vec2[] = [
  [-0.1, 0.75],
  [2.25, 10.6],
  [12.9, 18.65],
  [20.15, 27.55],
  [29.05, 44.6],
  [46.55, 48.7],
]
/** Rail beside the basement areas, between the flights of steps. */
export const areaRails: Vec2[] = [
  [2.45, 9.4],
  [12.95, 18.45],
  [20.35, 27.35],
  [29.25, 44.4],
]
export const areaEdge = 1.95
/** Ramp from the first gate to the landing of the second door. */
export const ramp = { from: 2.9, to: 9.55, near: 2.35, far: 3.5 }
/** Square piers: along the terrace, out from it, side and height. */
export const piers = {
  street: [49.05, front, 0.75, 2.6],
  south: [49.64, 3.42, 0.7, 2.4],
  north: [55.46, 3.28, 0.7, 2.4],
  stock: [60.6, 5.24, 0.75, 2.7],
} as const
/** Leaves of the engineers' gates, folded back along the lane. */
export const leaves: [Vec2, Vec2][] = [
  [
    [49.95, 3],
    [49.85, 0.5],
  ],
  [
    [55.02, 2.86],
    [54.96, 0.36],
  ],
]
export const nameWall: Vec2[] = [
  [55.6, 3.2],
  [59.5, 3.2],
]
export const laneWall: Vec2[] = [
  [55.42, 2.9],
  [55.3, -3.3],
]
export const oldWall: Vec2[] = [
  [49.4, 3.05],
  [49.25, 0.85],
  [47.9, -0.6],
]
/** Middle of Kenneth Martin's sculpture. */
export const sculpture: Vec2 = [58, 5.3]
/** Cars in the bays west of the studio, then two beneath it: place, nose to the street or away, and paint. */
export const cars: [u: number, v: number, nose: 0 | 1, paint: number][] = [
  [12.7, -45.7, 0, 2],
  [10.2, -45.5, 1, 4],
  [1.9, -45.7, 0, 3],
  [12.3, -36.4, 0, 6],
  [4.4, -36.2, 1, 1],
]
/** Posts of the timber bridge between the two extensions. */
export const bridgePosts: Vec2[] = [32.2, 28.2, 24.2].flatMap((u): Vec2[] => [
  [u, -39.8],
  [u, -41.9],
])
/** Cycle hoops in the gravel, from the first to the last of each group. */
export const hoops: Vec2[] = [
  [22, 26],
  [33.2, 39.2],
]
export const stands = { u: 54.75, from: -5, to: -27, step: 1.1 }

const wall = (name: string, line: Vec2[], depth: number, height: number): [string, Vec2[], number, number] => [
  name,
  line.map(([u, v]) => at(u, v)),
  depth,
  height,
]

export default {
  bounds: [112, 586, 300, 722],
  homes: ['w136211505', 'w136211515', 'w136211525', 'w136211529'],
  ways: [
    'w136211542',
    'w136211548',
    'w136211552',
    'w136211558',
    'w136286829',
    'w136286831',
    'w136286833',
    'w136286835',
    'w136286836',
  ],
  closed: [
    'w136211542',
    'w136211548',
    'w136211552',
    'w136211558',
    'w136286829',
    'w136286831',
    'w136286833',
    'w136286835',
    'w136286836',
  ],
  trees: [
    [...at(4.5, 4.75), 9, 5],
    [...at(15.5, 4.6), 8, 4.5],
    [...at(31.5, 4.6), 8, 4.5],
    [...at(41, 4.6), 7, 4],
    [238, 620.5, 12.4, 6],
    [245.4, 647, 8, 4],
    [246, 603.9, 10, 4],
  ],
  walls: [
    ...railings.map(([a, b], i) =>
      wall(
        'railings-' + i,
        [
          [a, front],
          [b, front],
        ],
        0.32,
        1.8
      )
    ),
    ...areaRails.map(([a, b], i) =>
      wall(
        'area-' + i,
        [
          [a, areaEdge],
          [b, areaEdge],
        ],
        0.12,
        1
      )
    ),
    ...leaves.map((line, i) => wall('leaf-' + i, line, 0.12, 2.2)),
    wall(
      'side-gate',
      [
        [49.55, 3.8],
        [49.2, front - 0.4],
      ],
      0.12,
      2.2
    ),
    wall('name', nameWall, 0.35, 2.4),
    wall('lane', laneWall, 0.3, 2.2),
    wall('old', oldWall, 0.32, 2.1),
    wall(
      'link',
      [
        [59.6, 3.35],
        [60.4, 4.9],
      ],
      0.32,
      1.8
    ),
    wall(
      'stands',
      [
        [stands.u, stands.from + 0.4],
        [stands.u, stands.to],
      ],
      0.8,
      0.85
    ),
    ...hoops.map(([a, b], i) =>
      wall(
        'hoops-' + i,
        [
          [a - 0.2, 3.7],
          [b + 0.4, 3.7],
        ],
        0.8,
        0.85
      )
    ),
  ],
  solids: [
    ...[1.49, 19.37, 28.31, 46.1].map((u): [string, Quad, number] => [
      'steps-' + u,
      box(u - 0.87, u + 0.87, -0.3, 2.4),
      1.8,
    ]),
    ['landing', box(9.55, 11.3, -0.3, 4.75), 1.8],
    ['ramp', box(ramp.from, ramp.to, ramp.near, ramp.far), 1.6],
    ...Object.entries(piers).map(([name, [u, v, w, h]]): [string, Quad, number] => [
      name,
      box(u - w / 2, u + w / 2, v - w / 2, v + w / 2),
      h,
    ]),
    ['notice', box(54.4, 55.05, -4.4, -3.4), 2],
    ['sculpture', box(sculpture[0] - 0.95, sculpture[0] + 0.95, sculpture[1] - 0.62, sculpture[1] + 0.62), 4.9],
    ...cars
      .slice(0, 3)
      .map(([u, v], i): [string, Quad, number] => ['car-' + i, box(u - 0.9, u + 0.9, v - 2.1, v + 2.1), 1.4]),
    ...bridgePosts.map(([u, v], i): [string, Quad, number] => [
      'post-' + i,
      box(u - 0.1, u + 0.1, v - 0.1, v + 0.1),
      3,
    ]),
    ['lane-steps', labs(23.5, 28.1, -94.5, -93), 1.8],
    ['west-steps', labs(0, 4.6, -94.5, -93), 1.8],
    ['front-steps', labs(-26.05, -23.6, -95.4, -93), 1.8],
    ['court-steps', labs(10.5, 14.9, -78.4, -77.1), 1.8],
    ['light-well', labs(-2.3, 1.1, -60.1, -58.55), 1],
  ],
} satisfies PlacePlan
