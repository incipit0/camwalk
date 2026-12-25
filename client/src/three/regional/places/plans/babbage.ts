import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
const block = ([x, z]: Vec2, w: number, d = w, yaw = 0): Quad => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, v: number): Vec2 => [x + u * c + v * s, z - u * s + v * c]
  return [at(-w / 2, -d / 2), at(-w / 2, d / 2), at(w / 2, d / 2), at(w / 2, -d / 2)]
}
const evenly = (a: Vec2, b: Vec2, n: number) =>
  Array.from({ length: n }, (_, i): Vec2 => {
    const t = i / (n - 1)
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  })

// The cycle route passes through the wide gap before the last bollard.
const bollards = [
  ...evenly([-1864, -621.2], [-1850.4, -619.6], 7),
  ...evenly([-1848.3, -619.4], [-1841.3, -618.45], 4),
  [-1837, -617.8] as Vec2,
  // Around the corner in front of Fawcett Court.
  ...evenly([-1863.6, -628.05], [-1856.4, -627.2], 4),
  [-1854.8, -628.9] as Vec2,
  [-1854.8, -631.1] as Vec2,
]
const lights = evenly([-1838.1, -609], [-1846.8, -577], 6)
const cars: Vec2[] = [
  [-1875.2, -602.7],
  [-1876.2, -592.8],
  [-1886.4, -601.3],
  [-1886.9, -596.4],
]

export default {
  bounds: [-1966, -689, -1754, -561],
  homes: ['w164348326'],
  ways: [
    'w4195859',
    'w53600490',
    'w164348518',
    'w164368490',
    'w164368499',
    'w164368506',
    'w273317246',
    'w386224964',
    'w293854067',
    'w364368696',
    'w367991409',
    'w367991410',
    // The paving on both sides of the block road covers these two paths.
    'w1575394629',
    'w164368501',
  ],
  trees: [
    // Planes in grilles on both sides of the street, in line with the mapped row to the west.
    [-1869.5, -618.4, 9.4, 7.4, 'Platanus'],
    [-1861, -617.5, 9.8, 7.8, 'Platanus'],
    [-1866.5, -631, 9.2, 7, 'Platanus'],
    [-1874.8, -632, 9.8, 7.6, 'Platanus'],
    [-1893.8, -633, 9.2, 7.2, 'Platanus'],
    [-1903, -635.4, 9.6, 7.4, 'Platanus'],
    // Lawn west of the plaza and the bank to its east.
    [-1864.6, -585.4, 10, 8, 'Platanus'],
    [-1863.3, -593, 9, 7, 'Platanus'],
    [-1828.4, -588.5, 7.5, 7, 'Acer'],
    [-1829.4, -577.6, 8, 7.4, 'Acer'],
    // Young trees behind the bays of the car park.
    [-1870.6, -604.9, 6.6, 4.4],
    [-1871.5, -595.9, 7.1, 4.8],
    [-1889.4, -606.8, 7, 4.6],
    [-1890.3, -597.8, 6.4, 4.2],
    // Lawn beside the old laboratory forecourt.
    [-1779.3, -587.5, 7.5, 7, 'Betula'],
    [-1778.7, -593.4, 7, 6.4, 'Betula'],
  ],
  walls: [
    [
      'medicine-shrubs',
      [
        [-1805.1, -633.4],
        [-1794.7, -674.4],
      ],
      0.8,
      0.9,
    ],
    [
      'beech-north',
      [
        [-1830.85, -639.55],
        [-1818.3, -687.7],
      ],
      0.8,
      1.35,
    ],
    [
      'beech-south',
      [
        [-1833.3, -629.5],
        [-1831.65, -636],
      ],
      0.8,
      1.35,
    ],
    [
      'holly-bank',
      [
        [-1836.2, -611.35],
        [-1824.5, -610.2],
        [-1827.4, -573.6],
        [-1837, -574.7],
      ],
      0.9,
      1.1,
    ],
    [
      'holly-park',
      [
        [-1869, -582.4],
        [-1866.4, -608],
        [-1865.6, -615],
        [-1876, -616.3],
      ],
      0.9,
      1.3,
    ],
    [
      'holly-entrance',
      [
        [-1882.3, -616.4],
        [-1890.7, -617.3],
        [-1896.8, -618.2],
      ],
      0.9,
      1.3,
    ],
    [
      'low-street',
      [
        [-1867.2, -621.55],
        [-1873.4, -622.3],
      ],
      1,
      0.45,
    ],
    [
      'low-sign',
      [
        [-1835.05, -625.3],
        [-1834.15, -628.9],
      ],
      0.55,
      0.4,
    ],
    [
      'bamboo',
      [
        [-1833.4, -625.05],
        [-1832.5, -628.55],
      ],
      0.7,
      1.65,
    ],
    [
      'medicine-shrubs',
      [
        [-1827.2, -627.3],
        [-1811.5, -623.1],
      ],
      1.3,
      1.1,
    ],
    [
      'chain',
      [
        [-1824.5, -610.7],
        [-1824.05, -613.9],
      ],
      0.1,
      0.7,
    ],
    [
      'steps-left',
      [
        [-1829.4, -638.55],
        [-1832.8, -639.35],
      ],
      0.25,
      0.95,
    ],
    [
      'steps-right',
      [
        [-1829.95, -635.95],
        [-1832.7, -636.6],
      ],
      0.25,
      0.95,
    ],
    [
      'bank-rail',
      [
        [-1834.3, -572.85],
        [-1831.8, -572.65],
      ],
      0.08,
      0.95,
    ],
  ],
  solids: [
    ...bollards.map((p, i): [string, Quad, number] => ['bollard-' + i, block(p, 0.16), 1]),
    ...lights.map((p, i): [string, Quad, number] => ['light-' + i, block(p, 0.2), 3.4]),
    ...cars.map((p, i): [string, Quad, number] => ['car-' + i, block(p, 4.3, 1.75, -0.1), 1.45]),
    ['medicine-sign', block([-1833.9, -627.05], 3.8, 0.3, -1.816), 1.6],
    ['steps-sign', block([-1832.75, -634.7], 1, 0.12, -1.816), 2.2],
    ['forum-sign', block([-1851.9, -611.9], 2.6, 0.6, -0.12), 1.2],
    ['table-0', block([-1860.3, -598.6], 1.8, 1.5, 0.4), 0.75],
    ['table-1', block([-1856.9, -606.4], 1.8, 1.5, -0.2), 0.75],
    ['stands-east', block([-1845.1, -587.5], 0.9, 3.4, -0.27), 0.8],
    ['stands-south', block([-1840.9, -574.6], 5.4, 0.8, -0.11), 0.8],
    ['stands-park', block([-1870.6, -585.4], 0.8, 5.4, -0.1), 0.8],
    // Fenced switchgear and the two covered cycle rows behind Physics of Medicine.
    [
      'compound',
      [
        [-1798.4, -621.6],
        [-1798, -625.4],
        [-1788.6, -624.2],
        [-1789, -620.6],
      ],
      2,
    ],
    ['cycles-west', block([-1770.3, -647.5], 2, 9.6, -0.11), 1.9],
    ['cycles-east', block([-1765.3, -646.95], 2, 9.6, -0.11), 1.9],
  ],
} satisfies PlacePlan
