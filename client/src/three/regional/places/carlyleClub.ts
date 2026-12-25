import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The map leaves 2.5 m to 5 m of open ground between the footway and the club.
// No photograph shows it. Flags up to the walls are an estimate.
export default {
  *paint(k) {
    pave(
      k,
      [
        [77.55, -1181.7],
        [82.35, -1199.5],
        [79.6, -1200.2],
        [76.9, -1188.9],
        [73.9, -1189.6],
        [72.4, -1183.1],
      ],
      0.004,
      'stone:#aaa498'
    )
  },
} satisfies Place
