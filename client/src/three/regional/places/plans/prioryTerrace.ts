import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres south-east along the fronts of Nos 80 to 68 Huntingdon Road, then out from them. */
export const front = (u: number, v: number): Vec2 => [
  -719.6 + 0.7631 * u - 0.6462 * v,
  -1338.5 + 0.6462 * u + 0.7631 * v,
]
/** Metres south-east along Huntingdon Road from Westfield Road, then towards the college. */
export const road = (s: number, o: number): Vec2 => {
  // The road bends slightly at Priory Street, 98 m along.
  const t = Math.max(0, s - 98)
  return [
    -764.1 + 0.752 * (s - t) + 0.7724 * t - (t ? 0.6354 : 0.6592) * o,
    -1362.2 + 0.6592 * (s - t) + 0.6356 * t + (t ? 0.7722 : 0.752) * o,
  ]
}
/** Line of the front walls, and the gaps that lead to each pair of doors. */
export const wallLine = 1.02
export const gaps: Vec2[] = [
  [4.45, 5.6],
  [10.85, 13.65],
  [23.4, 26.2],
  [35.45, 38.25],
]
export const frontWalls: Vec2[][] = [0.1, ...gaps.map(([, b]) => b)].map((a, i) => [
  front(a, wallLine),
  front(gaps[i]?.[0] ?? 43.55, wallLine),
])
/** The gate piers between two neighbours. */
export const piers = [12.25, 24.8, 36.85]
export const corner = [front(43.55, wallLine), front(43.55, 0.1)]
export const yard = [front(42.95, -10.3), front(42.4, -19)]

export const islands = [67.2, 70.8]
export const mast: Vec2 = [115.5, 5.4]
export const lamps: Vec2[] = [
  [8, 4.8],
  [43, -5.6],
  [77, 4.8],
  [112, -5.6],
]
export const cabinets: Vec2[] = [
  [112.9, 5.36],
  [117.6, 5.36],
]

type Quad = [Vec2, Vec2, Vec2, Vec2]
const block = (s: number, o: number, w: number, d: number): Quad => [
  road(s - w / 2, o - d / 2),
  road(s + w / 2, o - d / 2),
  road(s + w / 2, o + d / 2),
  road(s - w / 2, o + d / 2),
]

export default {
  bounds: [-777, -1373, -671, -1278],
  homes: ['w158289155'],
  walls: [
    ...frontWalls.map((line, i): [string, Vec2[], number, number] => ['front-' + i, line, 0.23, 0.75]),
    ['corner', corner, 0.23, 0.75],
    ['yard', yard, 0.23, 2],
  ],
  solids: [
    ...piers.map((u, i): [string, Quad, number] => [
      'pier-' + i,
      [front(u - 0.17, 0.85), front(u + 0.17, 0.85), front(u + 0.17, 1.19), front(u - 0.17, 1.19)],
      0.95,
    ]),
    ...islands.map((s, i): [string, Quad, number] => ['island-' + i, block(s, 0, 1.5, 0.9), 1]),
    ['mast', block(...mast, 0.36, 0.36), 3],
    ...lamps.map(([s, o], i): [string, Quad, number] => ['lamp-' + i, block(s, o, 0.2, 0.2), 3]),
    ...cabinets.map(([s, o], i): [string, Quad, number] => ['cabinet-' + i, block(s, o, 1, 0.5), 1.3]),
  ],
} satisfies PlacePlan
