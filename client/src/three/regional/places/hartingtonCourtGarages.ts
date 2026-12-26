import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Hartington Court. The 16 December 2026 OSM map puts the row of
// garages w213140733 about five metres from the hardstanding on the
// straight part of w213140746. Estimate an asphalt apron along the
// full frontage, narrowing as the drive turns past the east door.
export default {
  paint(k) {
    pave(
      k,
      [
        [1439.551, 1895.606],
        [1423, 1901.8],
        [1421.212, 1897.023],
        [1435.048, 1891.371],
        // Follow both arms of the mitre just under the service lane.
        [1438.773, 1893.603],
      ],
      -0.031,
      'asphalt:#b5b0a8'
    )
  },
} satisfies Place
