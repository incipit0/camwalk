import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'

// Short returns between the mapped ways and the private paths in the
// Priory, Saxon and Stevenson Court studies. Align with the ends of the
// walk paving as measured on 26 December 2026. Bends and widths estimated.
const blocks = 'herringbone:#b9a493'

export default {
  *paint(k: Kit) {
    // The door of w73502705 looks across the plot. Its flags turn north
    // along the house to the end of the service lane off Priory Road.
    terrain(k, () =>
      k.convexGround(
        [
          [1439.27, -717.5],
          [1438.15, -717.28],
          [1438.15, -712.09],
          [1439.15, -712.32],
        ],
        -0.018,
        'flags:#cfc8ba'
      )
    )
    yield
    // South of the bend in the Saxon drive, join w257259934 back to
    // w257259935 through the gap between the two rear bungalows.
    terrain(k, () =>
      k.convexGround(
        [
          [1526.68, -685.64],
          [1526.86, -684.79],
          [1533.51, -685.24],
          [1533.02, -686.14],
        ],
        -0.018,
        blocks
      )
    )
    yield
    // Link the last two doors of w48205334 before the turning head.
    terrain(k, () =>
      k.convexGround(
        [
          [1685.73, -788.28],
          [1686.48, -787.6],
          [1687.18, -788.37],
          [1686.42, -789.05],
        ],
        -0.018,
        blocks
      )
    )
  },
} satisfies Place
