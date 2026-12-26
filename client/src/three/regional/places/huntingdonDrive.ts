import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The gravel drive of w161651900 continues beyond its recessed privet
// boundary. Keep the three-metre opening on the axis of the front door.
// Estimated alignment to the bend of the mapped footway w1292714670.
export default {
  paint(k) {
    pave(
      k,
      [
        [-1027.07, -1605.6],
        [-1024.92, -1603.51],
        [-1032.6, -1595.58],
        [-1034.91, -1597.5],
      ],
      -0.022,
      'aggregate:#cdb892'
    )
  },
} satisfies Place
