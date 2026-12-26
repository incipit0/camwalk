import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Wellbrook Way. The two doors of w486142414 face the end of w4076052.
// Lay the side of the concrete drive just under the block path to w486142330.
// Finish and extent estimated from the 16 December OSM outlines.
export default {
  *paint(k) {
    pave(
      k,
      [
        [-1702.76, -2789.3],
        [-1706.98, -2792.24],
        [-1704.28, -2796.57],
        [-1701.78, -2799.99],
        [-1697.36, -2796.72],
      ],
      -0.027,
      'asphalt:#bcb6aa'
    )
    yield
    // Across the green, leave a short standing area at the two doors of
    // w486142396. The mapped drive ends behind a house to the south. No
    // evidence for continuing it across the gardens.
    pave(
      k,
      [
        [-1653.02, -2807.12],
        [-1657.02, -2802.12],
        [-1654.48, -2800.09],
        [-1650.49, -2805.09],
      ],
      -0.027,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
