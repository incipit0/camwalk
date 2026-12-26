import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Yard behind Cavendish Avenue. The garage door of w172294597 faces
// the end of private drive w952601684. The concrete apron and side
// path are estimates fitted to the 16 December map.
export default {
  *paint(k) {
    pave(
      k,
      [
        [1801.48, 2061.86],
        [1800.96, 2059.16],
        [1806.62, 2057.93],
        [1807.15, 2061.05],
      ],
      -0.027,
      'asphalt:#bcb6aa'
    )
    yield

    // The service door farther north joins the apron from the side.
    pave(
      k,
      [
        [1799.85, 2053.27],
        [1799.62, 2052.1],
        [1801.29, 2051.78],
        [1805.76, 2054.83],
        [1806.37, 2058.08],
        [1805.2, 2058.34],
        [1804.67, 2055.53],
        [1801.01, 2053.05],
      ],
      -0.02,
      'flags:#cfc8ba'
    )
    yield
  },
} satisfies Place
