import { gault } from '../brooksideParts'
import type { Place } from '../placePainters'
import { gardenWall, hedge, pave } from '../placeParts'
import { border, hall, screen, south, wall } from './plans/brooksideBateman'

// Front boundaries in Bateman Street, from the garden buildings to St Mary's
// School and before Freemasons' Hall. No photograph of the south side was compared:
// the low wall, both hedges there and the paths to the doors are estimates in the
// manner of the street. The hedge of the hall is known, its line and height are not.
const flags = 'flags:#cfc6b5',
  leaves = '#56763f'

export default {
  *paint(k) {
    for (const line of wall)
      for (const [i, b] of line.slice(1).entries()) {
        gardenWall(k, [line[i], b], 0.6, gault)
        yield
      }
    for (const line of screen) {
      hedge(k, line, 1.6, 0.8, leaves)
      yield
    }
    hedge(k, border, 0.9, 0.6, leaves)
    yield
    hedge(k, hall, 1.3, 0.7, leaves)
    yield
    // Paths to the door of the villas and to the main door of the school
    pave(k, [south(477.3, 4.5), south(480.3, 4.5), [480.3, 1002.1], [477.3, 1002.5]], -0.022, flags)
    pave(k, [south(503.6, 4.5), south(507.7, 4.5), [507.7, 989.8], [503.6, 990.3]], -0.022, flags)
  },
} satisfies Place
