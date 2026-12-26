import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The six gardens of w172152131 face across the turning head of
// Rathmore Close. On the 16 December 2026 OSM plan, w4196838 stops
// short of this terrace and the concrete lane w213140727 passes its
// western end. The shared flags between them are an estimate. Keep
// them below the six short garden paths and the lane.
export default {
  *paint(k) {
    pave(
      k,
      [
        // Start under the first door path and turn in to the second
        // where the two eastern houses step forward.
        [1583.709, 1803.724],
        [1581.835, 1804.037],
        [1582.042, 1805.272],
        [1581.056, 1805.437],
        [1580.849, 1804.202],
        [1580.218, 1804.308],
        [1578.357, 1806.915],
        // Pass the four aligned gardens and meet the east edge of
        // the concrete lane, 1.8 m from its mapped centre.
        [1555.567, 1810.421],
        [1555.069, 1809.02],
        // On the return, continue each 1.48 m footway from its end
        // and leave the grass between them.
        [1558.563, 1808.483],
        [1557.678, 1805.742],
        [1559.086, 1805.287],
        [1560.045, 1808.255],
        [1565.951, 1807.347],
        [1564.701, 1803.475],
        [1566.109, 1803.02],
        [1567.432, 1807.119],
        [1577.527, 1805.566],
        [1579.38, 1802.967],
        [1583.469, 1802.284],
      ],
      -0.031,
      'flags:#cfc8ba'
    )
    yield
    // The adjacent house w222505476 faces the end of the private lane
    // w1464095032. Estimate a narrow flagged turn from its door path to
    // the east side of the lane, clear of the projecting west wing.
    pave(
      k,
      [
        [1590.098, 1836.175],
        [1590.221, 1836.892],
        [1587.176, 1841.13],
        [1587.405, 1842.526],
        [1591.274, 1837.138],
        [1591.086, 1836.02],
      ],
      -0.031,
      'flags:#cfc8ba'
    )
  },
} satisfies Place
