import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Mercers Row. The council’s 2026 plan shows the industrial estate. The modelled
// loading bays face each other across w120447055. Estimate the concrete, asphalt and
// flagged paths from the 16 December 2026 map.
// https://cambridge.gov.uk/media/wptjq1k2/schedule-2569-cambridge-city-council.pdf#page=188
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // Extend the apron of w144429493 past the lane end to the last shutter.
    pave(
      k,
      [
        [2144.053, -1137.662],
        [2171.884, -1160.121],
        [2175.601, -1155.428],
        [2175.086, -1154.473],
        [2172.31, -1152.324],
        [2148.582, -1132.046],
      ],
      -0.028,
      'pavement:#bcb9af'
    )
    yield
    // The counter stands back from the same lane.
    pave(
      k,
      [
        [2135.031, -1133.542],
        [2136.455, -1134.61],
        [2142.38, -1126.71],
        [2141.016, -1125.562],
      ],
      -0.029,
      flags
    )
    yield
    // Short return beside the counter.
    pave(
      k,
      [
        [2124.633, -1134.433],
        [2125.575, -1133.265],
        [2124.594, -1132.474],
        [2123.605, -1133.604],
      ],
      -0.029,
      flags
    )
    yield
    // w171931873 faces the head of the same lane. Estimate a single entrance there and
    // leave the remaining ground between the stores and the lane open.
    pave(
      k,
      [
        [2198.907, -1147.892],
        [2158.82, -1112.704],
        [2155.324, -1116.687],
        [2177.261, -1135.944],
        [2178.213, -1137.512],
        [2177.893, -1139.12],
        [2171.111, -1146.846],
        [2174.481, -1149.737],
        [2181.137, -1142.154],
        [2182.831, -1141.725],
        [2184.445, -1142.251],
        [2195.41, -1151.876],
      ],
      -0.029,
      'asphalt:#a6a29b'
    )
    yield
    // Return to the recessed side door of w144429493 beside the last shutter.
    pave(
      k,
      [
        [2170.545, -1162.206],
        [2171.751, -1162.973],
        [2173.811, -1159.766],
        [2172.638, -1158.974],
        [2171.783, -1160.022],
        [2171.89, -1160.111],
      ],
      -0.023,
      flags
    )
  },
} satisfies Place
