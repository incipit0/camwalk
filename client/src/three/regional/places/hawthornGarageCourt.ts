import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Hawthorn Way, OSM 16 Dec 2026. The asphalt lane w28403916 runs at
// a slight angle to both garage ranges. Estimate the two concrete strips
// from their door faces up to its edges, turning in at the walk w28403918.
const concrete = 'asphalt:#c5bfb3'

export default {
  *paint(k) {
    // The nine bays of w179616803 stand further back from the lane.
    pave(
      k,
      [
        [1011.7, -1545.6],
        [1030.94, -1560.1],
        [1033.26, -1557.16],
        [1014.75, -1541.55],
      ],
      -0.028,
      concrete
    )
    yield
    // Opposite, the apron of w179616804 narrows to half a metre.
    pave(
      k,
      [
        [1036.79, -1553.17],
        [1016.6, -1537.9],
        [1016.29, -1538.32],
        [1035.5, -1554.55],
      ],
      -0.028,
      concrete
    )
  },
} satisfies Place
