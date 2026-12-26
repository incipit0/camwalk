import type { PlacePlan } from '../../places'
import { patch, plot } from './beagleAllotment'

// The strip between w1186053650 and the corner of Sedgwick Crescent.
// Use the same grid as the allotment a street away.
export const seat = plot(-80.95, -64.64)
export const edge = [plot(-77.76, -72.85), plot(-77.76, -66.84), plot(-76.66, -63.76)]
export default {
  bounds: [-1247, -1963, -1230, -1948],
  trees: [
    [...plot(-81.61, -72.13), 4.45, 3.55],
    [...plot(-79.08, -66.44), 3.65, 2.72],
    [...plot(-82.25, -61.67), 3.68, 2.8],
  ],
  solids: [['seat', patch(-81.73, -80.17, -64.94, -64.34), 0.9]],
  walls: [['east', edge, 0.55, 1.06]],
} satisfies PlacePlan
