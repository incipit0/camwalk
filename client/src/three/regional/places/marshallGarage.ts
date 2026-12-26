import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The thresholds of w1436227664 fall 0.22 and 0.34 m short of
// the Marshall Road pavement w4235902. Fit a narrow concrete strip
// between the house returns. Surface and extent estimated from the
// 16 December 2026 OSM outlines and the back edge of the raised footway.
export default {
  paint(k) {
    pave(
      k,
      [
        [1526.555, 1966.493],
        [1531.89, 1965.814],
        [1531.916, 1966.021],
        [1526.611, 1966.934],
      ],
      -0.023,
      'asphalt:#b2aca3'
    )
  },
} satisfies Place
