import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Ground of the yard behind 126 to 136 Victoria Road, from the entrance to the workshop. */
export const yard: Vec2[] = [
  [67.4, -1262],
  [67.9, -1266.7],
  [70, -1266.5],
  [72.1, -1274.7],
  [76.6, -1285],
  [55.9, -1289.6],
  [57.6, -1297.4],
  [47.6, -1293.6],
  [44.2, -1276],
  [60.6, -1271.4],
  [61.3, -1273.6],
  [64.4, -1273.2],
  [62.7, -1266.7],
  [64.4, -1266.2],
  [63.6, -1262],
]
/** Its walls towards the gardens on both sides. */
export const west: Vec2[] = [
  [44.4, -1276.9],
  [47.6, -1293.6],
  [57.5, -1297.4],
]
export const east: Vec2[] = [
  [72.2, -1275],
  [76.6, -1284.8],
]

export default {
  bounds: [44, -1298, 77, -1261],
  walls: [
    ['west', west, 0.22, 1.9],
    ['east', east, 0.22, 1.9],
  ],
} satisfies PlacePlan
