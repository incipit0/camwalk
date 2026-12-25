import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Stairs and porches that stand outside the mapped outlines of the school's
// buildings. X runs along the wall from its left end and Z points outdoors.
type Solid = NonNullable<PlacePlan['solids']>[number]
const along =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (name: string, [l, r]: Vec2, [n, s]: Vec2, height: number): Solid => {
    const d = Math.hypot(X - x, Z - z),
      c = (X - x) / d,
      t = (Z - z) / d
    const at = (u: number, v: number): Vec2 => [x + u * c - v * t, z + u * t + v * c]
    return [name, [at(l, n), at(r, n), at(r, s), at(l, s)], height]
  }
const north = along([237.8, 750.8], [272.7, 747.8]),
  chapelSouth = along([254.3, 807.7], [275.6, 806.1]),
  chapelNorth = along([276.1, 793.6], [253.4, 795.3]),
  rugg = along([114.2, 911.7], [118.6, 901.3]),
  sports = along([279.6, 1072.9], [275.9, 1045.2])

export default {
  homes: ['w138144349', 'w226729318', 'w226699756'],
  solids: [
    north('north-house-west-stair', [0.45, 5.75], [0, 1.5], 2.1),
    north('north-house-east-stair', [29.3, 34.6], [0, 1.5], 2.1),
    chapelSouth('chapel-south-porch', [11.4, 15], [0, 0.75], 4),
    chapelNorth('chapel-north-porch', [7.7, 11.4], [0, 0.75], 4),
    rugg('rugg-spiral-stair', [8.5, 10.5], [0.1, 2], 7),
    sports('sports-centre-stair', [12.3, 18.6], [0.1, 1.3], 3),
  ],
} satisfies PlacePlan
