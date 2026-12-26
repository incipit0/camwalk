import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Parking fronts on Balfour Lane, west and east of the link to Sanger
// Walk. Keep the metal posts between the doors of the garage blocks.
// The low planting, trellises and tree sizes are estimates of the early
// years of the scheme, from the 21 Dec 2022 BDW4 report, §§13.11–17.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
export const pergolas: [Vec2, Vec2][] = [
  [
    [-1077.04, -2520.13],
    [-1067, -2527.17],
  ],
  [
    [-1055.64, -2534.79],
    [-1050.75, -2538.15],
  ],
  [
    [-1048.03, -2540.02],
    [-1043.12, -2543.39],
  ],
]
const walls: NonNullable<PlacePlan['walls']> = []
for (const [i, line] of pergolas.entries()) {
  for (const [j, [x, z]] of line.entries())
    walls.push([
      'post-' + i + '-' + j,
      [
        [x - 0.09, z],
        [x + 0.09, z],
      ],
      0.18,
      2.6,
    ])
}
export default {
  bounds: [-1079, -2545, -1042, -2511],
  ways: ['w1583642702'],
  walls,
  trees: [
    [-1064.57, -2530.44, 4.76, 2.35],
    [-1060.41, -2536.35, 5.18, 2.82],
    [-1069.3, -2514.69, 4.8, 2.56],
    // The open side of the orbital cycle route beside Clack Avenue.
    [-1081.05, -2558.74, 5.28, 3.41],
    [-1091.5, -2552.77, 4.78, 2.84],
    [-1098.12, -2546.5, 5.1, 3.08],
    [-1106.03, -2544.26, 5.62, 3.38],
    [-1115.41, -2534.23, 4.76, 2.83],
    [-1127.61, -2527.97, 5.73, 3.45],
    [-1136.83, -2520.2, 4.88, 2.93],
    [-1153.5, -2508.79, 5.27, 3.18],
    [-1164.99, -2500.79, 5.55, 3.12],
    [-1174.68, -2493.7, 5.21, 2.96],
  ],
} satisfies PlacePlan
