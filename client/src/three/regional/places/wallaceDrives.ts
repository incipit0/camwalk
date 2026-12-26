import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Wallace Way south of Jenyns Drive. The 2022 BDW2 site plan shows the
// drives between the houses (see w4076073). Fit their widths and the bends
// to the mapped garages, side walls and back edge of the footway. The
// paving finish, slight offset of the second drive and carports are estimates.
const drives: Vec2[][] = [
  // w1186053690, a double garage beside the projecting gable.
  [
    [-1246.06, -1878.05],
    [-1250.72, -1881.88],
    [-1241.52, -1893.1],
    [-1236.9, -1889.21],
  ],
  // w1564410224 sits out of line with the gap beside w1255757211.
  [
    [-1228.19, -1864.58],
    [-1230.25, -1866.31],
    [-1228.38, -1867.23],
    [-1223.3, -1873.02],
    [-1220.9, -1875.8],
    [-1219.13, -1874.32],
    [-1226.75, -1865.32],
  ],
  // Through the carport at w1564410216 to w1564410225.
  [
    [-1220.66, -1857.97],
    [-1222.71, -1859.76],
    [-1214.03, -1869.68],
    [-1212.04, -1867.83],
  ],
  // Both halves of w1564410227.
  [
    [-1211.56, -1849.16],
    [-1216.21, -1853.06],
    [-1207.35, -1863.62],
    [-1202.84, -1859.56],
  ],
  // Through the carport at w1564410220 to w1564410226.
  [
    [-1204, -1842.89],
    [-1206.08, -1844.64],
    [-1197.57, -1854.78],
    [-1195.53, -1852.97],
  ],
]

export default {
  *paint(k) {
    for (const drive of drives) {
      pave(k, drive, -0.021, 'herringbone:#b9a493')
      yield
    }
  },
} satisfies Place
