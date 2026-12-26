import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Thornton Way. The last two garage doors of w171572721 open towards service
// lane w1434043722. Lap the tarmac under the existing yard in thorntonShops.
// Finish and extent estimated from the 16 December OSM outlines.
export default {
  paint(k) {
    pave(
      k,
      [
        [-1630.36, -2544.53],
        [-1624.3, -2539.13],
        [-1631.04, -2531.57],
        [-1637.85, -2535.4],
      ],
      -0.028,
      'asphalt:#827d76'
    )
  },
} satisfies Place
