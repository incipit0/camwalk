import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The west door of the recital room w1206098871 faces the fork of
// w1323445000 and w346038963 inside the college. Fit an estimated
// flagged approach to the private paths on the 16 December 2026 OSM
// map, leaving the wall of the main building clear.
export default {
  paint(k) {
    pave(
      k,
      [
        [1225.732, 1800.353],
        [1226.283, 1801.931],
        [1223.78, 1802.805],
        [1223.229, 1801.227],
      ],
      -0.031,
      'flags:#c4beb2'
    )
  },
} satisfies Place
