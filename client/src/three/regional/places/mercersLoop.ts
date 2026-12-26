import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Mercers Row. Cheffins (13 March 2019) describes the middle unit’s trade counter and
// mezzanine. Estimate the concrete strip and both returns from the three front walls
// and the service loop on OpenStreetMap, 16 December 2026.
// https://www.cheffins.co.uk/property-auctions/lot-view%2C2-mercers-row_4541.htm
const concrete = 'pavement:#bcb9af'

export default {
  *paint(k) {
    // The aprons of w144429489, w144429492 and w144429491 meet w120447082.
    pave(
      k,
      [
        [2208.954, -1201.663],
        [2191.712, -1187.79],
        [2181.411, -1179.791],
        [2171.43, -1171.491],
        [2168.396, -1175.261],
        [2168.722, -1176.243],
        [2175.412, -1182.062],
        [2177.368, -1179.397],
        [2201.642, -1198.501],
        [2199.55, -1201.291],
        [2204.539, -1205.267],
        [2206.023, -1205.305],
      ],
      -0.028,
      concrete
    )
    yield
    // The rear shutter of w144429489 faces the corner of w144965329. Fit the narrow strip
    // against this wall to the yard on w120447133.
    pave(
      k,
      [
        [2220.708, -1172.91],
        [2227.307, -1178.204],
        [2231.066, -1173.79],
        [2227.533, -1171.019],
        [2225.277, -1173.773],
        [2224.106, -1172.984],
        [2222.001, -1171.299],
      ],
      -0.029,
      concrete
    )
    yield
    // The staff door on the return opens a short way back from this frontage.
    pave(
      k,
      [
        [2210.685, -1199.802],
        [2209.097, -1201.785],
        [2208.868, -1201.626],
        [2208.015, -1202.686],
        [2209.34, -1203.751],
        [2211.797, -1200.697],
      ],
      -0.023,
      'flags:#cfc8ba'
    )
  },
} satisfies Place
