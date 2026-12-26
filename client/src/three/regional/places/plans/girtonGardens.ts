import type { PlacePlan } from '../../places'

// Environment Agency 1 m first returns above terrain in TL4060, flown
// 11 December 2019. Heights and crown widths rounded to decimetres.
// Trunks estimated below the peaks. Omit the two near the Bandon rear
// walls and the peaks already drawn in the Huntingdon Road tree belt.
export default {
  bounds: [-1916, -2317, -1905, -2303],
  trees: [
    // Around Wilderspin Close. The crown 8 m north of the easternmost
    // trunk is already in thorntonGardens.
    [-1959.9, -2693.5, 11.7, 10],
    [-1893.4, -2640.6, 12.8, 8],
    [-1941.6, -2635.9, 9.9, 7],

    // Long back gardens between Girton Road and the private Bandon lane.
    [-2003.3, -2544.7, 13.3, 8],
    [-1908.5, -2532.9, 10.8, 9.6],
    [-1990.7, -2494.3, 9.9, 8],
    [-2010.6, -2464.8, 14.3, 10],
    [-2016.8, -2455, 9.2, 8],
    [-1985.3, -2404.1, 9.8, 8.6],

    // Continue the belt on the south-west side of Huntingdon Road.
    [-1996.4, -2332.3, 16.3, 14.4],
    [-1986.6, -2322.1, 15.2, 13.4],
    [-1953.1, -2304.1, 19.2, 11],
    [-1967.2, -2301.5, 18.1, 13],
  ],
} satisfies PlacePlan
