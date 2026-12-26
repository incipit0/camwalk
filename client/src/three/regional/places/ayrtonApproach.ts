import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Eddington S1, 17 Aug 2022 drawing pack and the mapped Ayrton bend.
// https://democracy.cambridge.gov.uk/documents/s60042/Eddington%20S1S2%20drawing%20Pack%201.pdf
// The three eastern gates continue beyond the turn of w1360908054.
// Estimate a 1.5 m shared walk along w1302322112, w1302322114 and
// w1302322113. The splayed end runs under the raised pavement.
export default {
  paint(k) {
    pave(
      k,
      [
        [-1987.928, -2152.42],
        [-1986.751, -2151.491],
        [-1994.309, -2141.914],
        [-1996.427, -2142.006],
        [-1995.878, -2143.267],
        [-1995.189, -2143.22],
      ],
      -0.023,
      'herringbone:#b9a493'
    )
  },
} satisfies Place
