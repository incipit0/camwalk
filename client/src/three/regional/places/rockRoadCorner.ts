import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Rock Road at Blinco Grove. The former shop w172167280 has a cut
// corner facing both w58073482 and w1443024336. Fit the flags to both
// pavements. Finish and extent estimated from the 16 December map.
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=2
export default {
  *paint(k) {
    pave(
      k,
      [
        [1683.11, 1998.49],
        [1684.71, 1999.79],
        [1684.3, 2000.29],
        [1682.11, 2000.71],
        [1681.86, 2000.54],
        [1681.79, 2000.11],
      ],
      -0.027,
      'flags:#cfc8ba'
    )
    yield
  },
} satisfies Place
