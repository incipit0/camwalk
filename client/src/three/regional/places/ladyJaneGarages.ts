import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The 2011 plan shows the garage range north of Lady Jane Court.
// A narrow asphalt strip at w172294564 widens at the west end to
// reach the first three doors beyond the bend of w4235906. Estimate
// the apron from the 16 December map and the two fitted kerbs.
// https://democracy.cambridge.gov.uk/documents/s12096/4AppendixCTechnicalAppendixPart5Sites877908Additional2Maps.pdf#page=13
export default {
  *paint(k) {
    pave(
      k,
      [
        [1495.02, 2106.78],
        [1539.08, 2099.89],
        [1539.19, 2100.59],
        [1503.91, 2105.57],
        [1504.74, 2110.77],
        [1496.96, 2111.99],
        [1495.74, 2111.41],
      ],
      -0.027,
      'asphalt:#9b978f'
    )
    yield
  },
} satisfies Place
