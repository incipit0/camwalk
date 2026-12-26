import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// West side of Histon Road. OSM 16 December 2026 gives the garage walls
// and service drive. The private branches and surfaces are estimated.
export default {
  *paint(k) {
    // w136276433 faces the junction on w122106986. Keep the strip inside
    // the gap between the two bungalow beds.
    pave(
      k,
      [
        [-395.94, -1959.96],
        [-395.33, -1963.14],
        [-390.25, -1962.16],
        [-390.77, -1958.97],
      ],
      -0.029,
      'asphalt:#b9b5aa'
    )
    yield

    // w136276432 stands between w136276430 and w136276435. Branch off
    // their existing drives on either side of the dividing hedge and
    // meet behind its end, just in front of the two garage doors.
    pave(
      k,
      [
        [-402.24, -1912.15],
        [-401.04, -1919.01],
        [-396.91, -1918.28],
        [-395.75, -1918.65],
        [-391.75, -1922.97],
        [-388.23, -1922.32],
        [-393.42, -1916.76],
        [-394.97, -1915.81],
        [-396.9, -1916.15],
        [-397.04, -1915.36],
        [-396.34, -1915.18],
        [-394.79, -1912.9],
        [-391.54, -1905.01],
        [-395.07, -1905.72],
        [-397.16, -1910.73],
        [-398.04, -1911.42],
      ],
      -0.029,
      'asphalt:#aaa79e'
    )
  },
} satisfies Place
