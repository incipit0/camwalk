import { rigid, type Kit } from '../../kit'
import { hipped, on } from '../groveParts'
import type { Place } from '../placePainters'
import { hedge, shrub } from '../placeParts'
import { hedges } from './plans/goughGardens'

// See the plan for the hedge and shrub evidence. The houses, garage
// walls and drives are in w3997858. Taller crowns are separate trees.
const dark = '#345731'
const warm = '#647939'
const light = '#809249'
const copper = '#804737'

const shrubs: [x: number, z: number, height: number, tint: string][] = [
  // w176193845
  [-1543.69, 455.21, 1.55, dark],
  [-1542.7, 455.45, 1.87, warm],
  [-1541.41, 456.18, 0.96, light],
  // w176193792
  [-1505.63, 463.36, 1.17, dark],
  [-1503.34, 463.35, 1.81, warm],
  [-1503.48, 461.83, 1.04, light],
  // w176193853
  [-1500.04, 457.92, 1.54, light],
  [-1500.24, 459.17, 1.83, warm],
  [-1501.24, 463.91, 1.77, dark],
  [-1500.67, 463.11, 1.27, warm],
  [-1497.15, 464.83, 2.22, copper],
  [-1496.51, 463.98, 1.28, light],
  [-1497.85, 463.14, 1.28, warm],
  [-1493.84, 466.04, 0.44, light],
  [-1493.73, 465.42, 0.46, dark],
  // w176193855
  [-1475.72, 468.41, 1.79, dark],
  [-1474.49, 468.55, 1.18, warm],
  [-1471.66, 468.52, 0.91, light],
  [-1470.59, 467.66, 1.55, light],
  [-1470.46, 466.13, 1.89, dark],
  [-1470.44, 464.01, 2.14, warm],
  [-1469.56, 462.91, 1.14, copper],
  // w176193839
  [-1458.43, 466.1, 0.93, warm],
  [-1453.62, 463.97, 1.57, light],
  [-1452.21, 457.57, 1.67, dark],
  [-1451.89, 456.47, 1.89, warm],
  // w176193833
  [-1439.61, 453.56, 1.91, warm],
  [-1434.93, 449.42, 2.31, dark],
  [-1433.34, 447.84, 2.13, copper],
  [-1434.74, 446.49, 1.54, warm],
  // w176193851
  [-1418.56, 442.88, 1.47, dark],
  [-1417.25, 443.11, 0.93, light],
  // w176193826
  [-1403.53, 440.02, 1.83, warm],
  [-1401.91, 440.52, 2.04, dark],
  [-1400.45, 440.61, 1.24, light],
  [-1403.84, 437.79, 1.08, light],
  [-1399.62, 438.37, 1.25, copper],
  // w176193850
  [-1385.59, 442.92, 1.37, warm],
  [-1383.73, 442.85, 2.08, dark],
  [-1382.55, 443.76, 1.11, light],
  // w176193824
  [-1369.38, 447.67, 1.03, warm],
  [-1370.18, 447.94, 0.72, light],
  [-1368.5, 448.18, 0.94, dark],
  // w176193843
  [-1352.3, 449.35, 1.73, dark],
  [-1351.48, 448, 1.01, warm],
  [-1353.06, 445.33, 0.96, light],
  // w176195881
  [-1538.3, 482.17, 1.87, warm],
  [-1538.96, 481.07, 1.04, light],
  [-1539.49, 478.04, 1.38, dark],
  // w176195872
  [-1505.6, 482.86, 1.02, dark],
  [-1506.84, 483.48, 1.46, warm],
  // w176195846
  [-1483.69, 486.7, 1.96, dark],
  [-1484.28, 488.52, 1.64, warm],
  [-1484.88, 486.03, 1.53, light],
  [-1486.14, 486.24, 0.94, warm],
  [-1487.56, 485.39, 0.75, light],
  [-1488.19, 487.53, 1.32, dark],
  [-1488.92, 486.88, 1.13, warm],
  // w176195887
  [-1473.24, 487.73, 1.04, light],
  [-1479.4, 486.64, 1.23, dark],
  [-1473.58, 491.25, 1.1, warm],
  // w176195873
  [-1455.78, 486.37, 1.34, warm],
  [-1456.47, 487.03, 0.85, light],
  [-1462.75, 487.18, 0.84, dark],
  // w176195876
  [-1449.09, 483.4, 1.52, dark],
  [-1450.01, 484.27, 1.38, warm],
  [-1448.84, 484.95, 0.94, light],
  // w176195852
  [-1429.19, 475.64, 1.14, light],
  [-1429.34, 474.65, 1.49, dark],
  // w176195861
  [-1386.41, 463.76, 1.13, warm],
  [-1387.69, 463.88, 1.37, light],
  [-1388.85, 463.6, 0.83, dark],
  // w176195851
  [-1359.52, 468.28, 1.09, warm],
  [-1358.84, 469.17, 0.86, light],
  // w176195839
  [-1355.36, 469.58, 1.15, dark],
  [-1354.18, 469.59, 0.78, light],
]

// w176195846 and w176195872. The garage front turns very slightly at
// the central pier. One low hip spans both ceilings, with a flat tail
// behind the western half. The 2019 profile rises from about 2.5 m to
// 3.7 m. Fascia and tile colours estimated from the April 2026 view.
function garageRoof(k: Kit) {
  rigid(k, k.ground(-1496.85, 489.5), () => {
    on(k, [-1492.6, 487], [-1499.6, 486], (width) => {
      hipped(k, [0.03, -7.42, width + 0.04, 0.06], [2.57, 3.72], 'slate:#64594e', {
        over: 0.32,
        ends: [3.15, 3.05],
        trim: '#e9e8df',
        gutter: '#c8c7bc',
      })
    })
  })
}

export default {
  *paint(k) {
    garageRoof(k)
    yield
    for (const [, line, depth, high, tint] of hedges) {
      hedge(k, line, high, depth, tint)
      yield
    }
    for (const [x, z, high, tint] of shrubs) {
      shrub(k, x, z, high, tint)
      yield
    }
  },
} satisfies Place
