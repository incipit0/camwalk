import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Boarded fences between the houses of the lane, round the gardens and beside the garages. */
export const fences: Vec2[][] = [
  // Gaps on the east side of North Street, from the south.
  [
    [-489.4, -1371.3],
    [-489.2, -1377.5],
  ],
  [
    [-488.9, -1381],
    [-488.9, -1382.4],
  ],
  [
    [-487.9, -1402.2],
    [-488.2, -1409.6],
  ],
  [
    [-488.6, -1416.2],
    [-488.8, -1420.4],
  ],
  [
    [-489.5, -1433.4],
    [-489.1, -1441],
    [-488.2, -1456.2],
  ],
  // South of the garages, and the gardens behind Westland Terrace.
  [
    [-502.4, -1370.3],
    [-512.5, -1369.9],
    [-519.8, -1376.5],
  ],
  [
    [-514.1, -1386.2],
    [-519, -1380.2],
    [-547.6, -1403.2],
    [-543.9, -1410.3],
  ],
  ...[1, 2, 3, 4, 5].map((i): Vec2[] => {
    const [x, z] = [-514 - (29.9 / 6) * i, -1386.4 - (24.1 / 6) * i]
    return [
      [x - 0.1, z + 0.1],
      [x - 4.9, z + 6.1],
    ]
  }),
  // Yard of the detached house by the path.
  [
    [-519.7, -1412.3],
    [-513.4, -1407.6],
    [-505, -1415],
    [-510.1, -1420.7],
  ],
  // East of the pair by the lane, and behind the staggered terrace.
  [
    [-500.1, -1439.9],
    [-497.2, -1438.7],
    [-498.4, -1422.6],
    [-505.8, -1422.6],
    [-507.5, -1426.1],
  ],
  [
    [-541.5, -1488.9],
    [-538.8, -1493.6],
    [-496.4, -1470],
    [-495.7, -1464.6],
  ],
]

// Lane, garages and gardens round Westland Terrace. Crowns from the height survey of 11 December 2019.
export default {
  bounds: [-550, -1496, -485, -1367],
  trees: [
    [-501.5, -1419.4, 8.6, 3.6],
    [-503, -1383.4, 6, 4.4],
    [-503.8, -1392.2, 6, 3.4],
    [-543.4, -1447.6, 8.8, 4.4],
    [-503.4, -1482, 9, 4.2],
    [-495.4, -1481, 10.5, 3.6],
    [-504.5, -1446.2, 5, 3.4],
  ],
  walls: fences.map((line, i): [string, Vec2[], number, number] => ['fence-' + i, line, 0.12, 1.8]),
} satisfies PlacePlan
