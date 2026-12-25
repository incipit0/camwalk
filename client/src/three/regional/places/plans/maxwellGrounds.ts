import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
type Spot = [u: number, v: number, turn: number]

// The avenue grid of the jjThomson place. U runs north and V runs west.
const at = (u: number, v: number): Vec2 => [
  -1821.5 + 0.25375 * u - 0.96727 * v,
  -800.1 - 0.96727 * u - 0.25375 * v,
]
/** A block of the given length along its turned axis. */
function block([u, v, turn]: Spot, length: number, depth: number): Quad {
  const [c, s] = [Math.cos(turn) / 2, Math.sin(turn) / 2]
  const corner = (i: number, j: number) =>
    at(u + i * length * c - j * depth * s, v + i * length * s + j * depth * c)
  return [corner(-1, -1), corner(-1, 1), corner(1, 1), corner(1, -1)]
}

// The timber approach climbs in reality. The walk keeps the surveyed ground,
// so the boards lie flush and only the outer rail is solid. The wall stops
// anyone on the inner side.
const rail = Array.from({ length: 10 }, (_, i): Vec2 => [-1808.62 - 0.35 * i, -727.95 + 2.592 * i])

/** West Hub forecourt, placed by eye from the avenue views of 2022 and 2023. */
export const bowls: Spot[] = [
  [-121.2, -0.9, 0.4],
  [-107.6, -1.4, 0.06],
  [-99.2, -1.2, -0.1],
]
export const longTables: Spot[] = [
  [-105.6, 3.4, 0.05],
  [-101.6, 3.1, 0.1],
]
export const smallTables: Spot[] = [
  [-112.6, 4, 0.2],
  [-109.6, 3.2, 0],
]
export const bin: Spot = [-90.2, 8.4, 0.13]
export const stands: Spot[] = Array.from({ length: 6 }, (_, i) => [-121.4, 2.6 + i * 0.9, Math.PI / 2])

export default {
  bounds: [-1891, -824, -1751, -676],
  ways: [
    'w1104719927',
    'w359378366',
    'w390253292',
    'w390253294',
    'w395568650',
    'w395568652',
    'w395568655',
    'w395568657',
    'w1064052665',
    'w1064052675',
    'w1242840862',
    'w1302275687',
  ],
  walls: [
    ['approach', [...rail, [-1812.44, -699.09], [-1814.76, -699.7]], 0.08, 1.1],
    // Stop short of the drawn rail to keep the last mapped steps clear.
    [
      'end-rail',
      [
        [-1817.04, -692.55],
        [-1813.76, -691.69],
      ],
      0.08,
      1.1,
    ],
  ],
  solids: [
    ...bowls.map((p, i): [string, Quad, number] => ['bowl-' + i, block(p, 2.3, 0.7), 0.42]),
    ...longTables.map((p, i): [string, Quad, number] => ['table-' + i, block(p, 2.4, 1.7), 0.74]),
    ...smallTables.map((p, i): [string, Quad, number] => ['small-' + i, block(p, 0.8, 0.8), 0.74]),
    ['bin', block(bin, 1.3, 0.6), 1.1],
    ['stands', block([-121.4, 4.85, 0], 0.8, 4.8), 0.8],
  ],
} satisfies PlacePlan
