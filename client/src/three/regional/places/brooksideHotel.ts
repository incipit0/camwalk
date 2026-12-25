import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { railings } from '../trumpingtonFronts'
import { at, doors, edge, rails } from './plans/brooksideHotel'

// Forecourt of the Royal Cambridge Hotel. Gravel and iron railings continue those
// before Nos 1 to 5 Scroope Terrace and are an estimate here.
export default {
  *paint(k) {
    for (let u = 0; u < 60; u += 5)
      pave(
        k,
        [at(u, -0.1), at(u, edge + 0.2), at(u + 5, edge + 0.2), at(u + 5, -0.1)],
        -0.026,
        'aggregate:#cdbb98'
      )
    yield
    for (const [i, u] of doors.entries()) {
      const half = i === 2 ? 1.6 : 0.9
      pave(k, [at(u - half, 0.5), at(u - half, edge + 0.7), at(u + half, edge + 0.7), at(u + half, 0.5)], -0.012, 'flags:#cfc6b5') // prettier-ignore
    }
    yield
    for (const [a, b] of rails) {
      railings(k, [at(a, edge), at(b, edge)], { high: 1.05, gap: 0.2 })
      yield
    }
  },
} satisfies Place
