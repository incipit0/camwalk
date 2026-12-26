import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The paired end doors of w161765570 look into the corner beyond the bend
// in Halifax Road. Estimated flag walk from the ends of their tiled paths,
// turning beside the last bay to meet the first path of Sydenham Terrace
// (w161765509). Keep the hedge on the adjoining plot clear.
export default {
  *paint(k) {
    pave(
      k,
      [
        [-689.2, -1573.7],
        [-685.69, -1570.49],
        [-686.54, -1569.55],
        [-689.12, -1571.9],
        [-691.96, -1568.79],
        [-692.93, -1569.61],
      ],
      -0.022,
      'flags:#c1b8a7'
    )
    yield

    // On the return, the three garage thresholds of w162797447 have a
    // short concrete lip to the new back edge of the footway.
    pave(
      k,
      [
        [-731.8, -1592.1],
        [-738.3, -1597.5],
        [-738.12, -1597.71],
        [-731.65, -1592.28],
      ],
      -0.022,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
