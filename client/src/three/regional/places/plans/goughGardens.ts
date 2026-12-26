import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Gough Way, from the triangular green eastwards along w3997858.
// The April 2026 view shows deep, uneven hedges, particularly on
// the north side of the street, with open drives and grass verges.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=nJmRoyIK5Agj7Ze3CAe35Q&heading=100.27
// Follow bands of raised last returns in the EA 1 m survey, TL4055,
// flown on 11 December 2019, around the mapped houses and footways.
// These are estimates. The survey cannot separate all the bushes,
// trees, parked cars and fences. Colours and trimming are conjectural.
// https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178
// https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc
const dark = '#365733'
const green = '#4a6e3d'
const olive = '#587341'
const bronze = '#72663f'

export const hedges: [site: string, line: Vec2[], depth: number, high: number, tint: string][] = [
  // North side, around the cycleway w3997843. The front of w176193853
  // loops back round the crown at the gate.
  [
    'w176193845-verge',
    [
      [-1543.71, 456.27],
      [-1542.48, 456.66],
      [-1540.97, 456.98],
    ],
    0.73,
    1.45,
    green,
  ],
  [
    'w176193792-entry',
    [
      [-1507.03, 463.84],
      [-1504.86, 464.33],
      [-1503.05, 464.59],
    ],
    0.72,
    1.37,
    olive,
  ],
  [
    'w176193853-west',
    [
      [-1500.17, 454.66],
      [-1501.06, 459.33],
      [-1501.48, 460.68],
    ],
    0.87,
    2.23,
    dark,
  ],
  [
    'w176193853-gate',
    [
      [-1502.36, 464.69],
      [-1501.1, 464.87],
      [-1500.55, 464.52],
      [-1500.17, 463.61],
      [-1498.93, 463.16],
      [-1497.75, 464.03],
      [-1497.63, 465.13],
      [-1497.27, 465.51],
      [-1496.13, 465.74],
    ],
    0.86,
    1.94,
    green,
  ],
  [
    'w176193853-cycle',
    [
      [-1486.79, 461.78],
      [-1487.2, 464.23],
      [-1487.81, 467.38],
    ],
    0.6,
    1.69,
    dark,
  ],
  [
    'w176193855-bend',
    [
      [-1476.72, 468.9],
      [-1475.22, 468.93],
      [-1473.14, 468.94],
    ],
    0.84,
    1.81,
    olive,
  ],
  [
    'w176193855-verge',
    [
      [-1473.02, 468.95],
      [-1470.51, 468.95],
      [-1470.2, 468.92],
    ],
    0.7,
    1.18,
    green,
  ],
  [
    'w176193855-return',
    [
      [-1469.92, 468.58],
      [-1469.56, 465.8],
      [-1468.93, 461.76],
      [-1468.36, 458.49],
    ],
    0.73,
    1.82,
    dark,
  ],
  // The bend and the last four detached houses before the sports field.
  [
    'w176193839-lawn',
    [
      [-1460.31, 467.63],
      [-1458.31, 467],
      [-1454.9, 465.96],
      [-1453.26, 465.16],
    ],
    0.91,
    1.37,
    green,
  ],
  [
    'w176193839-return',
    [
      [-1452.27, 464.87],
      [-1451.1, 458.47],
      [-1450.28, 452.93],
      [-1449.92, 450.51],
    ],
    0.69,
    1.48,
    bronze,
  ],
  [
    'w176193833-gate',
    [
      [-1441.51, 456.43],
      [-1440.16, 455.52],
      [-1437.76, 453.98],
      [-1434.7, 451.25],
    ],
    0.85,
    1.6,
    dark,
  ],
  [
    'w176193851-end',
    [
      [-1419.64, 444.09],
      [-1417.76, 443.89],
      [-1416.44, 443.7],
    ],
    0.77,
    1.23,
    green,
  ],
  [
    'w176193826-gate',
    [
      [-1404.83, 441.88],
      [-1402.27, 442.2],
      [-1399.78, 442.21],
    ],
    0.79,
    1.52,
    olive,
  ],
  [
    'w176193850-walk',
    [
      [-1387, 443.96],
      [-1383.82, 444.5],
      [-1382.23, 444.63],
    ],
    0.75,
    1.3,
    dark,
  ],
  [
    'w176193843-verge',
    [
      [-1353.94, 450.18],
      [-1351.77, 450.63],
      [-1351.27, 450.23],
      [-1350.88, 448.51],
    ],
    0.72,
    1.21,
    olive,
  ],
  // South side, leaving the entrances to the linked garages open.
  [
    'w176195881-return',
    [
      [-1541.96, 484.42],
      [-1541.53, 480.34],
      [-1540.98, 477.07],
    ],
    0.81,
    1.93,
    green,
  ],
  [
    'w176195872-west',
    [
      [-1508.41, 485.92],
      [-1508.12, 483.49],
      [-1507.96, 482.13],
    ],
    0.77,
    1.69,
    olive,
  ],
  [
    'w176195846-wall',
    [
      [-1482.67, 490.61],
      [-1482.25, 487.15],
      [-1482.32, 485.93],
      [-1483.34, 485.47],
    ],
    1.17,
    2.63,
    dark,
  ],
  [
    'w176195846-walk',
    [
      [-1483.47, 485.47],
      [-1484.8, 485.3],
      [-1486.62, 485.03],
    ],
    0.86,
    1.62,
    olive,
  ],
  [
    'w176195887-front',
    [
      [-1473.67, 486.54],
      [-1477.58, 485.88],
      [-1479.83, 485.72],
      [-1480.23, 485.99],
      [-1480.91, 489.91],
    ],
    0.66,
    1.02,
    green,
  ],
  [
    'w176195873-turn',
    [
      [-1455.48, 485.07],
      [-1457.46, 485.6],
      [-1459.42, 486],
    ],
    0.69,
    1.19,
    olive,
  ],
  [
    'w176195876-side',
    [
      [-1451.47, 486.15],
      [-1452.04, 483.49],
    ],
    0.65,
    1.3,
    green,
  ],
  [
    'w176195861-path',
    [
      [-1384.85, 462.18],
      [-1385.65, 462.6],
      [-1387.15, 462.77],
      [-1389.36, 462.36],
    ],
    0.72,
    1.13,
    green,
  ],
  [
    'w176195851-corner',
    [
      [-1358.3, 470.25],
      [-1358, 467.73],
      [-1359.03, 467.52],
    ],
    0.64,
    1.44,
    olive,
  ],
]

export default {
  bounds: [-1545, 437, -1350, 495],
  walls: hedges.map(([site, line, depth, high]): [string, Vec2[], number, number] => [site, line, depth, high]),
} satisfies PlacePlan
