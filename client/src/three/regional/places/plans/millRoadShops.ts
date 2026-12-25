import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
/** Metres along a line from a towards b, then to its right. For a front that is out into the street. */
const frame = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return (x: number, y: number): Vec2 => [a[0] + u * x - v * y, a[1] + v * x + u * y]
}
type Frame = ReturnType<typeof frame>

/** Along the mapped streets from Mill Road or Argyle Street. An offset to the right is positive. */
export const campbell = frame([1731.9, 653.8], [1725.6, 667.6]),
  stockwell = frame([1744.9, 680.9], [1752.1, 662.9]),
  argyle = frame([1677.5, 627.1], [1650.4, 696.5])
/** Along the shop fronts from their left ends. */
export const bridge = frame([1686.2, 637.3], [1679.9, 634.3]),
  no162 = frame([1707.7, 650.1], [1702.9, 647.9]),
  no164 = frame([1712.2, 652.2], [1707.7, 650.1]),
  no166 = frame([1716.5, 654.5], [1712.2, 652.2]),
  no170 = frame([1726.1, 659.1], [1721.6, 656.9]),
  no172 = frame([1737.8, 664.9], [1731.9, 662.3])

const block = (name: string, at: Frame, [x, X]: Vec2, [y, Y]: Vec2, height: number): Solid => [
  name,
  [at(x, y), at(X, y), at(X, Y), at(x, Y)],
  height,
]
const post = (name: string, at: Frame, [x, y]: Vec2, size: number, height: number) =>
  block(name, at, [x - size, x + size], [y - size, y + size], height)

/** The planter turns with the pavement, then runs on in front of The Bridge. */
export const planter = {
  long: [
    [-3.3, -0.08],
    [-0.04, 0.68],
    [-0.04, -0.5],
    [-3.05, -1.2],
  ] as Vec2[],
  short: [
    [-0.04, 0.68],
    [0.95, 0.68],
    [0.95, 0.05],
    [-0.04, 0.05],
  ] as Vec2[],
}
/** Large bins in the recess behind No. 170, clear of the sign that stands before them. */
export const bins: Vec2[] = [
  [15.8, 4.78],
  [17.1, 4.72],
  [18.4, 4.78],
]
export const cabinets: Vec2 = [8.9, 10.9]
export const island: Vec2 = [13, 1.3]
/** Signs on posts: no entry from Mill Road, then the dead end. */
export const noEntry: Vec2[] = [
  [14.1, -2.15],
  [13.7, 3.3],
]
export const deadEnd: Vec2 = [6.5, 2.75]
export const lamps: [at: Frame, x: number, y: number][] = [
  [no166, 1.3, 2.5],
  [no172, -2.5, 1.9],
]
export const litter: Vec2[] = [
  [0.55, 2.5],
  [2.05, 2.5],
]
export const benches: Vec2[] = [
  [2.7, 2.15],
  [5.5, 2.15],
]
export const pots: Vec2[] = [
  [0.75, 2.2],
  [6.6, 2.3],
]
export const car: Vec2 = [2.75, 1.52]

export const walls: NonNullable<PlacePlan['walls']> = [
  // The first word of each name tells ../millRoadShops.ts what to draw.
  ['buff-156', [bridge(-9.15, -0.62), bridge(-5.2, -0.55), bridge(-4.35, -0.36)], 0.22, 1],
  ['low-162', [no162(0.12, 0.12), no162(0.12, 2.35), no162(3.75, 2.35)], 0.2, 0.7],
  ['gate-162', [no162(3.9, 2.35), no162(4.66, 2.35)], 0.06, 1.05],
  ['trellis-164', [no164(1, 2.2), no164(3.6, 2.2)], 0.08, 1.05],
  ['hedge-164', [no164(0.45, 0.3), no164(0.45, 2.1)], 0.85, 1.9],
  ['lattice-166', [no166(0.2, 1.95), no166(2.4, 1.95)], 0.08, 0.85],
  ['board-argyle', [[1674.3, 647.5], argyle(28, -4.62), argyle(36, -4.62), [1669.75, 663.5]], 0.1, 1.8],
  [
    'board-yard',
    [
      [1686.9, 662.3],
      [1677.2, 667.5],
    ],
    0.1,
    1.8,
  ],
  [
    'board-back',
    [
      [1690.4, 663.7],
      [1703.8, 670.3],
    ],
    0.1,
    1.8,
  ],
  [
    'board-rear',
    [
      [1706.8, 671.6],
      [1712.4, 675.9],
    ],
    0.1,
    1.8,
  ],
]

export default {
  bounds: [1663, 632, 1757, 683],
  homes: [
    'w133174070',
    'w133174071',
    'w133174072',
    'w133174073',
    'w133174074',
    'w133174075',
    'w133174076',
    'w133174077',
    'w133174078',
    'w133174079',
    'w133175138',
    'w133175143',
    'w133175145',
    'w133169140',
  ],
  ways: ['w4196780', 'w101848653'],
  unraised: ['w4196780', 'w101848653'],
  trees: [[1678, 659, 8, 4, 'Betula']],
  walls,
  solids: [
    ['planter-long', planter.long.map((p) => bridge(...p)) as Solid[1], 1.15],
    ['planter-short', planter.short.map((p) => bridge(...p)) as Solid[1], 1.15],
    post('pier-a', no162, [3.72, 2.35], 0.17, 1.2),
    post('pier-b', no162, [4.84, 2.35], 0.17, 1.2),
    ...bins.map(([s, r], i) => block('bin-' + i, campbell, [s - 0.6, s + 0.6], [r - 0.5, r + 0.5], 1.3)),
    block('cabinets', campbell, cabinets, [2.72, 3.1], 1.2),
    block('island', stockwell, [island[0] - 0.4, island[0] + 0.4], [island[1] - 0.3, island[1] + 0.3], 1.1),
    ...noEntry.map((at, i) => post('entry-' + i, stockwell, at, 0.05, 2.7)),
    post('dead-end', campbell, deadEnd, 0.05, 2.7),
    ...lamps.map(([at, x, y], i) => post('lamp-' + i, at, [x, y], 0.1, 8)),
    ...litter.map((at, i) => post('litter-' + i, no166, at, 0.27, 1.1)),
    ...benches.map(([x, y], i) => block('bench-' + i, no172, [x - 0.6, x + 0.6], [y - 0.23, y + 0.23], 0.45)),
    ...pots.map((at, i) => post('pot-' + i, no172, at, 0.2, 0.6)),
    block('car', no170, [car[0] - 2.1, car[0] + 2.1], [car[1] - 0.87, car[1] + 0.87], 1.45),
  ],
} satisfies PlacePlan
