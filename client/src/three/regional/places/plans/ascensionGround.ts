import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Ascension Parish Burial Ground, northern plots of w33100510. The crossing
// of w403327892 and w403327893 is the origin. U points towards the lodge and
// V towards the former chapel, so each row follows the burial ground axes.
// Keep the loop and lodge drive intact. Stop at the edges of w9n12.
// The parish describes the species and mowing regimes, without individual
// surveyed tree positions. Crown sizes and the uninscribed plots are estimates.
// https://www.churchatcastle.org/wp-content/uploads/2021/10/Ascension-Burial-Ground-conservation-management-plan.pdf
// https://www.cambridge.gov.uk/media/5789/storeys-way-conservation-area-appraisal.pdf

export const angle = -Math.atan2(14.1, 22.2)
const c = Math.cos(angle),
  s = Math.sin(angle)
export const point = (u: number, v: number): Vec2 => [-1193.1 + c * u + s * v, -1500.9 - s * u + c * v]

type Kind = 'round' | 'gable' | 'cross' | 'flat' | 'chest' | 'obelisk'
export type Memorial = [u: number, v: number, shape: Kind, height: number]

// The line of stones breaks for the mown paths and for the shade trees.
// These are groups of period forms. None represents an identified grave.
export const memorials: Memorial[] = [
  // Between the vestry side and the north-west return of the footpath.
  [-11.1, 20.6, 'cross', 1.69],
  [-12.8, 17.94, 'round', 1.02],
  [-10.6, 17.86, 'gable', 1.15],
  [-14, 13.08, 'cross', 1.38],
  [-12.55, 12.97, 'flat', 0.84],
  [-10.54, 13.12, 'round', 1.24],
  [-17.15, 9.12, 'round', 1.18],
  [-15.5, 9.32, 'round', 0.94],
  [-12.7, 9.27, 'chest', 0.63],
  [-10.06, 9.19, 'obelisk', 1.86],
  [-7.62, 9.02, 'flat', 0.91],
  [-18.92, 5.9, 'gable', 1.06],
  [-17.48, 5.85, 'flat', 0.81],
  [-12.6, 5.82, 'cross', 1.44],
  [-10.37, 5.89, 'round', 1.08],
  [-8.54, 5.84, 'round', 1.12],
  [-6.8, 5.83, 'flat', 0.77],
  // The open ground on the tower side. Leave space beside the lodge path.
  [3.82, 14.82, 'round', 1.19],
  [5.5, 14.23, 'cross', 1.74],
  [7.44, 12.15, 'gable', 1.09],
  [9.03, 12.18, 'flat', 0.94],
  [8, 8.63, 'chest', 0.67],
  [10.15, 8.52, 'cross', 1.52],
  [12.7, 8.6, 'round', 1.03],
  [3.57, 5.72, 'round', 0.94],
  [5.1, 5.85, 'flat', 0.8],
  [6.68, 5.79, 'gable', 1.23],
  [9.02, 5.85, 'round', 1.03],
  [11.12, 5.74, 'obelisk', 1.91],
  [18.1, 4.63, 'round', 0.94],
  [-19.3, -1.86, 'gable', 1.16],
  [-16.6, -2.04, 'round', 1.24],
  [-14.8, -2.07, 'round', 0.83],
  [-11.2, -2.04, 'flat', 0.85],
  [-9.22, -1.98, 'chest', 0.57],
  [-6.4, -2.1, 'cross', 1.38],
  // Across the walk behind the chapel and along the lime walk.
  [-21.05, -6.1, 'round', 0.94],
  [-18.27, -6.07, 'flat', 0.91],
  [-16.58, -6.02, 'cross', 1.6],
  [-12.52, -6.09, 'round', 1.08],
  [-10.85, -6.02, 'gable', 1.2],
  [-7.38, -6.17, 'round', 0.99],
  [-18.35, -13.9, 'round', 0.87],
  [-16.01, -13.81, 'cross', 1.45],
  [-11.36, -13.92, 'round', 1.12],
  [-9.34, -13.88, 'gable', 1.03],
  [-7.37, -13.73, 'flat', 0.81],
  [-4.12, -13.85, 'round', 0.98],
  [-18.5, -20.7, 'gable', 1.2],
  [-16.38, -20.6, 'round', 0.9],
  [-11.14, -20.8, 'flat', 0.82],
  [-7.34, -20.6, 'cross', 1.68],
  [-4.42, -20.8, 'round', 1.02],
  [-15.94, -26.2, 'flat', 0.8],
  [-13.41, -26.3, 'round', 0.9],
  [-9.3, -26.31, 'chest', 0.6],
  [-7.12, -26.36, 'gable', 1.14],
  [-5.1, -26.33, 'flat', 0.78],
]

/** The kerbs of the box tombs need a longer footprint than the single stones. */
export function plinth(shape: Kind): Vec2 {
  if (shape === 'chest') return [1.07, 1.94]
  if (shape === 'obelisk') return [0.84, 0.84]
  if (shape === 'cross') return [0.75, 0.66]
  return [0.84, 0.39]
}

type Solid = NonNullable<PlacePlan['solids']>[number]
function guard([u, v, shape, h]: Memorial, i: number): Solid {
  const [w, d] = plinth(shape),
    a = w / 2,
    b = d / 2
  return ['stone-' + i, [point(u - a, v - b), point(u + a, v - b), point(u + a, v + b), point(u - a, v + b)], h]
}

type Tree = NonNullable<PlacePlan['trees']>[number]
const tree = (u: number, v: number, h: number, w: number, genus: string): Tree => [...point(u, v), h, w, genus]

export default {
  bounds: [-1215, -1586, -1160, -1484],
  trees: [
    tree(-12.83, 15.32, 12.1, 4.1, 'Taxus'),
    tree(4.22, 10.45, 11.6, 4.55, 'Taxus'),
    tree(-15.1, 2.25, 16.5, 11.9, 'Tilia'),
    tree(14.65, 3.86, 13.4, 8, 'Fagus'),
    tree(3.85, -9.71, 11.9, 4.28, 'Taxus'),
    tree(-22.1, -3.62, 13.18, 5.2, 'Taxus'),
    tree(-13, -17.24, 17.8, 12.6, 'Tilia'),
    tree(-25.08, -18.9, 14.4, 9.3, 'Fagus'),
    tree(-5.04, -31.92, 15.5, 10.6, 'Tilia'),
    tree(-21.93, -44.44, 15.7, 8.75, 'Pinus'),
    tree(-14.21, -57.34, 16.2, 11.6, 'Tilia'),
  ],
  walls: [
    ['lodge-privet', [point(2.91, -14.31), point(11, -14.53), point(18.05, -14.62)], 0.79, 1.5],
    ['lane-privet', [point(29.72, -12.75), point(30.78, -6.4), point(30.7, -2.2)], 0.82, 1.46],
    ['west-beech', [point(-29, -14.84), point(-29.08, -27.3), point(-28.91, -45.6)], 0.94, 1.86],
    ['north-beech', [point(-29, -50.2), point(-29.04, -66.7), point(-28.95, -80.3)], 0.97, 1.78],
  ],
  solids: memorials.map(guard),
} satisfies PlacePlan
