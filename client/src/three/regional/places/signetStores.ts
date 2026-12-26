import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Service yard behind Signet Court. The low roofs of w171931885 and w171931874 appear
// in the 2022 EA composite. Estimate the asphalt apron from the stepped fronts to
// service spur w120447093 on OpenStreetMap, 16 December 2026.
// https://cambridge.gov.uk/media/wptjq1k2/schedule-2569-cambridge-city-council.pdf#page=188
export default {
  paint(k) {
    pave(
      k,
      [
        [2165.641, -1089.813],
        [2170.571, -1093.59],
        [2171.479, -1092.793],
        [2173.387, -1094.515],
        [2195.983, -1114.911],
        [2201.571, -1108.72],
        [2171.819, -1082.969],
      ],
      -0.028,
      'asphalt:#a6a29b'
    )
  },
} satisfies Place
