import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Gilbert Road. The 16 December 2026 map records concrete plates on
// the service lane w175077687. Estimate a similar apron from its west
// edge to the three garage doors and louvred store of w175207046.
export default {
  paint(k) {
    pave(
      k,
      [
        [-190.1, -1904.8],
        [-187.5, -1915.2],
        [-184.43, -1914.43],
        [-186.58, -1903.92],
      ],
      -0.028,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
