import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The two doors of w172265167 face west beyond the mapped end of
// Magnolia Close w4235903. The 16 December map gives no drive to
// this rear plot. Estimate a concrete standing area only at the doors.
export default {
  *paint(k) {
    pave(
      k,
      [
        [2012.41, 1972.04],
        [2011.21, 1977.54],
        [2006.73, 1976.57],
        [2007.92, 1971.07],
      ],
      -0.027,
      'asphalt:#bcb6aa'
    )
    yield
  },
} satisfies Place
