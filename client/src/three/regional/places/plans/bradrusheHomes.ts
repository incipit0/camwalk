import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Parts of the homes that stand outside their mapped outlines. Each frame
// starts at one map corner. X runs along the wall and Z points outdoors.
type Solid = NonNullable<PlacePlan['solids']>[number]
const block =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (name: string, [l, r]: Vec2, [n, s]: Vec2, height: number): Solid => {
    const d = Math.hypot(X - x, Z - z),
      c = (X - x) / d,
      t = (Z - z) / d
    const at = (u: number, v: number): Vec2 => [x + u * c - v * t, z + u * t + v * c]
    return [name, [at(l, n), at(r, n), at(r, s), at(l, s)], height]
  }
const three = block([-1833.1, -1196.4], [-1841.8, -1202.2]),
  five = block([-1798.9, -1195], [-1805.3, -1181.8]),
  eight = block([-1827.8, -1151], [-1836.6, -1133.7])

export default {
  bounds: [-1849, -1209, -1801, -1163],
  homes: [
    'w119245411',
    'w119245433',
    'w119245513',
    'w119245519',
    'w119245429',
    'w176206701',
    'w176206702',
    'w176206715',
    'w176206710',
  ],
  solids: [
    three('garage-3', [9.3, 15.1], [-16.45, -11.25], 3),
    three('stack-3', [7.15, 7.95], [0, 0.6], 3),
    three('post-3a', [5.7, 5.9], [-15.3, -15.1], 2.4),
    three('post-3b', [5.7, 5.9], [-11.7, -11.5], 2.4),
    five('lean-to-5', [0.8, 8.7], [-9.8, -7.3], 2.5),
    five('stack-5', [14.7, 15.3], [-5.8, -5], 3),
    eight('lean-to-8', [8.5, 13.2], [-8.6, -6.8], 2.4),
  ],
} satisfies PlacePlan
