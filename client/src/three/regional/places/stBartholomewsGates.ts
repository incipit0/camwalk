import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// St Bartholomew’s Court. The May 2005 planning report places these rows
// around the garden (see w3875399). Estimate the last few metres from the
// gate positions and the two asphalt walks in OpenStreetMap at 60b48e4c.
// Keep the block paving just below the footways and the garden strips.
const blocks = 'herringbone:#b9a493'
export default {
  *paint(k) {
    // A shared landing for the first two doors of w136002371 where
    // w120447042 bends away from the beds.
    pave(
      k,
      [
        [1825.9, -1070.61],
        [1828.19, -1070.93],
        [1829.1, -1070.51],
        [1828.54, -1069.41],
        [1825.7, -1069.74],
        [1825.45, -1069.72],
      ],
      -0.027,
      blocks
    )
    yield
    // w136002383 stands just beyond the turn in w120447067. Return
    // the metre-wide end path to the short arm of that walk.
    pave(
      k,
      [
        [1858.393, -1036.355],
        [1857.875, -1036.603],
        [1855.873, -1034.359],
        [1855.127, -1035.024],
        [1857.63, -1037.831],
        [1858.826, -1037.257],
      ],
      -0.027,
      blocks
    )
  },
} satisfies Place
