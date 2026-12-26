import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Visitor cycle parking by reception and younger trees between the lab
// and the service road, 17/2111/FUL, 14 March 2018, §§2.10, 8.32–34.
// https://democracy.cambridge.gov.uk/documents/s42001/172111FUL%20-%20Report.pdf
// The species and precise stations are unknown. Keep both arms of
// w993665355 open and a sight line along w993665354 to the doors.
export const racks: [Vec2, Vec2] = [
  [-1458.68, -2242.87],
  [-1455.53, -2240.41],
]
export default {
  bounds: [-1485, -2292, -1395, -2220],
  trees: [
    [-1471.2, -2240.14, 5.28, 3.23],
    [-1477.82, -2231.47, 5.58, 3.57],
    [-1463.85, -2226.3, 6.14, 3.96],
    [-1454.96, -2224.7, 5.53, 3.48],
    [-1444.69, -2231.22, 5.24, 3.17],
    [-1444.46, -2244.53, 5.67, 3.43],
    [-1415.23, -2266.77, 6.73, 4.61],
    [-1407.06, -2274.35, 7.16, 4.27],
    [-1399.13, -2283.38, 6.89, 4.74],
  ],
  walls: [['racks', racks, 0.78, 0.8]],
} satisfies PlacePlan
