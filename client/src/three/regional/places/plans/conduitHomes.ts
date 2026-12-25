import type { PlacePlan } from '../../places'

// Walls and hedges that belong to one garden each. The first word of a wall
// names its finish in ../conduitHomes.ts. The lane has its own plan.
export default {
  bounds: [-1902, -1355, -1806, -1232],
  homes: ['w176206703', 'w176206711', 'w176206719', 'w176206695', 'w176206714', 'w176206693'],
  trees: [[-1824, -1284.6, 6.5, 7, 'Magnolia']],
  walls: [
    // Conduit Rise stands behind a tall painted wall with one gateway.
    [
      'painted-lane',
      [
        [-1891.5, -1330.2],
        [-1880.1, -1342.9],
      ],
      0.3,
      2.2,
    ],
    [
      'painted-turn',
      [
        [-1877.6, -1345.7],
        [-1870.7, -1352.3],
        [-1877, -1354.7],
      ],
      0.3,
      2.2,
    ],
    // Clement's End.
    [
      'beech-front',
      [
        [-1861.6, -1343.6],
        [-1869.3, -1335],
      ],
      0.9,
      1.6,
    ],
    [
      'beech-corner',
      [
        [-1870.2, -1333.9],
        [-1874.9, -1328.7],
      ],
      0.9,
      1.6,
    ],
    // Spring House, beside the drive and across the north-east side of its court.
    [
      'clipped-studio',
      [
        [-1857.1, -1269.3],
        [-1859.4, -1266.5],
      ],
      0.8,
      1.5,
    ],
    [
      'beech-court',
      [
        [-1846.1, -1278.2],
        [-1841.1, -1273.2],
      ],
      1.3,
      3.4,
    ],
  ],
  solids: [
    // Drawn by the painter, because shared trees branch above head height.
    [
      'apple',
      [
        [-1835.15, -1256.55],
        [-1834.85, -1256.55],
        [-1834.85, -1256.25],
        [-1835.15, -1256.25],
      ],
      1.6,
    ],
    // Conduit Head stands forward of its mapped outline beside the west arm.
    [
      'range-719',
      [
        [-1821, -1293.2],
        [-1819.5, -1292.1],
        [-1818.2, -1293.9],
        [-1819.7, -1295],
      ],
      5,
    ],
    [
      'porch-695',
      [
        [-1870.6, -1291.4],
        [-1868.1, -1289.1],
        [-1869.6, -1287.5],
        [-1872.1, -1289.8],
      ],
      2.8,
    ],
    [
      'pier',
      [
        [-1857.1, -1269.9],
        [-1856.5, -1269.9],
        [-1856.5, -1269.3],
        [-1857.1, -1269.3],
      ],
      1.4,
    ],
    [
      'lantern',
      [
        [-1828.5, -1287],
        [-1828, -1287],
        [-1828, -1286.5],
        [-1828.5, -1286.5],
      ],
      1.5,
    ],
  ],
} satisfies PlacePlan
