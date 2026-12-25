import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[0]
type Wall = NonNullable<PlacePlan['walls']>[0]

/** A line moved to the right of its direction, with mitred bends. */
export function shift(line: Vec2[], r: number): Vec2[] {
  return line.map((p, i) => {
    const [a, c] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]]
    const unit = (u: Vec2, v: Vec2): Vec2 => {
      const d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1
      return [(u[1] - v[1]) / d, (v[0] - u[0]) / d]
    }
    const [m, n] = [i ? unit(a, p) : unit(p, c), i < line.length - 1 ? unit(p, c) : unit(a, p)]
    const q = r / (1 + m[0] * n[0] + m[1] * n[1])
    return [p[0] + (m[0] + n[0]) * q, p[1] + (m[1] + n[1]) * q]
  })
}
/** The part of a line between two values of map Z. The line must run steadily north or south. */
export function between(line: Vec2[], from: number, to: number): Vec2[] {
  const at = (z: number): Vec2 => {
    const i = line.findIndex(([, w], j) => j > 0 && (w - z) * (line[j - 1][1] - z) <= 0)
    const [a, b] = [line[i - 1], line[i]]
    return [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]
  }
  const [low, high] = [Math.min(from, to), Math.max(from, to)]
  const bends = line.filter(([, z]) => z > low + 0.2 && z < high - 0.2)
  if (Math.sign(line[1][1] - line[0][1]) !== Math.sign(to - from)) bends.reverse()
  return [at(from), ...bends, at(to)]
}

// Mapped lines, all from north to south except the west leg of the boardwalk.
// The ramp runs a little past both of its ends, so that its edges can be cut.
export const ramp: Vec2[] = [
  [-1868.3, -521],
  [-1870.2, -507.1],
  [-1872.8, -483.2],
  [-1873.3, -478],
]
export const southLeg: Vec2[] = [
  [-1874.1, -506.4],
  [-1876.2, -487.9],
  [-1877.4, -478],
]
export const westLeg: Vec2[] = [
  [-1874.1, -506.4],
  [-1910.1, -510.6],
]
export const spur: Vec2[] = [
  [-1912.9, -508.3],
  [-1896, -486.7],
]
// The ramp is 4 m wide. East is on the left of its direction.
export const rail = 1.88
export const rampRails = {
  east: between(shift(ramp, -rail), -519.35, -483.05),
  lower: between(shift(ramp, rail), -504.75, -483.55),
  upper: between(shift(ramp, rail), -519.85, -507.45),
}
/** Short rails on both sides of the timber treads between the boardwalk and the ramp. */
export const treadRails: Vec2[][] = [-504.75, -507.45].map((z) => {
  const [x] = between(shift(ramp, rail), z, z + 1)[0]
  return [
    [x, z],
    [x - 1.15, z - 0.12],
  ]
})
/** East side of the paved spur, from the timber return on Coton Path to the boardwalk. */
export const spurRail: Vec2[] = [
  [-1891.2, -485.95],
  [-1893.75, -488.6],
  [-1908.75, -507.9],
]
/** Timber post and rail beside the openings on Coton Path. */
export const returns: Vec2[][] = [
  [
    [-1881.8, -484.55],
    [-1878.15, -484.05],
  ],
  [
    [-1870.6, -483],
    [-1867.1, -482.6],
  ],
]

/** Stone baskets below the Broers Building, then a lower length beyond its corner. */
export const eastBaskets: Vec2[] = [
  [-1867.45, -510.68],
  [-1847.48, -505.31],
]
export const eastTail: Vec2[] = [eastBaskets[1], [-1842.6, -504]]

/** Slatted benches along the ramp side of the boardwalk: centre, along the boards. */
export const benches: Vec2[] = [-491.2, -495.4, -499.6].map((z) => {
  const [x] = between(shift(southLeg, -1.38), z, z + 1)[0]
  return [x, z]
})
export const lifebuoys: Vec2[] = [
  [-1906.9, -508],
  [-1879.3, -491.3],
]
const quad = ([x, z]: Vec2, w: number, d: number): Solid[1] => [
  [x - w / 2, z - d / 2],
  [x - w / 2, z + d / 2],
  [x + w / 2, z + d / 2],
  [x + w / 2, z - d / 2],
]

export default {
  bounds: [-1915, -538, -1842, -482],
  ways: ['w164021957', 'w355465878', 'w164021964', 'w164021977', 'w164021978', 'w353001014'],
  walls: [
    ...Object.entries(rampRails).map(([name, line]): Wall => ['ramp-' + name, line, 0.12, 1.1]),
    // North of the ramp the rail turns towards the planted bed.
    ['ramp-head', [rampRails.east[0], [-1865.45, -524.7]], 0.12, 1.1],
    ...treadRails.map((line, i): Wall => ['treads-' + i, line, 0.1, 1.1]),
    ['spur', spurRail, 0.14, 1.15],
    ...returns.map((line, i): Wall => ['return-' + i, line, 0.12, 1.1]),
    ['baskets', eastBaskets, 0.5, 2],
    ['baskets-tail', eastTail, 0.5, 1.7],
    // Shrubs at the west end of the upper pool.
    [
      'shrubs',
      [
        [-1908.1, -522.6],
        [-1908.4, -513.4],
      ],
      1.3,
      1.1,
    ],
    // Planted bank on the south side of the water.
    [
      'bank',
      [
        [-1878.4, -491.9],
        [-1895.4, -493.7],
      ],
      1,
      1.2,
    ],
  ],
  solids: [
    ...benches.map((p, i): Solid => ['bench-' + i, quad(p, 0.5, 2.5), 0.5]),
    ...lifebuoys.map((p, i): Solid => ['lifebuoy-' + i, quad(p, 0.3, 0.3), 1.8]),
    [
      'marsh-west',
      [
        [-1868, -506.5],
        [-1870, -489.2],
        [-1858, -489],
        [-1856.6, -505.3],
      ],
      0.9,
    ],
    [
      'marsh-east',
      [
        [-1856.6, -505.3],
        [-1858, -489],
        [-1847.4, -489.2],
        [-1847.4, -503.2],
      ],
      0.9,
    ],
  ],
} satisfies PlacePlan
