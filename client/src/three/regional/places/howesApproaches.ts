import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The mouths follow the surveyed street edges and the gates in w31476850,
// w126289952, w1547981201 and w4076073. The turns in between are estimates.
// Keep the joins underneath both the existing paving and the public ways.
const gravel: Vec2[][] = [
  // Huntingdon Road, w161653011. The two drive mouths are on opposite sides of
  // the pair.
  [
    [-1369.77, -1870.65],
    [-1367.85, -1868.75],
    [-1368.31, -1868.28],
    [-1370.39, -1870.02],
  ],
  // The right door has a longer path than its adjoining drive.
  [
    [-1359.57, -1862.07],
    [-1358.86, -1861.37],
    [-1359.37, -1860.86],
    [-1360.14, -1861.49],
  ],
  // The left drive and right path of w161653206 meet the next straight.
  [
    [-1399.27, -1894.42],
    [-1397.31, -1892.57],
    [-1397.71, -1892.14],
    [-1399.85, -1893.8],
  ],
  [
    [-1391.04, -1887.86],
    [-1390.31, -1887.17],
    [-1390.73, -1886.72],
    [-1391.53, -1887.34],
  ],
  // Side drive beside w161653277.
  [
    [-1412.77, -1905.15],
    [-1410.92, -1903.19],
    [-1411.37, -1902.75],
    [-1413.53, -1904.43],
  ],
  // Woodlark Road at Sherlock Road. The longer arm from w162037881 stays
  // outside the garden wall of w162037878. The two short arms meet the side
  // drives of w162037870 and w162037882.
  [
    [-1116.95, -1806.58],
    [-1116.43, -1809.57],
    [-1114.07, -1809.74],
    [-1107.54, -1816.86],
    [-1107.55, -1817.38],
    [-1105.74, -1819.4],
    [-1104.02, -1819.17],
    [-1102.28, -1821.23],
    [-1102.05, -1821.1],
    [-1098.94, -1817.32],
    [-1101.32, -1814.55],
    [-1103.41, -1816.34],
    [-1104.99, -1816],
    [-1112.26, -1807.54],
    [-1113.86, -1806.52],
  ],
]

const blocks: Vec2[][] = [
  // Five Acres. A joint entrance from Observatory Way beside the garage of
  // w1547981197 turns to the parking space at w1547981198.
  [
    [-1473.29, -1782.33],
    [-1465.91, -1776.27],
    [-1467.82, -1774.61],
    [-1472.76, -1774.9],
    [-1472.42, -1779.62],
  ],
  // Wedgewood Avenue. The gate of w1564407099 meets the rounded pavement.
  [
    [-1145.58, -1880.96],
    [-1146.27, -1880.2],
    [-1147.37, -1882.55],
    [-1146.02, -1882.52],
  ],
  // The two houses at the turn off Wallace Way, w1564410228 and w1564410229,
  // face opposite sides of the service road.
  [
    [-1176.66, -1830.47],
    [-1178.93, -1832.44],
    [-1177.63, -1834.03],
    [-1176.08, -1834.52],
    [-1176.51, -1830.6],
  ],
  [
    [-1166.35, -1836.04],
    [-1164.08, -1834.08],
    [-1166, -1832.22],
    [-1172.91, -1832.78],
    [-1172.53, -1835.82],
    [-1167.6, -1835.34],
  ],
]

export default {
  *paint(k) {
    for (const ring of gravel) {
      pave(k, ring, -0.032, 'aggregate:#cdb892')
      yield
    }
    for (const ring of blocks) {
      pave(k, ring, -0.032, 'herringbone:#b9a493')
      yield
    }
  },
} satisfies Place
