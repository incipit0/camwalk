import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
// Metres east (U) and north (V) of the Mott Building's south-west corner.
const at = (u: number, v: number): Vec2 => [-1832.6 + 0.9907 * u + 0.1358 * v, -505.1 + 0.1358 * u - 0.9907 * v]
const plot = (u: number, v: number, U: number, V: number): Quad => [at(u, v), at(U, v), at(U, V), at(u, V)]

export default {
  bounds: [-1749, -558, -1699, -483],
  homes: ['w164368487'],
  trees: [
    // A spreading tree and an ivy-clad one stand on the lawn by the second-floor windows.
    [...at(100.9, 43), 8.5, 7],
    [...at(103.6, 46.3), 6, 3.6],
    // Ivy-clad tree between the service road and the Broers Building.
    [-1838.1, -507.7, 11.5, 8],
  ],
  walls: [
    ['beech-west', [at(95.7, 47.6), at(95.7, 55)], 1.2, 1.8],
    ['beech-south', [at(96.3, 49.6), at(117.4, 50.2)], 1.2, 1.75],
    ['beech-east', [at(118, 49.6), at(118, 55.4)], 1.1, 1.7],
  ],
  solids: [
    ['stands', plot(98.8, 52.7, 115.4, 55), 0.8],
    ['switchgear-south', plot(96.2, 16.4, 97.5, 19.2), 2],
    ['switchgear-north', plot(96.3, 22.6, 97.4, 24.6), 1.75],
    ['sign', plot(116.7, 47.6, 117.1, 47.8), 2.3],
    ['car-0', plot(95.4, -3.9, 97.2, 0.4), 1.45],
    ['car-1', plot(86.2, -3.6, 90.5, -1.8), 1.45],
  ],
} satisfies PlacePlan
