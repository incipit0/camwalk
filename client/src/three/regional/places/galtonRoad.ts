import type { Vec2 } from '../../../geo'
import { boundarySpan } from '../boundarySpan'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The ground-floor units open onto Darwin Green Plaza. The residential
// stairs and service doors face the returns and the courts at the back.
// Estimate the extent of the flags from the 16 December 2026 map and
// the local centre report of 18 May 2016.
// https://democracy.cambridge.gov.uk/documents/s34066/DG1%20LC%20Final%20JDCC%20report%20May%202016.pdf
const approaches: Vec2[][] = [
  // w1072031845. Turn the end landing onto w1196808271. The rear
  // pair share a short landing and a walk to the court w1213801105.
  boundarySpan([-1115.72, -2342.98], [-1117.8, -2341.02], 1.86).points,
  [
    [-1122.43, -2360.52],
    [-1126.08, -2364.39],
    [-1124.79, -2365.61],
    [-1123.58, -2364.33],
    [-1116.59, -2370.94],
    [-1115.34, -2369.66],
    [-1122.35, -2363.03],
    [-1121.14, -2361.74],
  ],
  // Opposite stairs of w1072031845 and w1072031846 on w1213801100.
  boundarySpan([-1147.86, -2375.45], [-1148.62, -2376.25], 1.84).points,
  boundarySpan([-1150.49, -2378.73], [-1149.4, -2377.53], 1.84).points,
  // w1072031846. One route ends at the parking aisle w1213801103.
  // The other is just a landing at the private steps w1215646890.
  boundarySpan([-1154.24, -2394.84], [-1146.93, -2401.79], 1.64).points,
  boundarySpan([-1164.01, -2405.68], [-1165.5, -2407.25], 1.19).points,
  // w1072031847. Court w1213801102 and the paved margin of Balfour
  // Lane w656658120, outside the bend.
  boundarySpan([-1154.62, -2416.06], [-1153.63, -2414.94], 1.82).points,
  boundarySpan([-1152.18, -2429.33], [-1149.62, -2431.6], 1.85).points,
  // w1087779499. Pass between the balcony posts towards Galton Road
  // w777140730. Short returns to w1213801107 and the steps w1216335152.
  boundarySpan([-1101.32, -2356.41], [-1097.22, -2351.73], 1.94).points,
  boundarySpan([-1097.94, -2359.37], [-1093.83, -2354.68], 1.94).points,
  boundarySpan([-1106.47, -2365.66], [-1107.15, -2366.43], 1.72).points,
  boundarySpan([-1112.16, -2353.83], [-1112.68, -2353.36], 1.72).points,
  // Wren House w860344382. Follow the park elevation to the shared
  // path w1200904539. Land the other stairs against w1431133619 and
  // the Patagonia Way footway w963499808.
  boundarySpan([-1111.22, -2297.39], [-1102.51, -2304.51], 1.72).points,
  boundarySpan([-1121.59, -2320.33], [-1123.84, -2323.04], 1.86).points,
  boundarySpan([-1150.09, -2300.95], [-1152.45, -2303.85], 1.85).points,
]

export default {
  *paint(k) {
    for (const ring of approaches) {
      // Slip below the silver paving and leave its edge courses visible.
      pave(k, ring, -0.031, 'flags:#cfc8ba')
      yield
    }
  },
} satisfies Place
