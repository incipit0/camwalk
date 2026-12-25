import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres north along Stockwell Street from Argyle Street, then to the right of its mapped axis. */
export const stock = (s: number, r: number): Vec2 => [
  1700.2 + 0.3889 * s + 0.9213 * r,
  786.8 - 0.9213 * s + 0.3889 * r,
]
/** Metres south along Campbell Street from Mill Road, then to the right of its mapped axis. */
export const camp = (s: number, r: number): Vec2 => [
  1725.6 - 0.4186 * s - 0.9081 * r,
  667.6 + 0.9081 * s - 0.4186 * r,
]
type Street = typeof stock
type Solid = NonNullable<PlacePlan['solids']>[number]
const block = (name: string, at: Street, [s, S]: Vec2, [r, R]: Vec2, height: number): Solid => [
  name,
  [at(s, r), at(S, r), at(S, R), at(s, R)],
  height,
]
const post = (name: string, at: Street, [s, r]: Vec2, size: number, height: number) =>
  block(name, at, [s - size, s + size], [r - size, r + size], height)

/** Middle of each parked car, then its paint. Spaces between the runs let walkers cross. */
export const cars: Record<'stockwell' | 'campbell', [s: number, r: number, paint: number][]> = {
  stockwell: [
    [13.6, -0.43, 0],
    [18.9, -0.43, 4],
    [25.6, 2.56, 1],
    [30.9, 2.56, 4],
    [36.1, 2.56, 6],
    [45.4, 2.56, 3],
    [50.7, 2.56, 7],
    [56.6, -0.43, 5],
    [62.4, 2.56, 2],
    [67.7, 2.56, 6],
    [80.4, -0.43, 1],
    [86.4, -0.43, 4],
  ],
  campbell: [
    [22.4, 0.94, 2],
    [27.7, 0.94, 0],
    [33, 0.94, 4],
    [38.3, 0.94, 6],
    [51.6, -2.1, 3],
  ],
}
/** Two cars face the planters across the end of Argyle Street. */
export const last: [s: number, r: number, paint: number][] = [
  [-2, 4.1, 2],
  [1.8, 4.6, 6],
]
/** No entry signs, turned in radians from east. */
export const oneWay: [s: number, r: number, turn: number][] = [
  [3.5, -2.1, 0],
  [-3.4, -1.6, 0.5],
]
export const wheeled: Vec2[] = [
  [7.1, 4.8],
  [111.4, -2.08],
]

/** Brick planters that close the middle of Argyle Street, as limits in s and r. */
export const planters: [Vec2, Vec2][] = [
  [
    [0.95, 2.87],
    [8.5, 14.5],
  ],
  [
    [-3.55, -1.35],
    [8.45, 14.45],
  ],
]
export const bollards: Vec2[] = [
  [1.15, 8.1],
  [-1.55, 8.1],
  [1.15, 14.9],
  [-1.55, 14.9],
]
export const permits: Vec2[] = [
  [1.95, 8.05],
  [-2.5, 8.05],
]
export const poles = {
  closure: [2.75, 18.3],
  stockwell: [41.6, 4.05],
  campbell: [16.4, -3.95],
} satisfies Record<string, Vec2>
/** Large waste bins by the tree in Campbell Street. */
export const bins: [s: number, r: number, tint: string][] = [
  [14.7, 5.6, '#2f6f9e'],
  [16.6, 5.75, '#5c3a6e'],
  [18.4, 5.6, '#3f4447'],
]
/** Posts of the notice board, the door rails and the bollards in front of the church. */
export const church = { board: [125.35, 16.85], rails: [8.75, 11.25], bollards: [5.6, 8.2, 12.6, 15] }

// The first word of each name tells ../stockwellStreet.ts what to draw.
export const walls: NonNullable<PlacePlan['walls']> = [
  ['brick-garden', [stock(65.6, 5.4), stock(73.5, 5.32)], 0.24, 1.75],
  ['board-drive', [stock(73.5, 5.5), stock(73.5, 16.6)], 0.1, 1.8],
  ['gate-alley', [stock(35.75, -3.1), stock(37, -3.4)], 0.1, 1.9],
  ['board-gardens', [camp(12.7, -5.06), camp(30, -5.06), camp(57.3, -5.06)], 0.1, 1.8],
  ['board-end', [camp(57.3, -5.06), camp(56.6, 6.8)], 0.1, 1.8],
  ['board-house', [camp(44, 4), camp(47.4, 6.5)], 0.1, 1.8],
  ['board-yard', [camp(13.2, 7), camp(20.1, 7)], 0.1, 1.8],
]

export default {
  bounds: [1684, 662, 1768, 811],
  homes: [
    'w133169132',
    'w1185852810',
    'w1447352081',
    'w133169120',
    'w133169121',
    'w133177039',
    'w1447352080',
    'w133177037',
    'w133177034',
    'w133177035',
    'w1446978984',
    'w1446978985',
    'w1446978986',
    'w1446978987',
    'w1447352083',
    'w1447352084',
    'w1447352085',
    'w1447352086',
    'w1447352087',
    'w133175137',
    'w133175140',
    'w133175141',
    'w133175142',
    'w133175144',
  ],
  // Listing the cycle path lets a route pass the narrow gap between the planters.
  ways: ['w4196779', 'w1085335330', 'w4196786'],
  unraised: ['w4196779', 'w1085335330'],
  trees: [
    [1711.6, 789.5, 6.5, 4.5, 'Sorbus'],
    [1709.8, 793.5, 6.5, 4.5, 'Sorbus'],
    [1715.8, 680.7, 9, 6],
    [1695, 694, 6, 4.5],
    [1711, 727, 6, 4],
    [1751.5, 762, 10, 5],
  ],
  walls,
  solids: [
    ...planters.map(([s, r], i) => block('planter-' + i, stock, s, r, 1.2)),
    ...bollards.map((at, i) => post('bollard-' + i, stock, at, 0.08, 1)),
    ...permits.map((at, i) => post('permit-' + i, stock, at, 0.05, 2.6)),
    post('pole-closure', stock, poles.closure, 0.13, 8),
    post('pole-stockwell', stock, poles.stockwell, 0.13, 8),
    post('pole-campbell', camp, poles.campbell, 0.13, 8),
    ...cars.stockwell.map(([s, r], i) =>
      block('car-' + i, stock, [s - 2.1, s + 2.1], [r - 0.87, r + 0.87], 1.45)
    ),
    ...cars.campbell.map(([s, r], i) =>
      block('parked-' + i, camp, [s - 2.1, s + 2.1], [r - 0.87, r + 0.87], 1.45)
    ),
    ...last.map(([s, r], i) => block('last-' + i, stock, [s - 0.87, s + 0.87], [r - 2.1, r + 2.1], 1.45)),
    ...oneWay.map(([s, r], i) => post('entry-' + i, stock, [s, r], 0.05, 2.7)),
    ...wheeled.map((at, i) => post('wheeled-' + i, stock, at, 0.3, 1.05)),
    ...bins.map(([s, r], i) => block('bin-' + i, camp, [s - 0.7, s + 0.7], [r - 0.55, r + 0.55], 1.35)),
    block(
      'board',
      stock,
      [church.board[0] - 0.08, church.board[0] + 0.08],
      [church.board[1] - 0.95, church.board[1] + 0.95],
      2
    ),
    ...church.rails.map((r, i) => block('rail-' + i, stock, [125.2, 126.7], [r - 0.04, r + 0.04], 1)),
    ...church.bollards.map((r, i) => post('church-' + i, stock, [127.2, r], 0.08, 0.9)),
  ],
} satisfies PlacePlan
