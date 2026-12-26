import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Morley Memorial Primary School w172265143. The west range has a
// side door just beyond the bend in the school drive w504829543.
// The short path to the drive is estimated from the 16 December map.
// https://www.geograph.org.uk/photo/4928481
export default {
  *paint(k) {
    pave(
      k,
      [
        [1814.63, 1956.11],
        [1815.96, 1955.86],
        [1816.36, 1958.02],
        [1815.23, 1960.57],
        [1813.97, 1960.1],
        [1814.96, 1957.85],
      ],
      -0.027,
      'flags:#cfc8ba'
    )
    yield
  },
} satisfies Place
