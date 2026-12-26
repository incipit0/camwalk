import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The concrete garage court at the top of Acrefield Drive, OSM 16 Dec
// 2026. Five garage fronts stand beyond the runs of the mapped lanes.
// Follow the outlines to the nearest apron at each corner. Depth and
// colour estimated. All three joins pass below the service road.
const concrete = 'asphalt:#d2ccc1'

export default {
  *paint(k) {
    // w1069677059 to w1069677057, between Woodvale Lodge and the
    // straight north aisle. The narrow end meets the road head.
    pave(
      k,
      [
        [1226.2, -920.29],
        [1228.7, -919.99],
        [1231.3, -919.79],
        [1233.94, -919.48],
        [1234.37, -918.46],
        [1234.18, -916.48],
        [1231.3, -915.32],
        [1225.72, -915.89],
      ],
      -0.033,
      concrete
    )
    yield
    // The two end doors of the east range face back into the court.
    // North corner, w1069677046, beside the last door of the north aisle.
    pave(
      k,
      [
        [1256.9, -916.15],
        [1259.42, -915.9],
        [1259.55, -917.26],
        [1260.69, -917.39],
        [1260.48, -914.84],
        [1256.86, -915.19],
      ],
      -0.033,
      concrete
    )
    yield
    // South corner, w1069677045. Return along the flank of w1069677074.
    pave(
      k,
      [
        [1254.24, -895.55],
        [1257.49, -895.26],
        [1258.48, -895.11],
        [1258.58, -894.91],
        [1258.28, -892.4],
        [1254.06, -892.87],
      ],
      -0.033,
      concrete
    )
  },
} satisfies Place
