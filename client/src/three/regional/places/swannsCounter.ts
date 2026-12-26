import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Swann’s Road equipment yard and opposite workshop. Follow the short return at the
// corner of w145247502 to w120447120. The flagged approaches are estimated from
// OpenStreetMap, 16 December 2026.
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    pave(
      k,
      [
        [2279.442, -1177.607],
        [2282.012, -1174.247],
        [2280.574, -1173.147],
        [2278.005, -1176.508],
      ],
      -0.027,
      flags
    )
    yield
    // The side entrance of w144965323 opens onto the pavement of w51285822.
    pave(
      k,
      [
        [2260.692, -1148.879],
        [2259.841, -1149.965],
        [2262.825, -1152.302],
        [2263.621, -1151.172],
      ],
      -0.029,
      flags
    )
  },
} satisfies Place
