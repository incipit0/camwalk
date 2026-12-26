import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Short private approaches inferred between the garden gates, OSM walls and
// ends of mapped ways in the 60b48e4c extract. The lines and finishes are
// estimates. Let both the garden paving and the streets cover the joints.
const level = -0.031
const flags = 'flags:#cfc8ba',
  block = 'herringbone:#b9a493',
  concrete = 'asphalt:#e6dfd0'

export default {
  *paint(k) {
    // The service lane w334473983 ends just south of the door of w334473980.
    pave(
      k,
      [
        [-455.78, -1652.12],
        [-455.78, -1653.18],
        [-454.44, -1653.18],
        [-452.64, -1651.02],
        [-453.1, -1649.96],
        [-454.95, -1652.12],
      ],
      level,
      flags
    )
    yield
    // Windsor Road. Close the sliver along the fully paved frontage of
    // w136275687, between the corner forecourt and w969940790.
    pave(
      k,
      [
        [-425.6, -1786.69],
        [-425.62, -1787.18],
        [-430.04, -1787.28],
        [-430.08, -1786.91],
      ],
      level,
      'pavement:#cbc5b9'
    )

    // At the diagonal pair, only the northern corner of the w136305137
    // gate falls short of the Akeman Street pavement.
    pave(
      k,
      [
        [-376.53, -1768.81],
        [-377.53, -1768.39],
        [-376.26, -1768.15],
      ],
      level,
      concrete
    )
    yield

    // Nursery Walk. The head of w4076084 faces the garage w1412327590.
    // Keep a 2.8 m apron in front of the door, branching to w161828243
    // on the north side just before the garage jamb.
    pave(
      k,
      [
        [-537.065, -1746.251],
        [-534.703, -1747.068],
        [-528.426, -1744.425],
        [-526.901, -1748.047],
        [-525.806, -1748.734],
        [-525.274, -1747.887],
        [-526.104, -1747.364],
        [-527.505, -1744.037],
        [-527.09, -1743.863],
        [-528.224, -1741.259],
        [-535.75, -1744.427],
        [-538.083, -1743.782],
      ],
      level,
      block
    )

    // The drive of w161828235 meets the bend in w215391363 obliquely.
    pave(
      k,
      [
        [-535.413, -1727.55],
        [-540.431, -1729.624],
        [-540.502, -1729.393],
        [-539.079, -1725.821],
        [-536.558, -1724.777],
      ],
      level,
      block
    )

    // The gate of w161828242 opens into the space between three houses.
    // Approach from the shared drive, narrowing beside the corner of
    // w161828235 to stay between its brickwork and front bed.
    pave(
      k,
      [
        [-521.642, -1731.901],
        [-520.65, -1731.859],
        [-520.709, -1730.456],
        [-526.43, -1729.892],
        [-528.734, -1730.862],
        [-529.526, -1728.982],
        [-530.435, -1728.29],
        [-531.487, -1725.793],
        [-532.335, -1726.15],
        [-531.205, -1728.832],
        [-530.108, -1729.531],
        [-529.049, -1732.047],
        [-526.284, -1730.883],
        [-521.679, -1731.352],
      ],
      level,
      concrete
    )

    // Southernmost gate w161828237 on the bend into w29207814.
    pave(
      k,
      [
        [-536.659, -1704.105],
        [-535.728, -1704.473],
        [-535.281, -1702.326],
        [-536.25, -1702.962],
      ],
      level,
      block
    )
    yield

    // Rackham Close. One shared walk from w969940783 to the six south
    // doors of w169224322 and w1466090066, parallel to the terraces.
    pave(
      k,
      [
        [-352.43, -1618.39],
        [-320.26, -1612.6],
        [-320.52, -1611.15],
        [-352.69, -1616.94],
      ],
      level,
      flags
    )

    // The garden path at Richard Newcombe Court meets the square west
    // end of w4076021. The other spur has a shared exit to w4076040
    // from the two southern doors of w169224321.
    pave(
      k,
      [
        [-373.28, -1600.51],
        [-372.6, -1601.67],
        [-370.51, -1601.89],
        [-370.09, -1600.61],
      ],
      level,
      flags
    )
    pave(
      k,
      [
        [-347.24, -1587.015],
        [-349.09, -1587.335],
        [-349.32, -1586.005],
        [-347.47, -1585.685],
      ],
      level,
      flags
    )
  },
} satisfies Place
