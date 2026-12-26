import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// The mapped squares, the yard behind the shops and the shared-surface
// section of Balfour Lane. Furniture positions and young trees are
// estimates, with a clear centre in front of the community rooms.
// https://democracy.cambridge.gov.uk/documents/s27331/141410REM%20Public%20realm%20for%20Darwin%20Green%20Local%20Centre.pdf
// https://www.andrewhatfield.co.uk/blog/darwin-green-cambridge-for-david-wilson-homes
export const gardens: [Vec2, Vec2][] = [
  [
    [-1182.06, -2396.32],
    [-1179.24, -2393.34],
  ],
  [
    [-1180.26, -2388.75],
    [-1177.2, -2385.53],
  ],
  [
    [-1176.74, -2373.85],
    [-1173.86, -2370.82],
  ],
  [
    [-1153.32, -2365.45],
    [-1150.32, -2362.29],
  ],
  [
    [-1127.3, -2392.74],
    [-1124.78, -2395.09],
  ],
  [
    [-1161.33, -2339.2],
    [-1163.94, -2342.37],
  ],
]
export const seats: [Vec2, Vec2, number][] = [
  [[-1147.92, -2339.69], [-1149.32, -2341.39], 1.1],
  [[-1149.14, -2342.19], [-1150.15, -2343.42], 0.95],
  [[-1146.19, -2338.69], [-1147.05, -2339.73], 0.9],
  [[-1169.08, -2366.8], [-1167.97, -2365.64], 0.91],
  [[-1166.36, -2366.11], [-1165.49, -2365.2], 0.77],
  [[-1140.68, -2356.89], [-1139.63, -2355.78], 0.95],
  [[-1136.48, -2352.72], [-1135.31, -2351.49], 0.89],
  [[-1132.35, -2348.36], [-1131.19, -2347.14], 0.85],
]
export const stands: [Vec2, Vec2][] = [
  [
    [-1167.91, -2345.24],
    [-1170.59, -2348.48],
  ],
  [
    [-1186.47, -2399.07],
    [-1184.29, -2396.77],
  ],
]
const walls: NonNullable<PlacePlan['walls']> = []
for (const [i, line] of gardens.entries()) walls.push(['bed-' + i, line, 1.86, 0.47])
for (const [i, [a, b, d]] of seats.entries()) walls.push(['seat-' + i, [a, b], d, 0.46])
for (const [i, line] of stands.entries()) walls.push(['stand-' + i, line, 0.78, 0.82])

export default {
  bounds: [-1193, -2408, -1121, -2317],
  ways: ['w1196808271', 'w1431133618', 'w1431133619', 'w1213801109', 'w656658120'],
  unraised: ['w656658120'],
  walls,
  trees: [
    [-1180.88, -2395.36, 4.72, 2.8],
    [-1178.96, -2387.67, 5.36, 3],
    [-1175.52, -2372.87, 5.5, 3.4],
    [-1152.05, -2364.4, 4.84, 2.7],
    [-1126.57, -2393.69, 4.67, 2.72],
    [-1162.44, -2340.24, 5.3, 3.18],
  ],
} satisfies PlacePlan
