import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Post = [x: number, z: number, yaw: number]
const square = ([x, z]: Post, r: number): [Vec2, Vec2, Vec2, Vec2] => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]
/** Undergrowth between two points. Trunks wander a little, but the same way on every visit. */
const scrub = (a: Vec2, b: Vec2, n: number, height: number, crown: number) =>
  Array.from({ length: n }, (_, i): [number, number, number, number, string] => {
    const t = (i + 0.5) / n,
      drift = ((i * 7) % 5) * 0.2 - 0.4
    return [
      +(a[0] + (b[0] - a[0]) * t + drift).toFixed(1),
      +(a[1] + (b[1] - a[1]) * t - drift).toFixed(1),
      height + ((i * 5) % 7) * 0.35,
      crown + ((i * 3) % 4) * 0.4,
      'Crataegus',
    ]
  })

// Local +Z faces the carriageway for lamps, and the oncoming driver for the rest.
export const lamps: Post[] = [
  [-1945, -1034.3, -0.24],
  [-1900.6, -1023.3, -0.3],
  [-1862.5, -1010.6, -0.27],
  [-1825.5, -999.3, -0.27],
  [-1788, -989.65, -0.22],
  [-1757.5, -983.05, -0.2],
  [-1926.5, -1010.9, 2.8],
  [-1880.5, -993.3, 2.81],
  [-1843.5, -980.35, 2.81],
  [-1806, -967.1, 2.81],
  [-1739.5, -953.9, 3.14],
  [-1774.4, -943, 1.6],
  [-1753.6, -953.6, -2.4],
]
export const signals: Post[] = [
  [-1740.3, -979.75, -1.72],
  [-1740.6, -970.9, -1.72],
  [-1737.4, -956.9, 1.49],
  [-1737.8, -965.55, 1.49],
]
export const bollards: Post[] = [
  [-1936.4, -1022.35, -1.8],
  [-1919.3, -1017.85, 1.3],
  [-1910.9, -1007.7, -0.6],
  [-1897.3, -1011.1, -1.84],
  [-1774.8, -970.1, 1.34],
  [-1788, -979.85, -1.78],
  [-1764.2, -974.4, 1.42],
  [-1753.5, -972.35, -1.65],
  [-1752.4, -967.6, -1.63],
  [-1728.6, -967.4, 1.48],
  [-1769.9, -960.6, -0.2],
  [-1763.4, -958.3, -0.15],
  [-1767.8, -937.3, 2.92],
]
/** The last number is the limit on the back, if that side is used. */
export const speedSigns: [...Post, number, number?][] = [
  [-1832, -1001.4, -1.84, 30],
  [-1832, -986.9, -1.84, 30, 40],
  [-1819.6, -972, 1.3, 40],
  [-1912.3, -1026.4, -0.27, 20],
  [-1903.6, -1025.9, -0.27, 20],
]
export const giveWays: Post[] = [
  [-1778.9, -971.2, -1.84],
  [-1903.2, -1024.4, 2.87],
]
/** University boards: beside the field hedge, and on the crossing island for eastbound drivers. */
export const boards: Post[] = [
  [-1739.4, -983.9, 1.12],
  [-1744.2, -971.1, -1.72],
]
export const stops: Post[] = [
  [-1867.6, -988.8, 1.3],
  [-1837.2, -1002.6, -1.84],
]
/** Post and rail along the back of the south path. */
export const paddock: Vec2[] = [
  [-1901.4, -970.6],
  [-1893.9, -988.9],
  [-1887.1, -995.4],
  [-1837.3, -978.3],
  [-1803.3, -963],
]

export default {
  bounds: [-1966, -1042, -1720, -933],
  // Both carriageways from the bend by Lansdowne Road to Madingley Rise, the
  // turning lanes, the avenue mouth, and the path along the north side.
  ways: [
    'w135602874',
    'w240130663',
    'w241704357',
    'w309418618',
    'w135602872',
    'w241704364',
    'w1388399074',
    'w53600491',
    'w1388477201',
    'w1388477202',
    'w240130662',
    'w4195854',
    'w135602864',
    'w1388477200',
    'w1388399076',
    'w1388399069',
    'w1388399070',
    'w1388399071',
    'w1388399068',
    'w1388399073',
    'w395362156',
    'w1163909423',
    'w1388399075',
    'w1453868084',
    'w75894526',
    'w1113776304',
  ],
  // The drawn kerbs do not follow the mapped lines, so strips beside those would lie in the lanes.
  unraised: [
    'w135602874',
    'w240130663',
    'w241704357',
    'w309418618',
    'w135602872',
    'w241704364',
    'w1388399074',
    'w53600491',
    'w1388477201',
    'w1388477202',
    'w240130662',
    'w4195854',
    'w135602864',
    'w1388477200',
    'w1388399076',
    'w1388399069',
    'w1388399070',
    'w1388399071',
  ],
  // Heights are peaks of the 2019 survey. Its crowns merge, so each is widened
  // by a fifth to a third. Trunks near the path stand 1 to 3 m further back
  // than their crowns. Genera are estimated, and Taxus stands for any dark
  // evergreen.
  trees: [
    // North side, by the gardens
    [-1853, -1016.5, 12, 7, 'Fraxinus'],
    [-1855, -1013.2, 12, 9.5, 'Acer'],
    [-1848.6, -1011.4, 11, 7, 'Fraxinus'],
    [-1844, -1010.5, 9, 9.5, 'Prunus'],
    [-1836, -1012.5, 19, 11, 'Taxus'],
    [-1821, -1007.5, 19, 11, 'Fraxinus'],
    [-1815, -1006.5, 20, 11.5, 'Quercus'],
    [-1770, -989.4, 10, 8.5, 'Fraxinus'],
    [-1762, -987.4, 11, 9, 'Acer'],
    // South belt, in front of the Cavendish
    [-1902, -990.5, 12, 13, 'Acer'],
    [-1904, -980.5, 13, 15, 'Quercus'],
    [-1905, -969.5, 13, 11, 'Acer'],
    [-1888, -993, 8, 5, 'Prunus'],
    [-1882, -987.5, 12, 9, 'Fraxinus'],
    [-1878, -986.5, 12, 7, 'Taxus'],
    [-1872, -985.5, 11, 7, 'Acer'],
    [-1856, -982.6, 10, 11, 'Acer'],
    [-1871, -979.5, 9, 6, 'Prunus'],
    [-1861, -975.5, 9, 8.5, 'Prunus'],
    [-1854, -973.5, 10, 11.5, 'Acer'],
    [-1842, -975.5, 12, 8.5, 'Fraxinus'],
    [-1838, -975, 12, 7.5, 'Acer'],
    [-1841, -969.5, 10, 7, 'Prunus'],
    [-1832, -968.5, 8, 7, 'Prunus'],
    [-1826, -963.5, 11, 7, 'Acer'],
    [-1838, -960.5, 11, 7, 'Fraxinus'],
    [-1820, -960.5, 18, 20, 'Quercus'],
    [-1814, -960.5, 21, 19, 'Fraxinus'],
    [-1803, -955.5, 17, 13.5, 'Taxus'],
    [-1799, -955.5, 18, 15.5, 'Acer'],
    [-1828, -951.5, 20, 22, 'Quercus'],
    [-1814, -950.5, 17, 10.5, 'Fraxinus'],
    // Infill between the surveyed peaks, where the canopy is continuous
    ...scrub([-1884, -990.4], [-1838, -972.4], 9, 8, 7),
    ...scrub([-1834, -971.6], [-1786, -954.6], 10, 8.4, 7.4),
    ...scrub([-1868, -974], [-1818, -954], 8, 10, 8.4),
    // Tall protected belt between the gardens and the meadow
    [-1826, -1073.5, 15, 8, 'Prunus'],
    [-1800, -1062.5, 20, 11, 'Fraxinus'],
    [-1812, -1059.5, 22, 11, 'Acer'],
    [-1821, -1055.5, 26, 8.5, 'Fraxinus'],
    [-1815, -1054.5, 25, 11, 'Fraxinus'],
    [-1827, -1051.5, 23, 11, 'Acer'],
    [-1809, -1049.5, 23, 15, 'Quercus'],
    [-1814, -1046.5, 24, 16, 'Quercus'],
    [-1831, -1041.5, 21, 11, 'Acer'],
    [-1818, -1039.5, 23, 14, 'Acer'],
    [-1828, -1037.5, 22, 11.5, 'Fraxinus'],
    [-1832, -1036.5, 20, 15, 'Acer'],
    [-1821, -1033.5, 23, 12, 'Quercus'],
    [-1831, -1032.5, 21, 15, 'Acer'],
    [-1829, -1028.5, 23, 11, 'Fraxinus'],
    [-1822, -1028.5, 23, 8, 'Fraxinus'],
    [-1828, -1022.5, 20, 8, 'Taxus'],
    [-1834, -1021.5, 20, 11, 'Acer'],
    [-1826, -1017.5, 20, 11, 'Fraxinus'],
    [-1817, -1016.5, 20, 11, 'Acer'],
    [-1814, -1012.5, 20, 8, 'Fraxinus'],
    // Taller growth in the field hedge
    ...scrub([-1805, -997.4], [-1743, -983.8], 10, 7.4, 6.4),
  ],
  // The first word of each wall names its planting in ../madingley.ts.
  walls: [
    [
      'wild-garden',
      [
        [-1895.4, -1028.4],
        [-1861.4, -1014.6],
      ],
      1.6,
      3.4,
    ],
    [
      'wild-corner',
      [
        [-1859.4, -1014],
        [-1838.6, -1006.8],
      ],
      1.2,
      2.2,
    ],
    [
      'wild-meadow',
      [
        [-1834.6, -1005.9],
        [-1813.4, -998.8],
        [-1798.4, -995.45],
      ],
      1.8,
      2.6,
    ],
    [
      'wild-field',
      [
        [-1799, -995.6],
        [-1765, -987.8],
        [-1742, -983.3],
      ],
      2.4,
      4.2,
    ],
    [
      'wild-belt',
      [
        [-1789, -958.6],
        [-1803, -961.4],
        [-1837, -976.8],
        [-1885.5, -993.5],
      ],
      1.4,
      2.4,
    ],
    [
      'wild-east',
      [
        [-1725.6, -953.4],
        [-1744, -953.1],
      ],
      1.3,
      2.2,
    ],
    [
      'clipped-gate',
      [
        [-1890, -995.9],
        [-1899.8, -999],
        [-1904.4, -998.1],
      ],
      0.9,
      1.5,
    ],
    ['rail', paddock, 0.14, 1.25],
  ],
  solids: [
    ...lamps.map((p, i): [string, ReturnType<typeof square>, number] => ['lamp-' + i, square(p, 0.1), 8]),
    ...signals.map((p, i): [string, ReturnType<typeof square>, number] => ['signal-' + i, square(p, 0.1), 3.6]),
    ...bollards.map((p, i): [string, ReturnType<typeof square>, number] => [
      'bollard-' + i,
      square(p, 0.16),
      1,
    ]),
    ...boards.map(([x, z, yaw], i): [string, ReturnType<typeof square>, number] => {
      const u = 0.9 * Math.cos(yaw),
        v = -0.9 * Math.sin(yaw)
      return [
        'board-' + i,
        [
          [x - u - v / 9, z - v + u / 9],
          [x + u - v / 9, z + v + u / 9],
          [x + u + v / 9, z + v - u / 9],
          [x - u + v / 9, z - v - u / 9],
        ],
        1.6,
      ]
    }),
    ...stops.map((p, i): [string, ReturnType<typeof square>, number] => ['stop-' + i, square(p, 0.07), 2.9]),
  ],
} satisfies PlacePlan
