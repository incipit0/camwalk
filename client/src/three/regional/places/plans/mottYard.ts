import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
// Metres east (U) and north (V) of the Mott Building's south-west corner.
const at = (u: number, v: number): Vec2 => [-1832.6 + 0.9907 * u + 0.1358 * v, -505.1 + 0.1358 * u - 0.9907 * v]
const plot = (u: number, v: number, U: number, V: number): Quad => [at(u, v), at(U, v), at(U, V), at(u, V)]
const post = (u: number, v: number, r = 0.13) => plot(u - r, v - r, u + r, v + r)

/** Single shrubs on the bank west of the road: U, V and size. */
export const shrubs: [number, number, number][] = [
  [-5.6, 4, 1],
  [-6.2, 9, 1.3],
  [-5.8, 14, 1.1],
  [-5.2, 29, 1.2],
  [-4.9, 36, 1],
]
const bollards: Vec2[] = [
  [0, -6.35],
  [2.9, -6.3],
  [6.3, -6.3],
]

export default {
  bounds: [-1839, -579, -1739, -473],
  homes: ['w164348348', 'w366109420', 'w366109421', 'w366109419'],
  ways: ['w164021960', 'w164021969', 'w164021984', 'w164021986'],
  walls: [
    // Fences on both sides of the gate path, which stays open between them.
    ['path-west', [at(12.75, -19.4), at(12.95, -26.6)], 0.12, 1.05],
    ['path-east', [at(15.85, -19.4), at(15.95, -26.6)], 0.12, 1.05],
    ['green-path', [at(15.1, -10.2), at(15.3, -14.2)], 0.16, 2.2],
    ['green-road', [at(15.1, -10.2), at(25.6, -10.2)], 0.16, 2.2],
    ['boards-path', [at(15.3, -14.2), at(15.6, -19.3)], 0.14, 1.9],
    ['boards-road', [at(6, -10.6), at(12.2, -10.6)], 0.14, 2],
    ['bramble', [at(5.3, -11.3), at(-3, -11.5)], 1.3, 0.9],
    ['west-hedge', [at(-6, 19.4), at(-6, 25.6)], 1.2, 2.1],
  ],
  solids: [
    ['tank-compound', plot(0.25, -5.95, 6.15, -0.1), 2.3],
    ['gas-compound', plot(6.35, -6.1, 12.15, -0.1), 2.3],
    ['cabinet', plot(13.75, -6.4, 18.15, -1.5), 2.8],
    ['mesh-yard', plot(18.6, -6.1, 29.6, -0.1), 2],
    ['lean-to', plot(47, -5.3, 55.2, -0.1), 2.4],
    ['cooler', plot(66, -4.6, 69.4, -2.6), 1.9],
    ['east-plant', plot(75, -3.1, 79, -0.7), 2.5],
    ['shed', plot(15.9, -19.2, 25.4, -14.4), 2.5],
    ['plant-room', plot(7.2, 17.6, 12.8, 25), 3.4],
    ['air-plant', plot(4.6, 29.4, 9.2, 31.8), 3.1],
    ['duct', plot(9.2, 30.4, 12.9, 30.8), 1.1],
    ['steel-store', plot(6.6, 41.5, 9.3, 53), 3.1],
    ['barrier-south', plot(13.05, -20.38, 13.86, -20.2), 1.05],
    ['barrier-north', plot(14.72, -18.6, 15.55, -18.42), 1.05],
    ['blue-bin', plot(10.9, -14, 12, -13), 1.1],
    ['grit-bin', plot(11, -12.4, 12, -11.6), 0.8],
    ['pole', post(8.8, -19.4, 0.16), 3],
    ['no-entry', post(11.3, -10.15, 0.06), 2.6],
    ...shrubs.map(([u, v, size], i): [string, Quad, number] => ['shrub-' + i, post(u, v, size * 0.4), size]),
    ...bollards.map(([u, v], i): [string, Quad, number] => ['bollard-' + i, post(u, v), 1]),
  ],
} satisfies PlacePlan
