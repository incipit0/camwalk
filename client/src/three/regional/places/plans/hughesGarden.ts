import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** West gable of the Wileman Building, and the direction of its front. */
export const origin: Vec2 = [1054.1, 355.8]
export const turn = Math.atan2(15.9, 25.6)
/** Map position of a point u metres along the front and v metres behind it. */
export const college = (u: number, v: number): Vec2 => [
  origin[0] + u * Math.cos(turn) + v * Math.sin(turn),
  origin[1] + u * Math.sin(turn) - v * Math.cos(turn),
]
const block = (u: number, U: number, v: number, V: number): [Vec2, Vec2, Vec2, Vec2] => [
  college(u, v),
  college(u, V),
  college(U, V),
  college(U, v),
]

/** Garden wall towards the houses in Covent Garden and the yards on Mill Road. */
export const boundary = [college(78.4, -13.6), college(78.4, 44.75), college(33, 44.8)]

export default {
  bounds: [1042, 316, 1147, 411],
  homes: ['w135921527', 'w136176029', 'w913228193', 'w913228194'],
  ways: ['w135921500', 'w135921508', 'w136177201'],
  trees: [
    [...college(35.6, 32.3), 8, 6],
    [...college(45.2, 25.5), 11, 9],
    [...college(41.2, 21.4), 8, 5.5, 'Betula'],
    [...college(45, 35), 8, 6],
    [...college(56, 43.2), 9, 6],
    [...college(66.5, 43.1), 8, 5.5],
    [...college(79.4, 33.5), 10, 6.4],
    [...college(79.3, 23), 9, 6],
    [...college(79.8, -8.6), 9, 6],
  ],
  walls: [['boundary', boundary, 0.24, 1.85]],
  solids: [
    ['west-bed', block(-0.2, 10.2, -2.3, 0), 1],
    ['front-bed', block(15.8, 28.4, -2.4, 0.1), 1],
    ['tower-bed', block(34.8, 39.6, -0.5, 1.8), 1],
    ['evergreens', block(41, 46.6, -9.6, -3.1), 2],
    ['east-shrubs', block(50.8, 55.2, -10, -8.4), 1.3],
    ['lawn-shrub', block(48.5, 50.7, -9.4, -7.2), 1.6],
    ['cycles', block(-1.45, -0.65, 1, 7), 0.9],
    ['notice', block(14.7, 15.6, -3.3, -3.1), 1.3],
    ['pavilion-bench', block(68.95, 70.55, -11.7, -11.1), 0.9],
    ['lawn-bench', block(27.2, 28.8, 26.7, 27.3), 0.9],
    ['deck', block(21.9, 36.3, 34, 36.6), 0.9],
  ],
} satisfies PlacePlan
