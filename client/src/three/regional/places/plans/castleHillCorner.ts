import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Low planting along the foot of Babbage House, clear of the entrance. */
export const beds: Vec2[][] = [
  // Huntingdon Road, in front of the first four bays.
  [
    [-447.2, -1105.6],
    [-435.5, -1097.1],
  ],
  // Victoria Road.
  [
    [-439.5, -1134.5],
    [-448.8, -1116],
  ],
]
/** Corners of the map outline at the crossing. The new corner stands across its notch. */
const outline: Vec2[] = [
  [-448.8, -1114.8],
  [-447.6, -1106.4],
  [-445.5, -1109.4],
  [-446.1, -1113.3],
]

export default {
  bounds: [-451, -1136, -434, -1095],
  walls: beds.map((line, i): [string, Vec2[], number, number] => ['bed-' + i, line, 0.45, 0.45]),
  solids: [['corner', outline as [Vec2, Vec2, Vec2, Vec2], 3]],
} satisfies PlacePlan
