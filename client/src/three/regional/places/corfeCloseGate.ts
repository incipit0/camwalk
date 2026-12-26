import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The front door of w172138969 stands beyond the southern end of Corfe
// Close w4196850 on the 16 December 2026 OSM plan. Estimate the turn
// between its short brick path and the end of the east pavement.
export default {
  paint(k) {
    pave(
      k,
      [
        [1214.645, 1873.868],
        [1214.933, 1874.765],
        [1216.609, 1875.627],
        [1218.471, 1875.138],
        [1218.118, 1874.204],
        [1216.73, 1874.566],
        [1215.86, 1874.118],
        [1215.674, 1873.538],
      ],
      -0.044,
      'herringbone:#b9a493'
    )
  },
} satisfies Place
