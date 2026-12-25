import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Four = [Vec2, Vec2, Vec2, Vec2]
/** Metres along a line from its first point, then to its right. */
const frame = ([x, z]: Vec2, [X, Z]: Vec2) => {
  const d = Math.hypot(X - x, Z - z),
    [u, v] = [(X - x) / d, (Z - z) / d]
  return (s: number, r: number): Vec2 => [x + u * s - v * r, z + v * s + u * r]
}
const box = (at: ReturnType<typeof frame>, [l, r]: Vec2, [n, f]: Vec2): Four => [
  at(l, n),
  at(r, n),
  at(r, f),
  at(l, f),
]
/** The car park, from the end of the drive: metres east, then south. */
export const lot = frame([348.8, -1245.3], [358.5, -1242.87])
export const lotYaw = -0.246
export const cars: [e: number, s: number, paint: number][] = [
  [-4.6, -3.2, 1],
  [1.2, -3.2, 4],
  [7.2, -3.2, 2],
]
/** Along the west edge of the allotments from the south, then east. */
export const plots = frame([303.8, -1267.9], [320.4, -1345])
const outline: Vec2[] = [
  [328.9, -1262.7],
  [340.6, -1293.7],
  [348.3, -1289.1],
  [361.9, -1303.7],
  [354, -1309.7],
  [320.4, -1345],
  [303.8, -1267.9],
]
const inside = ([x, z]: Vec2) =>
  outline.reduce((odd, [a, b], i) => {
    const [c, d] = outline[(i + 1) % outline.length]
    return b > z !== d > z && x < a + ((z - b) / (d - b)) * (c - a) ? !odd : odd
  }, false)
/** Beds of 3.2 by 7.6 m with grass between them. */
export const beds = Array.from({ length: 6 }, (_, row) =>
  Array.from({ length: 9 }, (_, i): Vec2 => [2 + row * 9.6, 1.4 + i * 4.5])
)
  .flat()
  .filter(([s, r]) =>
    (
      [
        [-0.6, -0.6],
        [8.2, -0.6],
        [8.2, 3.8],
        [-0.6, 3.8],
      ] as Vec2[]
    ).every(([a, b]) => inside(plots(s + a, r + b)))
  )
/** A shed stands at the end of these beds, in place of the last rows. */
export const sheds = [3, 9, 16, 20].filter((i) => i < beds.length)
export const shed = (i: number): Vec2 => [beds[i][0] + 6.5, beds[i][1] + 1.6]
/** Benches on the lawn before the pavilion, facing it. */
export const benches: Vec2[] = [
  [353.1, -1284.9],
  [349.6, -1288.6],
]
export const benchYaw = 2.37
const seat = ([x, z]: Vec2): Four =>
  box(frame([x, z], [x + Math.cos(benchYaw), z - Math.sin(benchYaw)]), [-0.8, 0.8], [-0.3, 0.3])

export default {
  bounds: [303, -1326, 363, -1232],
  trees: [
    // Pink cherries round the car park
    [349.8, -1225.2, 4.6, 4, 'Prunus'],
    [337.6, -1226.4, 4.4, 3.8, 'Prunus'],
    [356.9, -1229.6, 4.6, 4, 'Prunus'],
    // Fruit trees and a purple plum among the plots
    [326.6, -1296, 3.8, 3.4, 'Malus'],
    [337.2, -1309.4, 5.4, 4.6, 'Prunus'],
    [321.8, -1322.6, 4, 3.6, 'Malus'],
  ],
  solids: [
    ...cars.map(([e, s], i): [string, Four, number] => [
      'car-' + i,
      box(lot, [e - 0.95, e + 0.95], [s - 2.2, s + 2.2]),
      1.45,
    ]),
    ...sheds.map((i): [string, Four, number] => {
      const [s, r] = shed(i)
      return ['shed-' + i, box(plots, [s - 1.15, s + 1.15], [r - 0.85, r + 0.85]), 2.1]
    }),
    ...benches.map((p, i): [string, Four, number] => ['bench-' + i, seat(p), 0.85]),
  ],
} satisfies PlacePlan
