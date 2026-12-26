import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Halifax Road near Huntingdon Road. Estimated concrete apron from the four
// garage doors of w161764279 to the back of the tapered footway. Clear
// the returning privet of w161764271 at the east end.
export default {
  paint(k) {
    pave(
      k,
      [
        [-783.08, -1456.8],
        [-790.6, -1448.2],
        [-791.15, -1448.68],
        [-783.47, -1457.5],
        [-783.25, -1456.94],
      ],
      -0.022,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
