import { boardFence } from '../placeParts'
import type { Place } from '../placePainters'
import { fences } from './plans/brooksideLeys'

// Boundary of The Leys School along Trumpington Road: a close boarded fence with
// tall trees behind it, on Geograph 7184160 and 7200261 (December 2021). Trees follow the
// Environment Agency 1 m survey of December 2019. The ends of the fence and the
// opening for the drive are estimates.
export default {
  *paint(k) {
    for (const line of fences)
      for (const [i, b] of line.slice(1).entries()) {
        const a = line[i],
          n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 22)
        for (let j = 0; j < n; j++) {
          const at = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
          boardFence(k, [at(j / n), at((j + 1) / n)], 1.8, '#8b7a63')
          yield
        }
      }
  },
} satisfies Place
