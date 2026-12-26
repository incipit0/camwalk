import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Behind Australia Court (w158283576). The two three-door rows w1421972116
// and w166944071 face into the same corner. Fit a concrete apron between
// them and the return around w166944067 in australiaCourtGarages.
// The 16 December 2026 map fixes the garage walls. The concrete finish
// and turning depth are estimates. No drive is mapped through to Marion
// Close (w4076080) or Oxford Road (w4076081).
export default {
  paint(k) {
    pave(
      k,
      [
        [-945.5, -1579.3],
        [-940.7, -1585.6],
        [-936.007, -1582.024],
        [-941.171, -1575.247],
        [-946.3, -1569.1],
        [-951.9, -1573.8],
        [-947.524, -1579.019],
      ],
      -0.021,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
