import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along a line between two map points, then to its right. */
const frame =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (s: number, r: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      c = (X - x) / d,
      t = (Z - z) / d
    return [x + s * c - r * t, z + s * t + r * c]
  }
type Frame = ReturnType<typeof frame>
const rect = (at: Frame, a: number, b: number, c: number, d: number): Quad => [
  at(a, c),
  at(a, d),
  at(b, d),
  at(b, c),
]
/** Bradrushe Fields past the bend, from the road axis. */
export const road = frame([-1838.3, -1151.3], [-1824.6, -1177.3])
/** Conduit Head Road, back from the junction. Its homes lie to the left. */
const back = frame([-1857.7, -1134.3], [-1906.6, -1030.9])
export const beside = (u: number, east: number) => back(u, -east)
/** The private lane beside Field House, which lies to its right. */
export const byField = frame([-1900.4, -1195.5], [-1871.7, -1247.1])
// Each house frame starts at one map corner, and its right side is outdoors.
const no22 = frame([-1842, -1099.5], [-1849.2, -1084.8]),
  no24 = frame([-1844.9, -1108], [-1834.9, -1103.3]),
  no26 = frame([-1827.5, -1115.2], [-1816.6, -1110]),
  stijl = frame([-1883.9, -1142.3], [-1892.7, -1122.6]),
  field = frame([-1874.9, -1198.7], [-1865, -1215.6])

/** Clipped domes: name, centre, height. The painter reads the same list. */
export const domes: [name: string, at: Vec2, size: number][] = [
  ['dome-verge', road(9.3, 7.4), 3],
  ['dome-court', road(24.3, 5.7), 2.2],
  ['dome-court-east', road(23.7, 8.4), 2.4],
  ['dome-end', [-1827.4, -1183.3], 2.6],
  ['dome-end-west', [-1829.9, -1184.9], 2.3],
]
/** Cars on the drives: name, centre, heading, paint. */
export const cars: [name: string, at: Vec2, yaw: number, paint: number][] = [
  ['car-7', road(17.6, 13), 2.656, 2],
  ['car-24', [-1850, -1115], -0.426, 1],
  ['car-stijl', beside(17, -11.4), 2.7, 6],
]

export default {
  bounds: [-1888, -1231, -1755, -1081],
  homes: ['w176206694', 'w176206697', 'w176206699', 'w176206700', 'w176206708', 'w334571171'],
  ways: ['w4195878', 'w1283388693', 'w119245430'],
  // Lawn runs to the kerb in the appraisal photograph of 2024.
  unraised: ['w4195878'],
  // Heights and crowns are from the 2019 survey. The oak at the junction and
  // the small tree at the bend are in the 2024 photograph. Other genera are
  // estimated, with Taxus for evergreens. Winter returns are thin in the
  // protected belt, so the rows marked below close its canopy by estimate.
  trees: [
    [-1845.5, -1138, 10.3, 12.4, 'Quercus'],
    [-1844.4, -1153.1, 7.2, 8, 'Prunus'],
    [-1851.4, -1130.4, 12.4, 9, 'Acer'],
    // Turning head and private drive
    [-1816, -1202.5, 18.3, 9, 'Taxus'],
    [-1826.5, -1197, 14.7, 14, 'Acer'],
    [-1830.4, -1181.2, 8.6, 6, 'Prunus'],
    [-1812.8, -1221.5, 15.5, 12, 'Fraxinus'],
    [-1811.4, -1230.5, 16.1, 11, 'Acer'],
    [-1799.5, -1226, 14.9, 8, 'Acer'],
    [-1797.5, -1237.5, 19.3, 16, 'Quercus'],
    [-1789, -1199, 9, 8, 'Prunus'],
    [-1811.4, -1191.5, 7, 7, 'Prunus'],
    [-1822.6, -1216.5, 13.4, 8, 'Fraxinus'],
    [-1820.8, -1229.5, 15, 9, 'Quercus'],
    // Behind No. 3 and round Field House
    [-1853, -1211, 18.2, 10, 'Acer'],
    [-1861, -1225, 11, 6, 'Taxus'],
    [-1862.6, -1203, 14.8, 7, 'Fraxinus'],
    [-1868.8, -1190.4, 9.7, 6, 'Prunus'],
    [-1870, -1181, 9.8, 7, 'Prunus'],
    // By No. 1
    [-1867.6, -1157.4, 23.2, 13, 'Quercus'],
    [-1876.4, -1161.6, 22.8, 15, 'Fraxinus'],
    [-1858.6, -1148.8, 19, 11, 'Quercus'],
    // Round De Stijl
    [-1874.4, -1143.6, 18.6, 9, 'Fraxinus'],
    [-1868, -1138.4, 16, 11, 'Acer'],
    [-1868.2, -1123.2, 13.2, 9, 'Acer'],
    [-1897.5, -1112.5, 19.2, 9, 'Taxus'],
    [-1893.4, -1103, 16.4, 7, 'Taxus'],
    [-1896.5, -1121, 15, 8, 'Taxus'],
    // Protected belt behind the gardens
    [-1785, -1137.5, 17.1, 17, 'Quercus'],
    [-1796.5, -1115, 15.6, 10, 'Acer'],
    [-1788.5, -1108.5, 17.7, 8.4, 'Fraxinus'],
    [-1796, -1087, 11.4, 6, 'Prunus'],
    [-1811.5, -1085, 10.9, 6, 'Prunus'],
    [-1817.5, -1070.5, 21.6, 10, 'Quercus'],
    [-1806.5, -1065.5, 21.4, 11, 'Acer'],
    [-1778, -1167.5, 13.7, 8, 'Fraxinus'],
    [-1771, -1166, 9.8, 10, 'Prunus'],
    [-1774, -1183, 9.9, 10, 'Prunus'],
    [-1763, -1175.4, 20.6, 13, 'Quercus'],
    // Estimated rows
    [-1778, -1152.5, 14.8, 9, 'Acer'],
    [-1776.5, -1144.5, 13, 9, 'Fraxinus'],
    [-1771.5, -1157.5, 15, 9, 'Quercus'],
    [-1780, -1125, 15, 10, 'Acer'],
    [-1788, -1122.5, 13, 8, 'Fraxinus'],
    [-1793, -1098.5, 14, 9, 'Quercus'],
    [-1800, -1077, 15, 9, 'Acer'],
    // Private walk
    [-1746.5, -1186, 20.6, 16, 'Fraxinus'],
    [-1761.4, -1200, 18.4, 15, 'Taxus'],
    [-1759, -1212.5, 17, 10, 'Acer'],
    [-1757.5, -1231.5, 22.6, 16, 'Taxus'],
    [-1748.6, -1207.5, 14.2, 8, 'Fraxinus'],
  ],
  // The first word names the planting in the painter.
  walls: [
    [
      'hedge-22',
      [
        [-1850.6, -1105],
        [-1843.2, -1102.3],
        [-1836.2, -1100],
      ],
      0.9,
      2.6,
    ],
    [
      'hedge-24',
      [
        [-1830, -1096],
        [-1820, -1092],
        [-1810, -1088],
      ],
      1.1,
      3.2,
    ],
    [
      'hedge-26',
      [
        [-1828, -1129],
        [-1815, -1126],
      ],
      0.9,
      2.4,
    ],
    [
      'hedge-belt',
      [
        [-1812, -1107],
        [-1801.4, -1100.8],
      ],
      1.1,
      3,
    ],
    [
      'hedge-field',
      [
        [-1862.6, -1195.6],
        [-1855.6, -1194.4],
      ],
      1.2,
      3.4,
    ],
    [
      'wild-belt',
      [
        [-1777.6, -1181],
        [-1782.4, -1160],
        [-1789.6, -1132],
      ],
      2.2,
      2.2,
    ],
    [
      'wild-belt-south',
      [
        [-1791.4, -1126],
        [-1797.6, -1106.4],
      ],
      2,
      2,
    ],
    [
      'wild-drive',
      [
        [-1826.8, -1189],
        [-1824, -1202],
        [-1821.4, -1214.5],
      ],
      1.8,
      1.9,
    ],
    [
      'wild-drive-east',
      [
        [-1817, -1186.4],
        [-1814.4, -1198.6],
      ],
      1.6,
      1.7,
    ],
    [
      'wild-walk',
      [
        [-1761.4, -1187],
        [-1760, -1206],
        [-1757, -1226],
      ],
      2.2,
      1.8,
    ],
    [
      'bed-8',
      [
        [-1824.4, -1151.9],
        [-1829.4, -1153.4],
      ],
      1.7,
      1.35,
    ],
    ['bed-verge', [road(8.2, 5.7), road(5.6, 6.6)], 1.3, 1],
    ['bed-22', [beside(19.6, 11.5), beside(28.4, 11.5)], 0.9, 1.3],
    ['bed-stijl', [beside(21.8, -13), beside(15.4, -13.2)], 0.9, 0.9],
    [
      'fence-8',
      [
        [-1841.3, -1134.8],
        [-1837.6, -1133],
      ],
      0.1,
      0.9,
    ],
    // The planter curves round the corner of No. 2's garages.
    [
      'planter-2',
      [road(7.8, -5.9), road(6.8, -6.5), road(5.9, -5.8), road(5.9, -4.7), road(8.5, -4.6)],
      0.24,
      0.8,
    ],
  ],
  solids: [
    ...domes.map(([name, [x, z], size]): [string, Quad, number] => {
      const r = size * 0.32
      return [
        name,
        [
          [x - r, z - r],
          [x + r, z - r],
          [x + r, z + r],
          [x - r, z + r],
        ],
        size,
      ]
    }),
    ['lamp', rect(road, 9.5, 9.7, 4.45, 4.65), 5.8],
    ['stack-22', rect(no22, -0.6, 0, -2.6, -1.8), 3],
    ['stack-24', rect(no24, -0.6, 0, -1.45, -0.65), 3],
    ['stack-26', rect(no26, 5.4, 6.2, -11.2, -10.6), 3],
    ['stijl-steps', rect(stijl, 18.65, 20.15, -6.95, -5.05), 0.6],
    ['stijl-bench', rect(stijl, 18.75, 19.4, -10.1, -8.2), 0.9],
    ['stijl-side-step', rect(stijl, 6.3, 7.9, -13.7, -12.7), 0.5],
    // Field House has grown past its mapped outline since the outline was drawn.
    ['field-garages', rect(field, 20, 24.6, -13.5, -0.7), 3],
    ['field-garden-room', rect(field, -2.5, 0.1, -9.7, 1.6), 3.2],
    ['field-terrace-room', rect(field, -0.1, 9.3, -0.1, 1.6), 3.2],
    ...cars.map(([name, [x, z], yaw]): [string, Quad, number] => {
      const at = (u: number, v: number): Vec2 => [
        x + u * Math.cos(yaw) + v * Math.sin(yaw),
        z - u * Math.sin(yaw) + v * Math.cos(yaw),
      ]
      return [name, [at(-0.92, -2.2), at(0.92, -2.2), at(0.92, 2.2), at(-0.92, 2.2)], 1.4]
    }),
  ],
} satisfies PlacePlan
