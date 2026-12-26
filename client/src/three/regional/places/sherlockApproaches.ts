import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Each drive is beyond the end of the mapped street. Join the outer
// edge of the garden paving to the end of the carriageway, below the
// pavement and clear of the gateposts. The corner cuts are estimates.
// See w485537691 and w1575582591 for the houses and source notes.
const blocks = 'herringbone:#b9a493'

export default {
  *paint(k) {
    // Hoadly Road, the first gate of w169631535 on the narrow arm w4076078.
    pave(
      k,
      [
        [-947.89, -2071.26],
        [-946.01, -2069.01],
        [-945.83, -2068.34],
        [-944.7, -2067.05],
        [-947.06, -2064.96],
        [-949.22, -2067.42],
        [-949.57, -2068.8],
        [-949.4, -2070.04],
      ],
      -0.033,
      blocks
    )
    yield
    // Wedgewood Avenue, alongside w1583630281. Its separate central
    // door path already reaches the pavement of w1523589389.
    pave(
      k,
      [
        [-1055.05, -1979.52],
        [-1056.83, -1977.53],
        [-1057.22, -1977.46],
        [-1058.83, -1975.67],
        [-1061.21, -1977.89],
        [-1059.69, -1979.62],
        [-1058.06, -1980.73],
        [-1056.46, -1980.79],
      ],
      -0.033,
      blocks
    )
  },
} satisfies Place
