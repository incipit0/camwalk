import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Map point at a distance along a line and outwards from it, on the side of a wall that runs from a to b. */
export const beside =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (s: number, out: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [u, v] = [(X - x) / d, (Z - z) / d]
    return [x + u * s - v * out, z + v * s + u * out]
  }
type Line = ReturnType<typeof beside>
const plate = (at: Line, [from, to]: Vec2, [back, front]: Vec2): Quad => [
  at(from, front),
  at(from, back),
  at(to, back),
  at(to, front),
]

// Fronts of the three buildings, and the college wall seen from the road
export const north = beside([331.8, 360.7], [349.8, 350]),
  west = beside([338.4, 381.3], [327.2, 361.4]),
  howard = beside([363.3, 385.4], [342.2, 397.7]),
  loggia = beside([347.5, 407.3], [369.3, 394.9]),
  quad = beside([351.02, 347.58], [366.75, 374.47])
/**
 * The college wall in three lengths, each from its north end. The Kenny Gate stands
 * between the first two and the Fitzwilliam Gate between the last two.
 */
export const boundary: [Vec2, Vec2][] = [
  [
    [297.4, 354.6],
    [298.25, 356.25],
  ],
  [
    [301.15, 362.1],
    [319.65, 399.3],
  ],
  [
    [321.55, 403.1],
    [322.4, 405],
  ],
]
/** Iron side gate for walkers beside the Kenny Gate. It is shut. */
export const sideGate: [Vec2, Vec2] = [
  [298.27, 356.28],
  [298.76, 357.22],
]
const lane: Vec2 = [0.445, 0.8955] // Along the wall, to the south
/** Middle of both piers, their width and height, and the direction through the gate into the college. */
export const gates = [
  {
    piers: [
      [298.9, 357.5],
      [301, 361.8],
    ] as Vec2[],
    pier: 0.62,
    high: 3.2,
    leaf: 1.85,
    inward: [0.854, -0.52] as Vec2,
  },
  {
    piers: [
      [319.8, 399.6],
      [321.4, 402.8],
    ] as Vec2[],
    pier: 0.66,
    high: 3.3,
    leaf: 1.35,
    inward: [0.867, -0.498] as Vec2,
  },
]
/** Open leaves stand along the drive, just inside each pier. */
export const leaves = gates.flatMap(({ piers, pier, leaf, inward: [u, v] }) =>
  piers.map(([x, z], i): [Vec2, Vec2] => {
    const s = i ? -1 : 1,
      a: Vec2 = [x + lane[0] * s * 0.18 + u * (pier / 2 + 0.03), z + lane[1] * s * 0.18 + v * (pier / 2 + 0.03)]
    return [a, [a[0] + u * leaf, a[1] + v * leaf]]
  })
)
const square = ([x, z]: Vec2, w: number): Quad => {
  const at = (a: number, b: number): Vec2 => [
    x + (lane[0] * a - lane[1] * b) * (w / 2),
    z + (lane[1] * a + lane[0] * b) * (w / 2),
  ]
  return [at(-1, 1), at(-1, -1), at(1, -1), at(1, 1)]
}
/** Stone-coped walls that close the gaps beside Kenny A, with an opening for each path. */
export const screens: [Vec2, Vec2][] = [
  [
    [331.75, 360.8],
    [330.85, 360.95],
  ],
  [
    [328.45, 361.2],
    [327.25, 361.4],
  ],
  [
    [349.8, 350],
    [350.8, 349.4],
  ],
  [
    [352.8, 348.3],
    [353.5, 347.9],
  ],
]
/** Shrub borders by their front, the stretch along it and their depth. */
export const borders: [name: string, front: Line, along: Vec2, depth: Vec2][] = [
  ['north-west', north, [0.4, 9.3], [0.15, 1.95]],
  ['north-east', north, [11.8, 20.2], [0.15, 1.95]],
  ['west', west, [0.8, 21.6], [0.1, 1.2]],
  ['east', quad, [5, 22.4], [1.1, 2.9]],
  ['howard-east', howard, [0.8, 10.4], [0.4, 1.9]],
  ['howard-west', howard, [14, 23.6], [0.4, 1.9]],
]
/** Teak benches in front of the north border, by their middle. */
export const benches = [3.5, 17.5].map((s) => north(s, 2.4))
export const lamps: Vec2[] = [
  [332, 362.1],
  [351.1, 351.3],
  [355.9, 383.2],
]
/** Doors of the college ranges east of the court, with the bearing of each wall. */
export const doors: [Vec2, number][] = [
  [[367.9, 353.3], 2.1],
  [[367.5, 334.9], 0.547],
]
const against = ([x, z]: Vec2, yaw: number, half: number, out: number): Quad =>
  plate(beside([x, z], [x + Math.cos(yaw), z - Math.sin(yaw)]), [-half, half], [-0.1, out])

export default {
  bounds: [270, 328, 379, 408],
  homes: ['w134022563', 'w134022591'],
  ways: [
    'w134800838',
    'w134800829',
    'w134800832',
    'w134800835',
    'w134800827',
    'w134801764',
    'w134801770',
    'w134022549',
    'w134022518',
  ],
  closed: ['w134801764', 'w134801770'],
  trees: [
    // North of the drive
    [323.7, 340.4, 21.1, 18],
    [341.6, 329.9, 19.5, 14],
    [356.8, 318.4, 21.2, 15],
    [377.5, 304.8, 19.9, 14],
    [300.3, 351, 17.6, 13],
    // Behind the wall on Tennis Court Road
    [321, 356.7, 18.4, 10],
    [317.1, 357.8, 19, 12],
    [306.6, 368.6, 13.5, 9, 'Pinus'],
    [315.8, 374.8, 17.1, 9, 'Pinus'],
    [311, 376.6, 16.7, 12, 'Pinus'],
    [319.7, 395.7, 18.1, 13],
    // In the lawn of the court
    [341.4, 359.9, 8.7, 6],
    [348.9, 367.7, 9, 9],
    [359.8, 370.5, 9.8, 7],
    [342.8, 379.9, 9.5, 7],
  ],
  walls: [
    ...boundary.map(([a, b], i): [string, Vec2[], number, number] => ['wall-' + i, [a, b], 0.36, 2.4]),
    ['side-gate', sideGate, 0.1, 2.2],
    ...leaves.map(([a, b], i): [string, Vec2[], number, number] => ['leaf-' + i, [a, b], 0.1, 2.6]),
    ...screens.map(([a, b], i): [string, Vec2[], number, number] => ['screen-' + i, [a, b], 0.4, 2.6]),
    ...borders.map(([name, at, [from, to], [back, front]]): [string, Vec2[], number, number] => [
      'border-' + name,
      [at(from, (back + front) / 2), at(to, (back + front) / 2)],
      front - back,
      1.1,
    ]),
  ],
  solids: [
    ...gates.flatMap(({ piers, pier, high }, i) =>
      piers.map((p, j): [string, Quad, number] => ['pier-' + i + j, square(p, pier + 0.1), high])
    ),
    ['loggia', plate(loggia, [2.1, 22.5], [-0.1, 2.6]), 3],
    ['howard-steps', plate(howard, [11.1, 13.3], [-0.1, 1]), 0.4],
    ...benches.map((p, i): [string, Quad, number] => ['bench-' + i, against(p, 0.536, 0.95, 0.36), 0.9]),
    ...lamps.map((p, i): [string, Quad, number] => ['lamp-' + i, square(p, 0.34), 3.7]),
    ...doors.map(([p, yaw], i): [string, Quad, number] => ['steps-' + i, against(p, yaw, 1.05, 0.27), 0.4]),
  ],
} satisfies PlacePlan
