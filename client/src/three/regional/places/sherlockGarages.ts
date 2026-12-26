import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Sherlock Close. The 16 December 2026 map places the garage banks
// around the private lane w126289957 and the bend of w9039411.
// Fit the concrete to the two approaches. The finish, apron depths
// and room for the last cars to turn are estimates.
const concrete = 'asphalt:#bcb6aa'

export default {
  *paint(k) {
    // w162141746. Follow the corner of the lane and carry the apron
    // past its turn to the two end doors beside the Marion pavement.
    pave(
      k,
      [
        [-920.805, -1665.445],
        [-937.987, -1680.356],
        [-933.435, -1685.601],
        [-935.516, -1679.847],
        [-923.3, -1669.589],
        [-921.218, -1672.033],
        [-918.288, -1669.49],
        [-918.215, -1668.46],
      ],
      -0.029,
      concrete
    )
    yield

    // w162141751. The first bays look onto the end of Sherlock Close.
    // The rest meet the narrower service lane. At the east corner the
    // concrete returns to the back of the Marion Close pavement.
    pave(
      k,
      [
        [-897.638, -1739.88],
        [-874.32, -1720.25],
        [-874.01, -1719.88],
        [-876.55, -1716.94],
        [-877.917, -1717.128],
        [-880.61, -1719.395],
        [-878.566, -1721.791],
        [-890.729, -1732.064],
        [-891.885, -1730.69],
        [-895.235, -1733.589],
        [-896.185, -1732.507],
        [-900.071, -1735.779],
        [-900.166, -1736.878],
      ],
      -0.029,
      concrete
    )
    yield

    // w162141764. The footway swings away from the garage face here.
    // Meet the edge of the oblique service lane beyond the bend.
    pave(
      k,
      [
        [-907.107, -1705.453],
        [-927.453, -1681.616],
        [-930.332, -1684.073],
        [-928.447, -1689.301],
        [-928.041, -1689.283],
        [-921.686, -1690.814],
        [-918.74, -1693.295],
        [-907.715, -1705.973],
      ],
      -0.029,
      concrete
    )
    yield

    // The straight part of the same footway beside w162141766.
    pave(
      k,
      [
        [-891.007, -1724.153],
        [-906.154, -1706.515],
        [-906.778, -1707.05],
        [-891.526, -1724.599],
      ],
      -0.029,
      concrete
    )
  },
} satisfies Place
