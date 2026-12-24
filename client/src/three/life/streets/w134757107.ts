import type { StreetLife } from '../districtRoster'

// Burleigh Street. Leave the fork to the Grafton, both tree pits,
// the fronts of the shops and a strip for Sheffield stands clear.
export default {
  walks: [
    [0, 0.49, 6.1, 53.7, 0.56, 1.08, 2],
    [0, -1.09, 5.3, 72.6, 1.14, 1.28, 1],
    [0, -2.22, 33.8, 57.74, 0.92, 0.93, 1, 'browseLeft'],
    [0, 2.19, 32.4, 69.9, 0.24, 1, 1, 'browseRight'],
    [0, -0.71, 76.1, 145.2, 1.59, 1.19, 2],
    [0, 1.16, 59.9, 112.8, 0.37, 1.04, 1],
    [0, -2.41, 69.3, 103.81, 0.44, 0.95, 1, 'browseLeft'],
    [0, 2.39, 93.4, 151.8, 0.83, 1.2, 1],
    [0, 0.67, 130.4, 174.3, 1.11, 1.41, 1],
    [0, -1.17, 147.9, 171.6, 1.48, 1.17, 1],
  ],
  stops: [
    [0, 3.28, 40.7, 'shop', 84],
    [0, -3.57, 98.2, 'shop', -78],
    [0, 3.59, 76.3, 'chat', -14],
    [0, 3.4, 77.64, 'chat', 169],
    [0, -3.02, 136.77, 'wait', -59],
    [0, 2.33, 161.89, 'photo', 99],
  ],
} satisfies StreetLife
