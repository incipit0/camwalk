import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Wellbrook Way. Block paving and turns estimated from the OSM street ends and the garden openings.
export default {
  *paint(k) {
    // The door of w486142344 stands in line with the end of w4076052.
    pave(
      k,
      [
        [-1694.29, -2795.16],
        [-1695.09, -2794.01],
        [-1696.97, -2795.32],
        [-1696.46, -2796.06],
        [-1695.48, -2795.36],
        [-1695.17, -2795.77],
      ],
      -0.021,
      'herringbone:#b9a493'
    )
    // Across the short front of w925188075 to the last granite channel of w679235532.
    pave(
      k,
      [
        [-1700.33, -2676.56],
        [-1701.25, -2677.19],
        [-1700.77, -2677.89],
        [-1703.32, -2679.66],
        [-1702.57, -2680.5],
        [-1699.21, -2678.18],
      ],
      -0.021,
      'flags:#cfc8ba'
    )
    yield
    // Return the path from w486142330 to the end of the footway on w4076052.
    pave(
      k,
      [
        [-1705.95, -2797.01],
        [-1705.34, -2797.78],
        [-1704.85, -2797.45],
        [-1702.55, -2800.56],
        [-1701.72, -2799.94],
        [-1704.24, -2796.53],
        [-1705.14, -2796.39],
      ],
      -0.021,
      'herringbone:#b9a493'
    )
    yield
    // Bring w486142334 out to the service lane w739123983 beside the flank of w486142332.
    pave(
      k,
      [
        [-1655.12, -2794.17],
        [-1654.34, -2793.58],
        [-1654.81, -2792.89],
        [-1648.19, -2787.74],
        [-1648.87, -2786.87],
        [-1655.82, -2792.28],
        [-1655.9, -2793.17],
      ],
      -0.021,
      'herringbone:#b9a493'
    )
  },
} satisfies Place
