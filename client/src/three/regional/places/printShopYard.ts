import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Museum of Technology north yard. The mapped pedestrian path w1445893529
// meets only the middle of the shutter at w115607835 opposite the Print
// Shop. Estimate a concrete sill to its full width. See streets/w1445893536
// for the November 2021 site map. No vehicle access assumed.
export default {
  *paint(k) {
    pave(
      k,
      [
        [1781.29, -977.16],
        [1783.64, -976.06],
        [1783.36, -975.44],
        [1780.62, -975.73],
      ],
      -0.026,
      'asphalt:#b6afa2'
    )
    yield
    // A separate landing at the doors of the small gabled workshop
    // w115607111. The December map gives no continuation to the east yard.
    pave(
      k,
      [
        [1795.42, -946.55],
        [1797.73, -952.93],
        [1795.9, -953.6],
        [1793.59, -947.21],
      ],
      -0.026,
      'asphalt:#b6afa2'
    )
  },
} satisfies Place
