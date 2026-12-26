import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// From the first point of w1576149901 and the third of w1576149902.
// s runs along the carriageway and d back towards the park row.
export type Spur = 'west' | 'east'
export const at = (spur: Spur, s: number, d: number): Vec2 =>
  spur === 'west'
    ? [1340.5 + 0.845489 * s - 0.533993 * d, -1138.4 - 0.533993 * s - 0.845489 * d]
    : [1415.1 + 0.829306 * s - 0.558794 * d, -1185.1 - 0.558794 * s - 0.829306 * d]

// Edge 0 of each townhouse, with the short garden hedge stopping well
// behind the pavement. The park fronts are on the opposite elevation.
type Plot = [id: string, spur: Spur, left: number, right: number, wall: number, end: number, height: number]
export const plots: Plot[] = [
  ['w803111666', 'west', 23.3, 28.77, 15.92, 8.35, 0.67],
  ['w131414429', 'west', 28.77, 34.15, 15.78, 7.71, 0.57],
  ['w803111673', 'west', 36.09, 42.17, 15.83, 7.2, 0.59],
  ['w803111674', 'west', 42.17, 48.24, 15.9, 8.6, 0.63],
  ['w131414425', 'west', 48.24, 54.23, 16.02, 7.9, 0.68],
  // Leave the two flats and the full width of w4008120 between spurs.
  ['w131414437', 'east', -4.88, 1.08, 16.55, 8.48, 0.65],
  ['w803111672', 'east', 1.08, 7.12, 16.28, 7.32, 0.62],
  ['w803111671', 'east', 7.12, 13.03, 15.94, 7.96, 0.69],
  ['w131414430', 'east', 15.64, 20.82, 15.51, 7.27, 0.58],
  ['w803111670', 'east', 20.82, 26.01, 15.15, 7.54, 0.59],
  ['w803111669', 'east', 26.01, 31.11, 14.79, 8.43, 0.68],
  ['w803111668', 'east', 31.11, 36.43, 14.49, 7.21, 0.56],
  ['w803111667', 'east', 36.43, 41.53, 14.16, 7.52, 0.62],
]
const walls: NonNullable<PlacePlan['walls']> = plots.map(([id, spur, left, , wall, end, height]) => [
  id,
  [at(spur, left + 0.41, wall - 2.41), at(spur, left + 0.41, end)],
  0.42,
  height,
])

export default {
  bounds: [1351, -1221, 1448, -1155],
  walls,
} satisfies PlacePlan
