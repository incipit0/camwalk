import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Thornton Close. A concrete sill across both doors of w171772109 joins the gravel
// drive of w171772104 on the bend of w4076059.
// Finish and extent estimated from the 16 December OSM outlines.
export default {
  paint(k) {
    pave(
      k,
      [
        [-1390.43, -2653.97],
        [-1387.21, -2649.68],
        [-1387.8, -2649.24],
        [-1391.1, -2653.46],
      ],
      -0.022,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
