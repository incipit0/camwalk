import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'

// 80 Akeman Street opens onto the shared pavement at the bend. The
// council confirms the garden and patio, and the 2024 newsletter shows
// the entrance apron. Paving, planter positions and patio depth estimated.
// https://cambridge.gov.uk/akeman-community-centre
// https://www.castleschool.info/attachments/download.asp?file=2622&type=pdf#page=3

export default {
  *paint(k) {
    // Carry the apron just under the edge of w1443062666 through
    // all three turns in the separately mapped public walk.
    // Door paths and the raised thresholds belong to the two blocks.
    pave(
      k,
      [
        [-94.8, -1693.1],
        [-93.32, -1700.38],
        [-68.34, -1695.45],
        [-65.14, -1695.75],
        [-60.43, -1694.79],
        [-56.31, -1692.97],
        [-59.4, -1685.7],
      ],
      -0.033,
      'herringbone:#ccb59a'
    )
    yield
    // Low planting below the wide windows of the centre.
    pave(
      k,
      [
        [-66.2, -1693.31],
        [-60.3, -1692.1],
        [-60.5, -1691.08],
        [-66.4, -1692.29],
      ],
      -0.022,
      'aggregate:#897964'
    )
    for (let i = 0; i < 9; i++)
      shrub(k, -65.96 + 0.655 * i, -1692.71 + 0.13 * i, i % 3 ? 0.46 : 0.37, i % 2 ? '#789149' : '#617a43')
    yield
    pave(
      k,
      [
        [-77.05, -1674.82],
        [-62.3, -1671.7],
        [-63.18, -1667.57],
        [-77.93, -1670.69],
      ],
      -0.032,
      'flags:#d1c6ae'
    )
    shrub(k, -78.36, -1670.94, 0.46, '#769052')
    shrub(k, -78.19, -1671.58, 0.38, '#547449')
    shrub(k, -78.1, -1672.21, 0.45, '#677e44')
  },
} satisfies Place
