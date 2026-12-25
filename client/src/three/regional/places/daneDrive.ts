import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { boardFence, hedge, pave, shrub } from '../placeParts'
import plan from './plans/daneDrive'

// Drives, hedges and shrubs. The aerial view of 2025 named in streets/w3997834.ts shows
// block paving in front of the garages and shrubs along the fronts. Their exact places are
// estimates.

/** Paving beside the lanes which come with the houses, just below them. */
const drives: Vec2[][] = [
  // Garages beside the gables of 3, 5, 11 and 13 Dane Drive
  [
    [-1472.4, 218],
    [-1466.5, 218.8],
    [-1467.2, 226],
    [-1473.1, 225.1],
  ],
  [
    [-1464.9, 218.2],
    [-1457.4, 218.6],
    [-1458.1, 227],
    [-1465.6, 226.3],
  ],
  [
    [-1406, 227.7],
    [-1399.2, 228.2],
    [-1399.8, 234.9],
    [-1406.4, 233.9],
  ],
  [
    [-1397.4, 226.2],
    [-1390, 226.9],
    [-1390.7, 236],
    [-1398.2, 235.1],
  ],
  // From the end of Dane Drive to its garage
  [
    [-1384.3, 238.3],
    [-1376.5, 234.2],
    [-1371.9, 234],
    [-1372.4, 239.1],
    [-1377, 239.3],
    [-1380, 240.5],
    [-1384.5, 239.8],
  ],
  // The same at the ends of Wootton Way and Penarth Place
  [
    [-1437.8, 304],
    [-1432.3, 299.6],
    [-1428.6, 299.8],
    [-1429.4, 305.9],
    [-1431.8, 307],
    [-1437.6, 305.6],
  ],
  [
    [-1471.4, 370.8],
    [-1464.3, 369.6],
    [-1464.8, 373.7],
    [-1471.9, 373.1],
  ],
]
/** Grass left between the lanes to two garage doors side by side: its ends at the footway and the doors. */
const between: [Vec2, Vec2][] = [
  [
    [-1436.85, 230.15],
    [-1436.45, 224.7],
  ],
  [
    [-1429.15, 231.15],
    [-1428.85, 226.3],
  ],
  [
    [-1406.65, 242.5],
    [-1407.65, 252.15],
  ],
  [
    [-1423.75, 240.25],
    [-1424.35, 246.6],
  ],
  [
    [-1431.85, 239.2],
    [-1432.35, 245.6],
  ],
  [
    [-1456.35, 236],
    [-1456.75, 243.4],
  ],
  [
    [-1464.75, 234.9],
    [-1465.35, 243.5],
  ],
  [
    [-1475.45, 296.65],
    [-1474.85, 292.4],
  ],
  [
    [-1467.75, 297.9],
    [-1467.05, 293.4],
  ],
  [
    [-1442.45, 302.1],
    [-1441.65, 297.5],
  ],
  [
    [-1444.45, 310.4],
    [-1446.45, 324.1],
  ],
  [
    [-1460.55, 307.55],
    [-1462.35, 318.55],
  ],
  [
    [-1477.55, 304.75],
    [-1478.75, 312.45],
  ],
  [
    [-1482.85, 368],
    [-1482.2, 363.8],
  ],
]
/** Map X/Z and height. */
const shrubs: [x: number, z: number, size: number][] = [
  [-1479, 223.2, 1.1],
  [-1474.8, 223.7, 0.9],
  [-1454.9, 225.1, 1],
  [-1450.4, 225.5, 1.2],
  [-1445.4, 222.8, 1.1],
  [-1419, 226, 1.2],
  [-1416.9, 226.2, 0.9],
  [-1412.6, 229.8, 1.6],
  [-1410, 230.1, 1.3],
  [-1407.9, 230, 1],
  [-1387, 232.6, 1],
  [-1383.2, 233, 1.2],
  [-1370, 230, 1],
  [-1473.6, 241.7, 1.1],
  [-1470.8, 241.9, 0.9],
  [-1446.9, 246.5, 1.2],
  [-1440, 246.6, 1.1],
  [-1442.6, 246.7, 1.3],
  [-1414, 249.7, 1],
  [-1417, 249.3, 1.1],
  [-1394.2, 255.4, 1.2],
  [-1399.4, 254.8, 1],
  [-1484.6, 289.4, 1.1],
  [-1458, 293, 1],
  [-1455.6, 293.3, 1.2],
  [-1450.6, 294.9, 1],
  [-1429.9, 298, 1],
  [-1468.7, 316, 1],
  [-1471.4, 315.5, 1.2],
  [-1453, 321.9, 1.1],
  [-1436.5, 326.5, 1.1],
  [-1439.5, 326.1, 0.9],
  [-1471.5, 364.8, 1],
  [-1474.6, 364.3, 0.9],
  [-1461, 365.6, 1],
  [-1457.5, 366, 1.2],
]
const place: Place = {
  *paint(k) {
    for (const outline of drives) pave(k, outline, -0.026, 'herringbone:#b9a493')
    yield
    for (const [[x, z], [X, Z]] of between) {
      const d = Math.hypot(X - x, Z - z)
      const [u, v] = [(-0.3 * (Z - z)) / d, (0.3 * (X - x)) / d]
      pave(
        k,
        [
          [x - u, z - v],
          [x + u, z + v],
          [X + u, Z + v],
          [X - u, Z - v],
        ],
        -0.026,
        'herringbone:#b9a493'
      )
    }
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('fence')) boardFence(k, line, height)
      else hedge(k, line, height, depth)
      yield
    }
    for (const [i, [x, z, size]] of shrubs.entries()) {
      shrub(k, x, z, size, i % 3 ? '#5d7f45' : '#6f8248')
      if (i % 4 === 3) yield
    }
  },
}
export default place
