import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Rathmore Road back lanes. Fit the concrete and asphalt aprons to the
// 16 December 2026 OSM walls and service ways. Surfaces and extents are
// estimates. The strips tuck just under the edge of each existing lane.
export default {
  *paint(k) {
    // Follow the elbow in w213140718 from the three doors of w213140740
    // to the single garage on the return of w213140725.
    pave(
      k,
      [
        [1391.9, 1791.1],
        [1400.8, 1787.7],
        [1402.8, 1791.9],
        [1403.84, 1794.344],
        [1400.755, 1796.007],
        [1400.424, 1790.644],
        [1392.883, 1793.674],
      ],
      -0.031,
      'asphalt:#bdb7ad'
    )
    yield
    // At w1319843858 the edge of the concrete lane w213140727 reaches
    // the workshop wall just beyond the garage pair.
    pave(
      k,
      [
        [1465.5, 1866.1],
        [1473.648, 1864.168],
        [1465.829, 1867.487],
      ],
      -0.031,
      'asphalt:#c9c4b9'
    )
    yield
    // Both doors of w1319843862 face the same lane.
    pave(
      k,
      [
        [1515.1, 1845.4],
        [1520.3, 1843.4],
        [1520.626, 1844.248],
        [1515.494, 1846.425],
      ],
      -0.031,
      'asphalt:#c9c4b9'
    )
    yield
    // The last three doors of w1319843859 already meet the lane. Stop
    // the taper where it meets the wall.
    pave(
      k,
      [
        [1521.6, 1842.6],
        [1533.442, 1838.818],
        [1521.947, 1843.688],
      ],
      -0.031,
      'asphalt:#c9c4b9'
    )
    yield
    // Only the west jamb at w1319843861 stands back from the same lane.
    pave(
      k,
      [
        [1551, 1831],
        [1553.45, 1830.37],
        [1551.1, 1831.4],
      ],
      -0.031,
      'asphalt:#c9c4b9'
    )
    yield
    // The single garage w1464095033 opens towards the end of private
    // lane w1464095032. Keep the drive clear of the house beside it.
    pave(
      k,
      [
        [1575.53, 1844.668],
        [1575.17, 1841.932],
        [1582.119, 1841.011],
        [1583.659, 1841.604],
        [1584.137, 1844.515],
      ],
      -0.031,
      'asphalt:#b9b2a4'
    )
    yield
    // Short standing area at the north doors of w1464095034, separate
    // from the east drive. No lane is mapped between the garden plots.
    pave(
      k,
      [
        [1567.51, 1830.23],
        [1573.8, 1829.23],
        [1573.28, 1825.99],
        [1567, 1826.99],
      ],
      -0.031,
      'asphalt:#b9b2a4'
    )
  },
} satisfies Place
