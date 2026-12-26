import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { along, cycleStand, pave, shrub } from '../placeParts'
import { racks } from './plans/cropScienceGarden'

// Crop Science Centre, 93 Lawrence Weaver Road. The landscaped approach
// is visible in the 3 February 2020 opening photograph. Tie the two
// lawns and paving to the mapped paths and walls. Materials, beds and
// extent of visitor parking are estimates. The service road stays private.
// https://www.farminguk.com/news/niab-opens-new-hq-after-25m-transformation_54908.html
// https://democracy.cambridge.gov.uk/documents/s42001/172111FUL%20-%20Report.pdf
const beds: Vec2[][] = [
  [
    [-1469.61, -2247],
    [-1469.84, -2243.38],
    [-1476.2, -2236.42],
    [-1479.35, -2234.82],
  ],
  [
    [-1446.72, -2229.42],
    [-1451.42, -2235.76],
    [-1452.32, -2240.01],
    [-1443.38, -2229.88],
  ],
  [
    [-1466.63, -2246.9],
    [-1465.04, -2245.04],
    [-1465.12, -2241.38],
    [-1467.89, -2240.78],
    [-1469.21, -2244.57],
  ],
]
const garden: Place = {
  *paint(k) {
    pave(
      k,
      [
        [-1466.9, -2252.5],
        [-1452, -2240.9],
        [-1442, -2253.8],
        [-1427.7, -2242.8],
        [-1435.25, -2232.93],
        [-1434.67, -2224.88],
        [-1472.79, -2220.84],
        [-1484.54, -2229.59],
      ],
      -0.038,
      'grass:#84a659'
    )
    pave(
      k,
      [
        [-1427.48, -2259.83],
        [-1402.89, -2291.38],
        [-1395.48, -2285.61],
        [-1405.1, -2272.82],
        [-1417.28, -2253.16],
      ],
      -0.038,
      'grass:#8da35c'
    )
    yield
    pave(
      k,
      [
        [-1464.88, -2251.18],
        [-1452.97, -2241.91],
        [-1456.47, -2237.41],
        [-1460.13, -2237.6],
        [-1464.47, -2240.97],
        [-1467.01, -2246.5],
        [-1467.16, -2248.26],
      ],
      -0.019,
      'pavers:#c1bcb2'
    )
    along(k, racks, 6, (w) => {
      for (let i = 0; i < 5; i++) cycleStand(k, (i / 4 - 0.5) * (w - 0.06), 0, 'metal:#858a8a')
    })
    yield
    for (const bed of beds) pave(k, bed, -0.034, 'aggregate:#756955')
    // Loose groups of low shrubs leave the glazed frontage in view.
    for (const [x, z, h] of [
      [-1470.3, -2244.53, 0.78],
      [-1471.1, -2243.33, 0.66],
      [-1471.92, -2242.65, 0.91],
      [-1472.64, -2241.97, 0.72],
      [-1473.46, -2240.89, 0.8],
      [-1474.18, -2239.9, 0.61],
      [-1475.08, -2239.01, 0.73],
      [-1475.95, -2238.2, 0.78],
      [-1450.85, -2236.7, 0.64],
      [-1450.19, -2235.87, 0.74],
      [-1449.76, -2235.1, 0.86],
      [-1448.95, -2234.57, 0.6],
      [-1448.65, -2233.77, 0.65],
      [-1447.95, -2232.71, 0.89],
      [-1447.25, -2231.98, 0.65],
      [-1446.8, -2231.11, 0.72],
      [-1466.95, -2245.84, 0.64],
      [-1466.25, -2245.12, 0.71],
      [-1467.59, -2244.21, 0.86],
      [-1466.37, -2243.97, 0.79],
      [-1465.76, -2243.22, 0.9],
      [-1467.39, -2242.69, 0.72],
      [-1466.16, -2242.18, 0.77],
      [-1467.96, -2243.64, 0.55],
    ]) {
      shrub(k, x, z, h, h > 0.78 ? '#617e4f' : '#758c54')
      yield
    }
  },
}
export default garden
