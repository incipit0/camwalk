import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// Ground plan of Coleridge Community College and all that stands between its
// front and Radegund Road. Walkers need the solids before the district is
// drawn, so keep drawing code out of here.
//
// The plan runs along the mapped front of the school: `s` in metres from its
// west end, `t` in metres into the site.
export type Spot = [s: number, t: number]
export const origin: Vec2 = [2324.4, 1269.5]
export const far: Vec2 = [2429.8, 1290.9]
const run = Math.hypot(far[0] - origin[0], far[1] - origin[1])
const [dx, dz] = [(far[0] - origin[0]) / run, (far[1] - origin[1]) / run]
export const toMap = ([s, t]: Spot): Vec2 => [origin[0] + s * dx + t * dz, origin[1] + s * dz - t * dx]
export const toPlan = ([x, z]: Vec2): Spot => {
  const [u, v] = [x - origin[0], z - origin[1]]
  return [u * dx + v * dz, u * dz - v * dx]
}
export const middle = 54.1

// Railings, gate piers, hedges and shelters are seen in
// https://www.geograph.org.uk/photo/5130499 (front, 25 September 2016)
// https://www.geograph.org.uk/photo/5609990 (from the east, 25 November 2017)
// https://www.geograph.org.uk/photo/6026734 (east end, 29 November 2015)
// https://www.geograph.org.uk/photo/7929508 (from the gate, 25 November 2024)
// The Environment Agency survey flown on 11 December 2019 places the hedge
// line, the trees with their heights and both shelters. The piers scale to 3 m
// apart in the first view. They stand a metre wider here to clear the mapped
// entrance road.
type Part = 'rail' | 'bow' | 'gate' | 'pier' | 'hedge' | 'post' | 'shelter' | 'tree'
export type Piece = ReturnType<typeof boundarySpan> & {
  id: string
  part: Part
  height: number
  a: Spot
  b: Spot
}
const pieces: Piece[] = []
function piece(part: Part, a: Spot, b: Spot, depth: number, height: number) {
  const id = 'w44023552-' + part + '-' + pieces.length
  pieces.push({ ...boundarySpan(toMap(a), toMap(b), depth), id, part, height, a, b })
}
/** Short panels along a line, each on its own level. */
function row(part: Part, line: Spot[], each: number, depth: number, height: number) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]]
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / each)
    const at = (j: number): Spot => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]
    for (let j = 0; j < n; j++) piece(part, at(j), at(j + 1), depth, height)
  }
}

/** Boundary to the road, and the middle and half width of its gateway. */
export const fence = -18
export const gate = { at: 55, half: 2.12 }
const [west, east] = [gate.at - gate.half, gate.at + gate.half]
row(
  'rail',
  [
    // The view of 2024 and the survey follow the same line up to the next plot.
    // The return beside that garden is an estimate.
    [-26.2, -6],
    [-26.2, fence],
    [west - 0.28, fence],
  ],
  2.7,
  0.1,
  1.32
)
row(
  'rail',
  [
    [east + 0.28, fence],
    [110.6, fence],
  ],
  2.7,
  0.1,
  1.32
)
// Bow-topped railings beside the service road, up to the porch of the east wing.
row(
  'bow',
  [
    [110.6, fence],
    [113, fence],
    [119, -11.6],
    [119.9, 26],
  ],
  2.7,
  0.1,
  1.3
)
for (const s of [west, east]) piece('pier', [s - 0.28, fence], [s + 0.28, fence], 0.56, 1.75)
// Both leaves stand open against the drive.
for (const s of [west + 0.12, east - 0.12]) piece('gate', [s, fence + 0.3], [s, fence + 2], 0.08, 1.3)

// The hedge leaves the entrance and a stretch of lawn to the east open.
for (const [a, b] of [
  [-25.4, 49.4],
  [59.4, 67.4],
  [77, 104],
])
  row(
    'hedge',
    [
      [a, fence + 1.1],
      [b, fence + 1.1],
    ],
    3,
    1.2,
    1.42
  )

/** Dark blue shelters. The roof is low at the outer side and high beside the drive. */
export const shelters = [
  { from: 49.6, to: 45.2 },
  { from: 59.6, to: 64 },
]
export const shelter = { front: -12.8, back: -8.2, stem: 0.6 }
for (const { from, to } of shelters) {
  const s = from + (to - from) * shelter.stem
  row(
    'shelter',
    [
      [s, shelter.front + 0.25],
      [s, shelter.back - 0.25],
    ],
    4.2,
    0.9,
    1.5
  )
}

/** Sign on two posts behind the eastern railings. */
export const board: [Spot, Spot] = [
  [58.1, fence + 0.32],
  [59.1, fence + 0.32],
]
piece('post', ...board, 0.08, 2.64)
/** Canopy posts of the main entrance. */
export const posts: Spot[] = [-1.96, 1.96].map((s) => [middle + 0.05 + s, -5.05])
for (const [s, t] of posts) piece('post', [s - 0.1, t], [s + 0.1, t], 0.2, 3.6)

/** Trees behind the railings, with their heights in the survey. */
export const trees: { at: Spot; h: number; r: number; birch?: boolean }[] = [
  { at: [-8, -15], h: 8.9, r: 2.6 },
  { at: [-1.6, -16.6], h: 6.4, r: 2.5 },
  { at: [5, -11], h: 6.4, r: 2.2 },
  { at: [18, -16.8], h: 7.8, r: 4.3 },
  { at: [46.4, -16.9], h: 5.1, r: 3.6 },
  { at: [85.5, -16.6], h: 8.7, r: 3.1, birch: true },
]
for (const { at, h } of trees) piece('tree', [at[0] - h / 70, at[1]], [at[0] + h / 70, at[1]], h / 35, 3)

/** Solids outside the mapped outline of the school. */
export const coleridgeFurniture: readonly Piece[] = pieces
