import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'
import { at } from './thorntonGardens'

// The first part of the straight on w4076056, measured as in thorntonGardens.
// Positive offsets are on the even side. The footway ends at 6.2 m. Keep
// each gate folded back into the garden, outside the whole paved opening.
export const gates: [station: number, hinge: number, end: number, material: 'timber' | 'iron'][] = [
  [71.58, 6.6, 7.97, 'timber'],
  [75.1, 6.6, 7.97, 'timber'],
  [87.44, -6.6, -8, 'iron'],
  [90.95, -6.6, -8, 'iron'],
  [99.26, 6.79, 8.14, 'timber'],
  [102.78, 6.79, 8.14, 'timber'],
]

// On the grass between the lowered kerbs in thorntonVerges. Continue the
// stagger of the columns at 212.6 and 246.4 m along this straight.
export const lamps: Vec2[] = [
  [49.4, -4],
  [97.4, 4],
  [134.6, -4],
  [171.7, 4],
]

type Bank = [
  start: number,
  end: number,
  offset: number,
  depth: number,
  height: number,
  leaf: 'dark' | 'light' | 'gold',
]
export const banks: Bank[] = [
  // Odd side. The tall cover behind the low wall breaks at the gap between
  // the two bays. The wide drives further along stay open to the road.
  [47.95, 50.45, -7.22, 0.92, 1.85, 'dark'],
  [76.48, 78.02, -7.49, 1.2, 2.32, 'light'],
  [79.65, 80.36, -8.86, 1.1, 2.15, 'dark'],
  [107.95, 109.06, -7.21, 0.84, 0.9, 'light'],
  [110.94, 114.44, -7.36, 1.02, 1.84, 'dark'],
  [124.44, 125.7, -8.73, 1.06, 1.55, 'gold'],
  [152.24, 153.04, -7.38, 1.03, 1.9, 'light'],
  // Even side. Taller shrubs against the returns of the low palings and
  // a break either side of the side drive before the last group of pairs.
  [60.24, 62.87, 7.46, 1.12, 1.94, 'light'],
  [78.14, 78.98, 7.95, 1.24, 2.04, 'dark'],
  [80.84, 81.54, 7.58, 1.12, 1.73, 'light'],
  [96.9, 98.27, 8.7, 0.92, 1.5, 'gold'],
  [108.91, 110.59, 7.33, 0.88, 0.96, 'light'],
  [126.53, 128.48, 7.44, 1.3, 2.33, 'dark'],
  [149.01, 152.92, 7.43, 1.04, 1.7, 'light'],
  [163.21, 165.12, 7.5, 1.17, 1.97, 'dark'],
  [170.14, 172.9, 7.4, 1.1, 2.05, 'light'],
  [190.22, 192.42, 7.19, 0.94, 1.23, 'dark'],
]

type Wall = [string, Vec2[], number, number]
const post = (s: number, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(s - 0.085, r - 0.085),
  at(s + 0.085, r - 0.085),
  at(s + 0.085, r + 0.085),
  at(s - 0.085, r + 0.085),
]

export default {
  bounds: [-2016, -2830, -1907, -2727],
  walls: [
    ...gates.map(([s, r, end]): Wall => ['gate-' + s, [at(s, r), at(s, end)], 0.1, 1.11]),
    ...banks.map(([s, end, r, depth, height]): Wall => ['bank-' + s, [at(s, r), at(end, r)], depth, height]),
  ],
  solids: lamps.map(([s, r]) => ['lamp-' + s, post(s, r), 6.2]),
} satisfies PlacePlan
