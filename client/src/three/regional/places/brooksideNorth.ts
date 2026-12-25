import { fringe, stream } from '../brooksideGrounds'
import type { Place } from '../placePainters'
import { brook, rail } from './plans/brooksideNorth'

// The north end of the green strip between Brookside and Trumpington Road.
// Railings with dense planting behind them follow photographs of Brookside on
// Wikimedia Commons. Tree heights: Environment Agency 1 m survey,
// December 2019. The course of the brook and all smaller plants are estimates.
export default {
  *paint(k) {
    yield* fringe(k, ...rail, true)
    yield* stream(k, brook)
  },
} satisfies Place
