import type { PlacePlan } from '../../places'

export default {
  bounds: [-1968, -1043, -1916, -1003],
  // Peaks of the 2019 survey, up to 3 m from the crown they belong to. Crowns
  // are widened to close the belt. Genera are estimated, and Taxus stands for
  // the dark evergreens seen in December 2017.
  trees: [
    // North side, against the path
    [-1961.3, -1044.5, 14, 9, 'Acer'],
    [-1955.4, -1045, 14, 9, 'Taxus'],
    [-1951.4, -1047.2, 15, 9.5, 'Fraxinus'],
    [-1945.6, -1047.4, 15, 10, 'Acer'],
    [-1942.6, -1043.4, 12, 8, 'Taxus'],
    [-1937.3, -1041.6, 13, 8.5, 'Acer'],
    [-1931.5, -1040.4, 13.5, 8, 'Taxus'],
    [-1925.3, -1039.6, 16, 8, 'Fraxinus'],
    [-1919.6, -1038.9, 14, 8, 'Taxus'],
    // South side, before the paddock
    [-1964.4, -1017.5, 11, 8.5, 'Quercus'],
    [-1959.7, -1014.8, 11, 8.5, 'Acer'],
    [-1955.7, -1017, 10, 7.5, 'Fraxinus'],
    [-1953.6, -1010.9, 12, 9, 'Acer'],
    [-1949.7, -1013.6, 10.5, 8, 'Prunus'],
  ],
  walls: [
    [
      'wild-path',
      [
        [-1955, -1040.9],
        [-1918.4, -1036.2],
      ],
      1.6,
      3.2,
    ],
    [
      'wild-paddock',
      [
        [-1948.7, -1017.2],
        [-1965.7, -1023.3],
      ],
      1.6,
      3,
    ],
    // Clipped, with an opening for the path to the West Hub
    [
      'clipped-paddock',
      [
        [-1929.4, -1008.4],
        [-1943.5, -1013.6],
      ],
      1.3,
      2.1,
    ],
    [
      'clipped-corner',
      [
        [-1920.6, -1004.6],
        [-1924.2, -1006.2],
      ],
      1.3,
      2.1,
    ],
  ],
} satisfies PlacePlan
