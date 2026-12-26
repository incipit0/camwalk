import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The May 2022 Chesterton & Ferry Lane appraisal identifies both low
// buildings beside the recreation ground entrance. See streets/w4008072.
// Paving limits and finishes are estimates from the mapped outlines.
export default {
  paint(k) {
    // One forecourt for the three doors of the WC w131300447, narrowing
    // to the north where the lane angles in towards the building.
    pave(
      k,
      [
        [1450.37, -1349.53],
        [1445.07, -1343.03],
        [1448.03, -1340.61],
        [1452.92, -1347.45],
      ],
      -0.026,
      'asphalt:#87837e'
    )
    // The narrow end of w131300444 faces the Church Street pavement.
    pave(
      k,
      [
        [1472.51, -1336.76],
        [1473.43, -1335.78],
        [1479.23, -1341.25],
        [1478.18, -1342.1],
      ],
      -0.026,
      'flags:#c8bdb0'
    )
  },
} satisfies Place
