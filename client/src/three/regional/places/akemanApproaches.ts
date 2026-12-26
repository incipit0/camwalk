import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Short continuations of the OSM approaches at 60b48e4c. The door
// positions, widths and finish are estimates. Keep the flags below
// the mapped ways and the individual paths from the thresholds.
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // Linden Close. The two open fronts meet at a right angle. A
    // single walk leads from the corner to the end of w4076024.
    pave(
      k,
      [
        [-267.71, -1523],
        [-266.71, -1522.81],
        [-266.91, -1521.71],
        [-266.04, -1521.54],
        [-266.23, -1520.54],
        [-267.1, -1520.7],
        [-271.76, -1517.22],
        [-273.21, -1517.54],
        [-268.02, -1521.37],
      ],
      -0.03,
      flags
    )
    yield
    // Harvey Goodwin Court. A 1.3 m walk past the five west-facing
    // doors turns into the eastern end of w4076029.
    pave(
      k,
      [
        [-146.63, -1617.64],
        [-145.34, -1617.75],
        [-143.12, -1591.75],
        [-143.8, -1590.97],
        [-148.04, -1591.82],
        [-147.79, -1593.1],
        [-144.53, -1592.46],
      ],
      -0.03,
      flags
    )
    yield
  },
} satisfies Place
