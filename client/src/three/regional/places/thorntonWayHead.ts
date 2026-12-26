import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Thornton Way. The second drive of w171572760 opens beyond the end of the pavement.
// Estimate a turn in block paving to meet the last few flags on OSM w4076064.
export default {
  paint(k) {
    pave(
      k,
      [
        [-1444.47, -2813.82],
        [-1443.63, -2814.75],
        [-1443.57, -2815.97],
        [-1441.47, -2818.09],
        [-1440.43, -2816.89],
        [-1440.21, -2814.89],
        [-1441.17, -2812.99],
        [-1442.24, -2811.8],
      ],
      -0.021,
      'herringbone:#b9a493'
    )
  },
} satisfies Place
