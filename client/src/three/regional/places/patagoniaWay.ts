import type { Vec2 } from '../../../geo'
import { boundarySpan } from '../boundarySpan'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The two blocks share a parking court off Patagonia Way. Fit individual
// walks to the paved aisles on the 16 December 2026 map. The widths,
// turns and finish are estimates. Local centre report, 18 May 2016.
// https://democracy.cambridge.gov.uk/documents/s34066/DG1%20LC%20Final%20JDCC%20report%20May%202016.pdf
const approaches: Vec2[][] = [
  // w860344383. Rear stairs to w1124890810. The second turns to
  // stay clear of the end of the neighbouring block w860344381.
  boundarySpan([-1179.31, -2321.13], [-1189.47, -2312.72], 1.68).points,
  [
    [-1174.05, -2305.16],
    [-1175.38, -2304.06],
    [-1179.03, -2308.48],
    [-1183.04, -2305.17],
    [-1184.14, -2306.46],
    [-1178.78, -2310.89],
  ],
  // Patagonia Way w693642744 and Galton Road w999743747. Take the
  // side landing out between the blocks to meet the Galton footway.
  boundarySpan([-1170.57, -2303.63], [-1168.71, -2301.36], 1.92).points,
  boundarySpan([-1189.07, -2340.86], [-1191.08, -2343.33], 1.88).points,
  [
    [-1193.52, -2328.58],
    [-1195.27, -2327.15],
    [-1201.47, -2334.74],
    [-1200.15, -2335.82],
    [-1195.29, -2329.88],
    [-1194.86, -2330.22],
  ],
  // w860344384. Short approaches from w693642744 and w1124890808.
  boundarySpan([-1228.91, -2252.84], [-1227.42, -2251.11], 1.91).points,
  boundarySpan([-1237.11, -2270.77], [-1235, -2272.57], 1.7).points,
  // Step round to the heads of the three parking aisles w1124890808,
  // w1124890809 and w1124890810, leaving the vehicle arch clear.
  [
    [-1237.05, -2288.25],
    [-1235.97, -2286.98],
    [-1240.16, -2283.41],
    [-1238.58, -2281.55],
    [-1239.85, -2280.46],
    [-1242.52, -2283.59],
  ],
  [
    [-1219.8, -2302.96],
    [-1212.75, -2308.97],
    [-1210.64, -2306.5],
    [-1211.91, -2305.41],
    [-1212.94, -2306.61],
    [-1218.71, -2301.69],
  ],
  [
    [-1205.75, -2314.93],
    [-1198.53, -2321.09],
    [-1196.05, -2318.19],
    [-1197.32, -2317.11],
    [-1198.71, -2318.73],
    [-1204.66, -2313.66],
  ],
  // Front stairs on Galton Road w999743747 and w999743746, then
  // the last return at Lawrence Weaver Road w656658121.
  boundarySpan([-1211.12, -2322], [-1213.49, -2324.79], 1.96).points,
  boundarySpan([-1230.48, -2305.54], [-1233.05, -2308.56], 1.96).points,
  boundarySpan([-1246.92, -2291.57], [-1249.72, -2294.87], 1.96).points,
]

export default {
  *paint(k) {
    for (const ring of approaches) {
      pave(k, ring, -0.026, 'flags:#cfc8ba')
      yield
    }
  },
} satisfies Place
