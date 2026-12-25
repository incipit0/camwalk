import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Bays and porches that stand in front of the mapped outlines. Stations run
// along Thornton Road from this corner. Offsets are from its axis, positive on
// the even side. ../thorntonHomes.ts sets out the houses on the same line.
export const thornton: [Vec2, Vec2] = [
  [-2056.3, -2851.8],
  [-1667.5, -2552.4],
]
const [[x, z], [X, Z]] = thornton,
  d = Math.hypot(X - x, Z - z)
const at = (s: number, t: number): Vec2 => [
  x + ((X - x) * s - (Z - z) * t) / d,
  z + ((Z - z) * s + (X - x) * t) / d,
]
type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]
const block = (name: string, [s, S]: Vec2, [t, T]: Vec2, height = 5): Solid => [
  name,
  [at(s, t), at(S, t), at(S, T), at(s, T)],
  height,
]
/** A front bay by its centre, on a wall this far north-east of the axis. */
const bay = (number: number, s: number, wall: number) =>
  block('bay-' + number, [s - 1.4, s + 1.4], [-wall, 0.55 - wall])

/**
 * Metres along the last straight of St Margaret's Road, then north of it. The
 * front gardens close up towards the homes, from the mapped fences to the
 * surveyed edge 6.2 m from the road. The road bends away before the straight.
 */
export const margaret = (s: number, n: number): Vec2 => {
  const edge = 6.2 + 0.043 * Math.min(0, s),
    m = n < 10 ? 10 - ((10 - n) * (10 - edge)) / 5.15 : n
  return [-1883.3 + 0.8158 * s + 0.5784 * m, -2570.5 + 0.5784 * s - 0.8158 * m]
}
const m = margaret
/** Station, offset, size and whether the shrub is golden. */
export const shrubs: [s: number, n: number, size: number, golden?: boolean][] = [
  [-13.4, 9.2, 0.9],
  [-9.6, 9.3, 1.1, true],
  [-4.2, 9.2, 0.8, true],
  [2.4, 9.7, 1],
  [9.2, 6, 0.8, true],
  [10.6, 6.1, 1],
  [12.2, 6, 0.75],
  [13.7, 6.1, 0.95, true],
  [12.8, 8.9, 0.9],
  [16.3, 9.4, 1.2],
]

// Rear boundaries of the gardens on Thornton Road, by station. The even side
// meets the fences of St Margaret's Road.
const ends: Record<'even' | 'odd', Vec2[]> = {
  even: [
    [223.3, 58.8],
    [276, 61.6],
    [296.9, 65.7],
    [331.6, 63.4],
    [410.3, 60.3],
  ],
  odd: [
    [262.9, -43.5],
    [288.9, -42.3],
    [367.4, -42.3],
  ],
}
const end = (list: Vec2[], s: number) => {
  const i = list.findIndex(([S]) => S >= s),
    [[a, t], [b, T]] = [list[i - 1] ?? list[0], list[i]]
  return b > a ? t + ((T - t) * (s - a)) / (b - a) : T
}
/** Fence behind the homes, from this offset to the rear boundary. */
const rear = (side: 'even' | 'odd', s: number, from: number): Wall => [
  'rear-' + side + '-' + s,
  [at(s, from), at(s, end(ends[side], s))],
  0.08,
  1.7,
]
/** A car on the open front of No. 20, nose to the house. */
export const car = { at: m(22.7, 7.85), yaw: 2.525 }

export default {
  bounds: [-1916, -2721, -1739, -2560],
  homes: [
    'w171767417',
    'w430417212',
    'w171767430',
    'w171767395',
    'w171767415',
    'w430417213',
    'w171767435',
    'w430417214',
    'w171767408',
    'w430417215',
    'w171767406',
    'w430417216',
    'w171767392',
    'w430417217',
    'w171767454',
    'w430417219',
    'w171767414',
    'w430417220',
    'w1366971545',
    'w171767404',
    'w171767455',
    'w1368814679',
    'w171767389',
    'w1368814681',
    'w171767442',
    'w171767427',
    'w171767421',
    'w172912760',
    'w172912763',
    'w172912840',
    'w172912826',
  ],
  // Front gardens of Nos 14 to 20 St Margaret's Road. The first word of a name
  // tells ../thorntonHomes.ts what to draw.
  walls: [
    ['wild-14', [m(-18.9, 5.7), m(-19, 9.8)], 1, 2],
    ['privet-14', [m(-14.1, 5.4), m(-12.7, 5.4)], 0.6, 1.2],
    ['privet-14b', [m(-10.9, 5.4), m(-8.4, 5.4)], 0.55, 0.75],
    ['privet-15', [m(-7.9, 6), m(-7.7, 9.5)], 0.6, 1.2],
    ['laurel-16', [m(-6.6, 7.2), m(-5, 7.2)], 2.3, 3.3],
    ['privet-16', [m(-3.9, 5.4), m(-1.9, 5.4)], 0.6, 1.2],
    ['fence-16', [m(3.3, 5.2), m(3.3, 10.6)], 0.1, 1],
    ['brick-18', [m(8.5, 5.2), m(14.6, 5.2)], 0.24, 0.6],
    ['privet-19', [m(15.2, 5.7), m(15.2, 9.6)], 0.6, 1.3],
    ['privet-21', [m(24.75, 6), m(24.75, 10)], 0.6, 1.2],
    ['fence-side-14', [m(-19, 10.3), m(-17.8, 10.3)], 0.1, 1.8],
    ['fence-side-16', [m(2, 12.6), m(4.6, 12.4)], 0.1, 1.8],
    // Fences between the back gardens. Their ends meet those of No. 22.
    ['rear-14', [m(-8.4, 19.6), m(-9.8, 52)], 0.08, 1.7],
    ['rear-16', [m(3, 19.4), m(3.2, 52.6)], 0.08, 1.7],
    ['rear-18', [m(14.6, 22.2), m(14.4, 52.8)], 0.08, 1.7],
    ['rear-20', [m(24.95, 22), m(25, 53)], 0.08, 1.7],
    ['rear-end', [m(-9.8, 52), m(25, 53)], 0.08, 1.7],
    ['rear-west', ends.even.slice(0, 3).map(([s, t]) => at(s, t)), 0.08, 1.7],
    ['rear-east', ends.odd.slice(1).map(([s, t]) => at(s, t)), 0.08, 1.7],
    rear('even', 223.3, 26.2),
    rear('even', 233.2, 24.8),
    rear('even', 241.9, 24.5),
    rear('even', 253.3, 24.5),
    rear('even', 264.9, 31.1),
    rear('even', 273, 24.4),
    rear('even', 282.05, 20.9),
    rear('even', 291.9, 21.8),
    rear('even', 301.25, 29.1),
    rear('even', 311.3, 26.4),
    rear('even', 321.7, 28.3),
    rear('even', 330.7, 21.8),
    rear('even', 341, 28.3),
    rear('even', 350.5, 21.6),
    rear('even', 360.4, 31.1),
    rear('even', 370.5, 25),
    rear('even', 378.9, 27.2),
    rear('even', 390, 27.8),
    rear('even', 398.8, 29.4),
    rear('odd', 271.9, -25.4),
    rear('odd', 280.8, -25.4),
    rear('odd', 296.3, -26),
    rear('odd', 305.4, -24.2),
    rear('odd', 316.3, -27.9),
    rear('odd', 324.5, -23.7),
    rear('odd', 336, -31.1),
    rear('odd', 345.2, -25.8),
    rear('odd', 355.9, -23.8),
    rear('odd', 367.4, -32.1),
  ],
  solids: [
    bay(67, 273.9, 13.7),
    bay(69, 285, 14.2),
    bay(71, 303.6, 14.5),
    bay(73, 307.6, 14.5),
    bay(75, 322.9, 14.1),
    bay(77, 326.9, 14.1),
    bay(79, 342.5, 14.2),
    bay(81, 348, 14.35),
    bay(83, 360.2, 14.4),
    ['car-20', [m(21.8, 4.85), m(23.6, 4.85), m(23.6, 10.6), m(21.8, 10.6)], 1.45],
    block('porch-76', [343.4, 345.7], [11.2, 12.7], 3),
    // Parts of the surveyed homes that stand outside the mapped outlines.
    block('rear-54', [238.1, 239], [24.5, 29.5], 3),
    block('side-58', [253.85, 254.3], [12.65, 20.9]),
    block('rear-64', [286.3, 286.95], [21.5, 25.9], 3),
    block('rear-68', [309.5, 311.25], [21.6, 26.15], 2.5),
    block('rear-72', [325.3, 329.6], [24.7, 25.3], 2.9),
    ...shrubs.map(([s, n, size]): Solid => {
      const h = size * 0.42
      return ['shrub-' + s, [m(s - h, n - h), m(s + h, n - h), m(s + h, n + h), m(s - h, n + h)], size]
    }),
  ],
} satisfies PlacePlan
