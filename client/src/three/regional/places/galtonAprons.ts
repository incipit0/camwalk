import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The coach houses on BDW4, December 2025 site plan. Infer a hard
// threshold below the separate runs of flags at each parking door.
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const aprons: Vec2[][] = [
  // Galton Road. The service lane w1446567446 runs slightly askew.
  // Carry the narrow forecourt of w1566454263 up to the paving stones.
  [
    [-1017.79, -2437.62],
    [-1006.82, -2445.4],
    [-1006.32, -2444.69],
    [-1017.3, -2436.93],
  ],
  // Crick Road. The drives already reach the pavement. Close just the
  // 35 cm at the walls, stopping short of the arch through w1566454268.
  [
    [-1020.15, -2463.37],
    [-1024.68, -2460.2],
    [-1024.94, -2460.57],
    [-1020.41, -2463.74],
  ],
  [
    [-1097.81, -2409.68],
    [-1106.58, -2402.6],
    [-1106.86, -2402.95],
    [-1098.09, -2410.03],
  ],
]

export default {
  *paint(k) {
    for (const apron of aprons) {
      pave(k, apron, -0.026, 'flags:#cfc8ba')
      yield
    }
  },
} satisfies Place
