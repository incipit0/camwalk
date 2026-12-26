import type { PlacePlan } from '../../places'

// North-east boundary of Huntingdon Road from the service lane w238559419
// to the fork by the filling station. Leave the Bandon shared path w4195902
// between the short hedge and the panels of the next garden.
//
// OpenStreetMap centre lines and footprints, December 2026. Heights from
// Environment Agency 1 m first and last returns above terrain in TL4060,
// 11 December 2019. Trunk positions beneath the peaks, crown widths,
// hedge shapes and individual panel runs are estimates. Taxus selects
// the dense winter-green form for the three tall crowns. Species unknown.
export default {
  ways: ['w10566418'],
  bounds: [-2022, -2397, -1931, -2323],
  trees: [
    [-1988.3, -2370.1, 17.4, 11.6, 'Taxus'],
    [-1979.6, -2358.9, 10.2, 8.6, 'Taxus'],
    [-1968.7, -2353.6, 10.3, 7.4, 'Taxus'],
    [-1942.2, -2335.8, 5.3, 4.2],
  ],
  walls: [
    // The first panels stand behind the low border at w204826638.
    [
      'lane-panels',
      [
        [-2021.14, -2396.27],
        [-2014.5, -2391.32],
        [-2012.13, -2394.58],
      ],
      0.12,
      1.22,
    ],
    [
      'lane-hedge',
      [
        [-2010.84, -2392.97],
        [-2013.48, -2389.22],
        [-2010.82, -2387.1],
      ],
      0.82,
      1.36,
    ],
    // Beyond the end of the drive to w204826647 and up to the shared path.
    [
      'drive-hedge',
      [
        [-2005.76, -2381.84],
        [-2002.08, -2378.83],
        [-1998.3, -2375.34],
        [-1994.51, -2371.22],
        [-1993.23, -2368.33],
      ],
      1.65,
      2.48,
    ],
    [
      'garden-panels',
      [
        [-1992.79, -2367.79],
        [-1986.81, -2363.22],
        [-1981.08, -2358.68],
        [-1976.61, -2355.56],
      ],
      0.12,
      1.8,
    ],
    [
      'path-hedge',
      [
        [-1975.78, -2355.42],
        [-1971.93, -2353.16],
        [-1968.75, -2350.92],
      ],
      1.13,
      2.11,
    ],
    // Back gardens of w923977838 and w374251738, both entered off Bandon.
    [
      'path-panels',
      [
        [-1962.35, -2346.02],
        [-1956.74, -2341.42],
        [-1950.69, -2337.22],
      ],
      0.12,
      1.79,
    ],
    [
      'fork-hedge',
      [
        [-1950.09, -2336.98],
        [-1945.38, -2333.9],
        [-1940.31, -2330.08],
      ],
      1.24,
      2.15,
    ],
    [
      'fork-panels',
      [
        [-1937.82, -2327.81],
        [-1931.85, -2323.6],
      ],
      0.12,
      1.67,
    ],
  ],
} satisfies PlacePlan
