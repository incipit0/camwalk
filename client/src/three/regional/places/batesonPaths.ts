import type { Place } from '../placePainters'
import { strip } from '../ruralParts'

// OSM, 16 December 2026, shows asphalt on w1448083684–86. Estimate
// the same finish around the loop. These paths show through the dropped
// kerbs at the side streets, so match the raised walks on either side.
export default {
  ribbon(k, _way, _i, s) {
    strip(k, s, -s.half, s.half, 'asphalt:#aaa6a0', -0.021)
  },
} satisfies Place
