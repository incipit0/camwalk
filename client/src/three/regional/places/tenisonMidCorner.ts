import type { Place } from '../placePainters'
import { hedge as clipped } from '../placeParts'
import { hedge } from './plans/tenisonMidCorner'

// The side garden of 11 St Barnabas Road at the bend. Its open edge needs a boundary, but no
// photograph of it was found: the hedge and its height are estimates in the manner of numbers 13 and 15.
export default {
  *paint(k) {
    clipped(k, hedge, 1.4, 0.6)
  },
} satisfies Place
