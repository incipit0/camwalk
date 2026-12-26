import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// From the end of Howes Place at Huntingdon Road, in metres along
// the first long straight and then to its right, towards the houses.
export const lane = (s: number, r: number): Vec2 => [
  -1462 + 0.63177 * s + 0.77516 * r,
  -1935.2 - 0.77516 * s + 0.63177 * r,
]

// Another frame, along the outer face of the west wing and back into
// the court. The opening is on the axis of the projecting entrance.
export const court = (u: number, v: number): Vec2 => [
  -1496.6 + 0.78864 * u + 0.61488 * v,
  -1996.1 + 0.61488 * u - 0.78864 * v,
]

// Each run of pleached limes has a second row across the footpath,
// except where trees have been lost to the former institute extension.
// Keep the side entrances and paths to the front doors open.
export const limes = [
  {
    side: 1,
    at: [
      16, 20.6, 25.1, 29.6, 34.3, 39.1, 43.8, 48.2, 53, 57.8, 62.1, 64.9, 69.7, 74.5, 79.8, 85.1, 89.6, 93.6,
      98.6, 103.4, 108.3,
    ],
  },
  { side: 1, at: [120, 124.6, 129.4, 134.1, 138.8, 143.6, 148.2, 152.9, 157.5, 162.1, 165.8] },
  { side: 1, at: [175.3, 180.1] },
  { side: -1, at: [16, 20.6, 25.1, 29.6, 34.3, 39.1, 43.8] },
  { side: -1, at: [48.7, 53.4, 58.2, 62.9, 67.6, 74.05], single: true },
  { side: -1, at: [77.6, 82.3, 87.2, 92.1, 96.8, 101.4, 107.05, 110.6] },
  {
    side: -1,
    at: [
      120, 124.6, 129.4, 134.1, 138.8, 143.6, 148.2, 152.9, 157.5, 162.1, 167.96, 171.3, 175.9, 180.5, 185,
      189.7, 194.2, 198.9, 203.6, 208,
    ],
  },
].flatMap(({ side, at, single }) =>
  (single ? [3.72] : [3.72, 6.14]).flatMap((offset) =>
    at.map((s, i) => ({
      point: lane(s, side * offset + (s > 115 ? Math.min(0.4, (s - 115) * 0.008) : 0)),
      left: i ? (s - at[i - 1]) / 2 : 2.08,
      right: i + 1 < at.length ? (at[i + 1] - s) / 2 : 2.08,
    }))
  )
)

const ways = ['w4076071', 'w4076072']
export default {
  homes: ['r11350640', 'w166961534', 'w166961537'],
  bounds: [-1505, -2103, -1330, -1940],
  ways,
  unraised: ways,
  trees: [
    // The mulberry on the green is distinct from the one removed
    // from the former institute garden.
    [...lane(129.1, 12.1), 7.2, 8.5, 'Morus'],
    // The small trees in the enclosed garden on the 2018 view.
    [...court(20.5, 42.8), 4.8, 3.8],
    [...court(25.9, 42.8), 5.15, 4.2],
  ],
  walls: [
    ['green', [lane(120, 7.4), lane(120, 14.85), lane(164.3, 16.1), lane(164.3, 7.6)], 0.74, 1.22],
    ['forecourt-west', [court(15, 3.6), court(21.1, 3.6)], 0.32, 1.08],
    ['forecourt-east', [court(26, 3.6), court(35.5, 3.6)], 0.32, 1.08],
    ['garden-west', [lane(25, -65.9), lane(17.1, -65.9), lane(15.8, -45)], 0.83, 1.34],
    ['garden-east', [lane(15.5, -39.7), lane(13.1, -14.3), lane(26.8, -14.3)], 0.83, 1.34],
    ['rear-hedge-south', [lane(46, -8.1), lane(70.3, -8.1)], 0.81, 1.52],
    ['rear-hedge-north', [lane(73.55, -8.1), lane(96.1, -8.1)], 0.81, 1.52],
    ['link', [lane(97, 11.43), lane(98.25, 11.43)], 0.25, 1.93],
    ['return', [lane(99.49, 11.43), lane(100.97, 11.43)], 0.25, 1.93],
  ],
  solids: limes.map(({ point: [x, z] }, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
    'lime-' + i,
    [
      [x - 0.15, z - 0.15],
      [x - 0.15, z + 0.15],
      [x + 0.15, z + 0.15],
      [x + 0.15, z - 0.15],
    ],
    3,
  ]),
} satisfies PlacePlan
