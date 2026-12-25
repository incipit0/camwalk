import type { PlacePlan } from '../../places'

// The map leaves the flue towers of the Ray Dolby Centre out of its outline. Each fills
// the notch at the north-west corner of a plant block.
export default {
  solids: [
    [
      'south',
      [
        [-1907.5, -803.4],
        [-1908.3, -800.2],
        [-1911.5, -801.1],
        [-1910.7, -804.3],
      ],
      25,
    ],
    [
      'middle',
      [
        [-1901.7, -852.4],
        [-1902.7, -848.5],
        [-1905.8, -849.3],
        [-1904.75, -853.25],
      ],
      25,
    ],
    [
      'north',
      [
        [-1896.4, -901.5],
        [-1897.3, -898.3],
        [-1900.2, -898],
        [-1899.05, -902.15],
      ],
      25,
    ],
  ],
} satisfies PlacePlan
