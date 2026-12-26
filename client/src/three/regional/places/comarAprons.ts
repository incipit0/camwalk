import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Three entrances on the north wall of w486177984. The flags on
// Comar Mews w486177983 stop just short of the eastern one. Paving
// widths and finishes estimated from the 16 December map.
// https://www.deananddean.org.uk/projects/comar-mews/
export default {
  *paint(k) {
    pave(
      k,
      [
        [1739.34, 1901.53],
        [1737.64, 1901.84],
        [1737.43, 1900.65],
        [1739.13, 1900.35],
      ],
      -0.027,
      'flags:#cfc8ba'
    )
    yield

    // The workshop w496949937 has a door and louvres beside the parallel
    // lane w23721098. Continue the concrete sill to the edge of that lane.
    pave(
      k,
      [
        [1728.37, 1930.12],
        [1729.31, 1935.35],
        [1727.84, 1935.62],
        [1726.89, 1930.38],
      ],
      -0.027,
      'asphalt:#bcb6aa'
    )
    yield
  },
} satisfies Place
