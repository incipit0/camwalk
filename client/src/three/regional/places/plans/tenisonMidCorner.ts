import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Behind the pavement, from the fence of 11 St Barnabas Road round the bend to the garden of 13. */
export const hedge: Vec2[] = [
  [1309.2, 750.49],
  [1313.14, 750.05],
  [1315.92, 745.29],
  [1322.3, 728.9],
]

export default {
  bounds: [1308, 728, 1323, 752],
  walls: [['hedge', hedge, 0.6, 1.4]],
} satisfies PlacePlan
