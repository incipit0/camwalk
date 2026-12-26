import { terrain } from '../../kit'
import type { Place } from '../placePainters'
import plan from './plans/bancroftClose'

// A narrow ring of bark beneath each trunk in the mown grass. Leave the
// open strips free between front paths and road. Ring sizes are estimates.
export default {
  *paint(k) {
    for (const [x, z, , , genus] of plan.trees) {
      const r = genus === 'Betula' ? 0.49 : 0.62
      terrain(k, () => k.cyl(x, -0.064, z, r, r + 0.06, 0.072, 'gravel:#836c50', 12))
      yield
    }
  },
} satisfies Place
