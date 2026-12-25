import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Points by their distance along a wall and out from it. */
const from =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, v: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [c, s] = [(X - x) / d, (Z - z) / d]
    return [x + c * u - s * v, z + s * u + c * v]
  }
type Box = [name: string, outline: [Vec2, Vec2, Vec2, Vec2], height: number]
const box = (
  name: string,
  at: ReturnType<typeof from>,
  [l, r]: Vec2,
  [back, front]: Vec2,
  height: number
): Box => [name, [at(l, back), at(r, back), at(r, front), at(l, front)], height]

/** Across the drive from the corner of the lodge. Positive depths lie towards the street. */
export const gate: [Vec2, Vec2] = [
  [530, 279.1],
  [525.9, 272.4],
]
/** Piers of the central gates and the ends of the side bays, from the lodge. */
export const piers: Vec2 = [1.95, 5.9]
/** Low walls round the court. A seat stands on the right of each line. */
export const seats: Vec2[][] = [
  [
    [511.2, 308],
    [504.95, 298.5],
  ],
  [
    [509.6, 296.7],
    [516.3, 292.75],
  ],
]
/** Oak benches on the court wall of the Regent Street building, by distance and depth. */
export const benches: Vec2[] = [
  [3, 0.75],
  [9, 0.75],
]
export const court: [Vec2, Vec2] = [
  [523.2, 297.5],
  [529.1, 308.1],
]
/** Cycle shelter beside the service road. */
export const shelter: [Vec2, Vec2] = [
  [528.6, 341],
  [531.85, 347.4],
]
/** Clipped evergreens between the East Lodge garden and the service road. */
export const boundary: Vec2[] = [
  [521.3, 334.9],
  [530, 349.2],
  [542.2, 372.4],
]

const range = from([457.1, 327.2], [472.2, 353]),
  south = from([485.5, 375.3], [503.5, 406.1]),
  portico = from([501.8, 406.7], [507.9, 417.1]),
  garden = from([517, 411.7], [526.4, 406.3]),
  across = from(...gate),
  yard = from(...court),
  store = from(...shelter)
// Middle and height of the steps before each door of the East Range
const flights: [at: ReturnType<typeof from>, middle: number, half: number, back: number, out: number][] = [
  [range, 9.07, 1.2, 0, 0.85],
  [range, 20.05, 1.2, 0, 0.85],
  [range, 32.07, 1.48, -1.4, -0.15],
  [range, 43.06, 1.2, -0.05, 0.8],
  [range, 54.1, 1.48, -1.75, -0.5],
  [south, 9.02, 1.2, 0, 0.85],
  [south, 19.4, 1.2, 0, 0.85],
  [south, 31.15, 1.48, 0, 1.25],
]

export default {
  bounds: [474, 267, 557, 382],
  homes: ['w191546267', 'w191546277'],
  ways: [
    'w134800837',
    'w134800813',
    'w134800831',
    'w134800842',
    'w134801759',
    'w134801760',
    'w134801761',
    'w134801766',
    'w134801769',
    'w134801771',
    'w134801773',
    'w134801778',
  ],
  closed: [
    'w134801759',
    'w134801760',
    'w134801761',
    'w134801766',
    'w134801769',
    'w134801771',
    'w134801773',
    'w134801778',
  ],
  trees: [
    // East Lodge garden. The first is the cedar. The shared crowns have no cedar yet, so it
    // borrows the broad dark one of a pine.
    [516.1, 343.6, 15.4, 20, 'Pinus'],
    [501.5, 348.7, 12.3, 12],
    [503.4, 337.1, 12.5, 7],
    [484.3, 317.9, 8.9, 10],
    [489.6, 328.3, 6.8, 6],
    [508.3, 326.8, 11.5, 9],
    // First Court, planted after 2014
    [506.4, 304, 9.1, 7],
    [511.7, 294.1, 5, 3],
    [514.6, 292.5, 5, 3],
    [520.8, 301.6, 5, 3],
    [525.3, 309.4, 5, 3],
    // Two conifers beside the Master's Lodge
    [508.8, 421.8, 15, 5, 'Taxus'],
    [506.6, 424.6, 16.5, 5.2, 'Taxus'],
  ],
  walls: [['hedge', boundary, 1, 1.9]],
  solids: [
    ...flights.map(([at, u, half, back, out], i) =>
      box('steps-' + i, at, [u - half, u + half], [back, out], 0.4)
    ),
    box('portico', portico, [-0.6, 12.66], [-0.1, 0.6], 0.42),
    box('portico-end', portico, [12, 12.66], [-3.2, 0], 0.42),
    box('garden-portico', garden, [-0.6, 11.4], [2.7, 3.5], 0.42),
    ...seats.map(([a, b], i) =>
      box('seat-' + i, from(a, b), [-0.1, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1], [-0.13, 0.62], 1)
    ),
    ...benches.map(([u, v], i) => box('bench-' + i, yard, [u - 1, u + 1], [v - 0.35, v + 0.35], 0.8)),
    ...piers.map((u, i) => box('pier-' + i, across, [u - 0.28, u + 0.28], [-0.28, 0.28], 3)),
    box('rail-0', across, [0, 1.7], [-0.08, 0.08], 2.7),
    box('rail-1', across, [6.15, 7.85], [-0.08, 0.08], 2.7),
    box('leaf-0', across, [2.12, 2.28], [-2.1, -0.28], 2.7),
    box('leaf-1', across, [5.57, 5.73], [-2.1, -0.28], 2.7),
    box('shelter', store, [0, 7.2], [-1, 1], 2.2),
    box('laurels', from([508, 424], [513, 417.6]), [0, 7], [-1.2, 1.6], 2.6),
  ],
} satisfies PlacePlan
