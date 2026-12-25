import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import { arrow, board, bollard, busStop, column, cycle, giveWay, roundel, signal } from '../madingleyFurniture'
import {
  bend,
  beside,
  between,
  blisters,
  dropped,
  kerb as stone,
  landing,
  lip as rise,
  low,
  paint,
  pairs,
  part,
  patch,
  road,
  seg,
  stationsOf,
  strip,
  stripe,
  type Edge,
} from '../madingleyRoad'
import { along, pave } from '../placeParts'
import type { Place } from '../placePainters'
import { thicket, tuft } from '../ruralParts'
import plan, { boards, bollards, giveWays, lamps, paddock, signals, speedSigns, stops } from './plans/madingley'

// Madingley Road from the Lansdowne Road bend to Madingley Rise, with the
// mouth of JJ Thomson Avenue. Kerbs and islands are read from the Environment
// Agency's 1 m terrain of about December 2019, and lanes, the 2015 signalled
// crossing and the avenue islands from OpenStreetMap, May 2025 to August 2026.
// Finishes follow Geograph 7685991 (6 January 2024), 6717841 and 6717838
// (8 December 2017), 5005338 (30 April 2016), 6444792 (17 April 2020) and
// 1254237 (11 April 2009). The nearside hatching, the 30 signs beside the stop
// and the give-way sign on the median were seen in 2016, and the lines and 20
// signs at Conduit Head Road in 2017. Lamp positions, sign wording, the
// uncoloured cycle lane west of the avenue and the corner radii are estimates.
// The layout proposed for 2026 is not shown. Planting west of Conduit Head
// Road is in madingleyWest.ts.

const tar = 'asphalt:#aeaca5',
  redLane = 'asphalt:#c27a6c',
  redPath = 'asphalt:#b99c8d',
  slabs = 'flags:#bdb7a8',
  turf = 'grass:#7d9d58',
  white = 'marking:#dcdacf',
  yellow = 'marking:#d2ae4c',
  timber = 'matte:#4d3f33'

// Kerb lines run west to east.
const north = bend([
  -1963.1, -1035.85, 0, -1950, -1033, 0, -1931.3, -1028.9, 0, -1922, -1026.3, 0, -1912.2, -1021.7, 2.6,
  -1911.45, -1024.4, 0,
])
const northEast = bend([
  -1905.72, -1023, 0, -1906.5, -1020.1, 3, -1888, -1016.5, 0, -1867.2, -1010, 0, -1840, -1002.4, 0, -1820,
  -996.7, 0, -1797.5, -991, 0, -1780, -987, 0, -1765.4, -983.7, 0, -1753, -981.4, 0, -1744, -979.8, 0, -1735.5,
  -978.1, 0, -1722.1, -975.6, 0,
])
const southWest = bend([
  -1964.5, -1027.95, 0, -1950, -1021.9, 0, -1928, -1014.6, 0, -1916.6, -1010.6, 5, -1914.6, -1000.5, 0, -1914.5,
  -991, 0,
])
const south = bend([
  -1910.9, -989, 0, -1908.6, -997.5, 0, -1907.6, -1005, 3.4, -1884.9, -997.3, 0, -1799.8, -967.5, 0, -1785,
  -961.9, 0, -1775, -958.8, 5.5, -1773.7, -952, 0, -1773.2, -948, 0, -1773.5, -936, 0,
])
const southEast = bend([
  -1762.05, -936.5, 0, -1758.2, -949.5, 0, -1755.4, -958.2, 8, -1746, -957.9, 0, -1735, -957.6, 0, -1724.5,
  -957.2, 0,
])
const northKerb = dropped(northEast, seg(-1735.1, -978, -1746.3, -980.2))
const southKerb = dropped(south, seg(-1908, -1001.3, -1774.2, -955.9))
const eastKerb = dropped(southEast, seg(-1757.9, -950.2, -1748.9, -957.9))

// The long median narrows eastward beside the right-turn lane.
const median = bend(
  [
    -1898.5, -1012.6, 0.6, -1888, -1010.3, 0, -1880, -1008, 0, -1870, -1004.6, 0, -1860, -1000.4, 0, -1850,
    -995.9, 0, -1840, -991.7, 0, -1830, -988.1, 0, -1820, -984.9, 0, -1810, -982, 0, -1800, -978.6, 0, -1785,
    -974.2, 0, -1774, -970.7, 0.6, -1773.6, -969.2, 0.6, -1785, -971.1, 0, -1800, -974.9, 0, -1810, -977.6, 0,
    -1820, -980.7, 0, -1830, -983.9, 0, -1840, -987.2, 0, -1850, -990.7, 0, -1860, -994.3, 0, -1870, -997.9, 0,
    -1880, -1001.8, 0, -1888, -1004.8, 0, -1898.2, -1009.6, 0.6,
  ],
  true
)
const turnIsland = bend(
  [
    -1789.4, -980.5, 0.5, -1775, -977.6, 0, -1763.4, -975.6, 0.8, -1763, -973.1, 0.8, -1770, -973.9, 0, -1780,
    -976.7, 0,
  ],
  true
)
const islands: Vec2[][] = [
  median,
  turnIsland,
  // West of Conduit Head Road, and the splitter at the West Hub access
  bend(
    [-1937.5, -1022.9, 0.5, -1930, -1021.8, 0, -1918.5, -1018.7, 1, -1918, -1016.6, 0.8, -1930, -1020, 0],
    true
  ),
  bend([-1912.9, -1009.4, 0.5, -1908, -1007.7, 0.5, -1910.8, -1005.9, 0.5], true),
  // Either side of the staggered crossing. The way through stays level.
  bend(
    [
      -1754.4, -972.9, 0.5, -1745, -972.4, 0, -1738, -971.5, 0.5, -1738.1, -969.5, 0.4, -1746.5, -970.3, 0,
      -1749.6, -971.2, 0, -1754.4, -971.8, 0.5,
    ],
    true
  ),
  bend([-1745.8, -966.8, 0.3, -1734.8, -966, 0.3, -1734.8, -965.1, 0.3, -1745.8, -965.9, 0.3], true),
  bend([-1734.3, -970.8, 0.5, -1728.2, -969.6, 0.9, -1727.2, -965.2, 0.9, -1734.3, -965.1, 0.5], true),
  bend([-1754.2, -968.9, 0.4, -1750.6, -968.3, 0.4, -1750.9, -966.5, 0.4, -1753.2, -966.6, 0.5], true),
  // The avenue mouth, open where the shared crossing passes through.
  bend([-1772.6, -962.6, 0.8, -1767.3, -962.1, 0.8, -1768, -957.2, 0.4, -1769.6, -957.4, 0.4], true),
  bend([-1764, -960.6, 0.4, -1763, -960.6, 0.4, -1762.3, -956, 0.4, -1764.5, -956.3, 0.4], true),
  bend(
    [
      -1766.2, -949.4, 0.4, -1763.2, -949.4, 0.4, -1765.4, -942, 0, -1767.4, -936, 0.7, -1768.6, -936.2, 0.7,
      -1767.9, -942, 0,
    ],
    true
  ),
]

// Lane lines and the hatched wedge where the right-turn lane begins.
const laneLine: Vec2[] = pairs([
  -1846, -1000.7, -1830, -996, -1810, -990.1, -1789.4, -985.3, -1763.4, -979.4, -1740.6, -975.4,
])
const wedge: Vec2[] = pairs([-1848, -997.9, -1830, -992.4, -1810, -986.4, -1800, -984.1, -1789.6, -981.2])
const turnLine: Vec2[] = pairs([-1848, -997.9, -1830, -991.5, -1810, -985.4, -1800, -982, -1789, -979.4])
const corners: Vec2[][] = [
  pairs([
    -1908.6, -999.2, -1906, -999.7, -1900.1, -1000.5, -1893, -998, -1893.5, -1000, -1903.6, -1003.4, -1906.2,
    -1003.3, -1908, -1001.3,
  ]),
  pairs([
    -1914.4, -1000.8, -1914, -1002, -1916.9, -1006.9, -1924.4, -1011.7, -1932, -1014.2, -1931.6, -1015.6,
    -1919.8, -1011.5, -1916, -1007.8,
  ]),
  pairs([
    -1786, -960.2, -1777.3, -955, -1774.6, -953.6, -1773.9, -954.6, -1775.6, -957.7, -1778.5, -959.7, -1786,
    -962,
  ]),
]
// The hedges south of the road face north. A lighter core keeps their form.
const shaded = ['#839f58', '#7a9450', '#8da962']
const northPath = new Set(['w75894526', 'w1113776304'])
const pathAxis: Vec2[] = pairs([
  -1902.8, -1029.35, -1866.9, -1014.7, -1813.9, -996.3, -1765.4, -985.1, -1722, -976.65,
])
const pathWest: Vec2[] = pairs([-1963, -1039.8, -1955.3, -1038.9, -1918.5, -1034.2, -1909.6, -1031.75])

const reversed = (line: Vec2[]) => [...line].reverse()
// The paths are mapped on their own, away from the kerbs, so no pavement is
// raised here. Each kerb stands 4 cm above the road, with the ground behind it
// 2 cm lower.
const kerb = (k: Kit, edge: Edge, side: 1 | -1, closed?: boolean) => stone(k, low(edge, 0.55), side, closed)
const lip = (k: Kit, edge: Edge, ...rest: [side: 1 | -1, out: number, back: number, finish: string]) =>
  rise(k, low(edge, 0.33), ...rest)
/** Turf below every path, but above the verges that Conduit Head Road brings to the corner. */
const bank = -0.0183

function* surfaces(k: Kit) {
  // Both carriageways and every mouth share one surface. Crossing ways from
  // neighbouring places lie 4 mm above it.
  pave(
    k,
    [
      ...north,
      ...northEast,
      [-1723.3, -967.6],
      [-1724.3, -965.2],
      ...reversed(southEast),
      ...reversed(south),
      ...reversed(southWest),
    ],
    road,
    tar
  )
  yield
  terrain(k, () => {
    // Dip under the neighbouring surfaces at the ends of the stretch.
    for (const [x, z, X, Z] of [
      [-1964.5, -1027.95, -1963.1, -1035.85],
      [-1722.1, -975.6, -1723.3, -967.6],
      [-1724.3, -965.2, -1724.5, -957.2],
      [-1762.05, -936.5, -1773.5, -936],
    ])
      strip(k, seg(x, z, X, Z), -1.2, 0, -0.02, road, tar)
    // Trenches and patches, longer than they are wide
    for (const [a, b, r, w] of [
      [[-1885, -1013.2], [-1862, -1005.6], 0, 0.6],
      [[-1858, -1004], [-1812, -989.8], 0.9, 0.45],
      [[-1800, -971.3], [-1768, -966.3], 0, 0.7],
      [[-1746, -961.8], [-1728, -960.4], 0, 0.5],
      [[-1772, -944], [-1771.6, -938], 0, 0.8],
      [[-1845, -986.6], [-1826, -980], 0, 0.55],
    ] as [Vec2, Vec2, number, number][])
      strip(k, [a, b], r - w / 2, r + w / 2, patch + 0.0015, patch + 0.0015, 'asphalt:#8b8a86')
    // Westbound cycle lane, red up to the avenue
    const red = between(southEast, [-1752.6, -957], [-1724.5, -957.2])
    strip(k, red, -1.55, -0.2, patch, patch, redLane)
    stripe(k, red, -1.6, 0.13, white, 1, 1)
    for (const x of [-1727.5, -1741]) cycle(k, x, -958.35, Math.PI / 2 - 0.03)
  })
  yield
}

function* edges(k: Kit) {
  // Both kerbs run out where the flat edges of Conduit Head Road begin.
  const verge = dropped(north)
  verge.lift[verge.lift.length - 1] = northKerb.lift[0] = 0
  terrain(k, () => {
    kerb(k, verge, -1)
    lip(k, verge, -1, 0.45, bank, turf)
    kerb(k, northKerb, -1)
    lip(k, northKerb, -1, 0.42, bank, turf)
  })
  // The bank between the north kerb and the path, then a margin behind it.
  const back = beside(northEast),
    west = beside(north)
  pave(k, [...northEast.map((_, i) => back(i, -0.4)), ...reversed(pathAxis)], bank, turf)
  pave(k, [...north.map((_, i) => west(i, -0.43)), ...reversed(pathWest)], bank, turf)
  terrain(k, () => {
    for (const line of [pathAxis, pathWest]) strip(k, line, -2.2, 0, -0.05, bank, turf)
  })
  yield
  terrain(k, () => {
    kerb(k, southKerb, 1)
    kerb(k, eastKerb, 1)
    const far = dropped(southWest)
    kerb(k, far, 1)
    const run = (e: Edge, a: Vec2, b: Vec2): Edge => {
      const line = between(e.line, a, b)
      return { line, lift: line.map((p) => e.lift[nearestVertex(e.line, p)]) }
    }
    // Footway against the south kerb, with a turf edge behind it
    for (const [e, w] of [
      [run(far, [-1953, -1022.9], [-1914.9, -1003]), 1.9],
      [run(southKerb, [-1908, -1002], [-1774, -954.2]), 1.95],
      [run(eastKerb, [-1758.6, -948.3], [-1724.5, -957.2]), 2.95],
    ] as [Edge, number][]) {
      lip(k, e, 1, w, 0.003, redPath)
      strip(k, e.line, w, w + 0.45, 0.003, -0.05, turf)
    }
    lip(k, run(southKerb, [-1774, -954.2], [-1773.5, -936]), 1, 0.6, -0.044, turf)
    lip(k, run(eastKerb, [-1762.05, -936.5], [-1758.6, -948.3]), 1, 0.6, -0.044, turf)
  })
  yield
  // Paving where the mapped path leaves the kerb at three corners
  for (const ring of corners) pave(k, ring, 0.005, redPath)
  yield
  // Corner lawn between the avenue and the path to the crossing
  pave(
    k,
    [
      [-1759.6, -944.8],
      [-1757.4, -950],
      [-1754.8, -953.2],
      [-1748, -955.3],
      [-1724.6, -954.6],
      [-1724.6, -952.7],
      [-1746, -952.4],
      [-1748.4, -944.8],
    ],
    -0.042,
    turf
  )
  yield
  // The mapped grass leaves a square of bare ground beside the avenue path.
  pave(
    k,
    [
      [-1750.6, -946.1],
      [-1739, -943],
      [-1746.7, -933.2],
      [-1753.6, -933.6],
    ],
    -0.046,
    'grass:#78a556'
  )
  yield
}
function nearestVertex(line: Vec2[], p: Vec2) {
  let best = 0
  line.forEach((q, i) => {
    if (length(p, q) < length(p, line[best])) best = i
  })
  return best
}

function* medians(k: Kit) {
  for (const [i, ring] of islands.entries()) {
    const area = ring.reduce((s, [x, z], j) => {
      const [u, v] = ring[(j + 1) % ring.length]
      return s + x * v - u * z
    }, 0)
    pave(k, ring, 0.018, i < 2 ? slabs : 'pavement:#b5ada0')
    terrain(k, () => kerb(k, { line: ring, lift: ring.map(() => 1) }, area > 0 ? 1 : -1, true))
    yield
  }
  // Weeds in the joints of the unused slabs
  for (let i = 0; i < 90; i++) {
    const x = -1893 + (i / 90) * 116,
      [a, b] = [span(median.slice(0, 22), x), span(median.slice(22), x)]
    const z = a + (b - a) * (0.07 + (((i * 5) % 9) / 9) * 0.9)
    tuft(k, x, z, 0.16 + ((i * 3) % 5) * 0.035, ['#8b9557', '#75803f', '#9a9a63'][i % 3])
  }
  yield
}
/** Height on the map of a line that runs broadly east and west. */
function span(line: Vec2[], x: number) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]]
    if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0])
      return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1])
  }
  return line[line.length >> 1][1]
}

function* markings(k: Kit) {
  terrain(k, () => {
    for (const [line, side] of [
      [north, 1],
      [northEast, 1],
      [southWest, -1],
      [south, -1],
      [southEast, -1],
    ] as [Vec2[], number][])
      for (const r of [0.31, 0.47]) stripe(k, line, side * r, 0.06, yellow)
  })
  yield
  terrain(k, () => {
    stripe(k, laneLine, 0, 0.1, white, 2, 4)
    // Hatching keeps one lane until the bus stop.
    const bay = between(northEast, [-1896, -1018.1], [-1846, -1004.1]),
      end = stationsOf(bay).at(-1)! - 0.2,
      bars = Math.round(end / 2.2),
      step = end / bars
    const at = (i: number, r: number) => beside(part(bay, i * step, i * step + 0.2))(0, r)
    const wide = Array.from({ length: bars + 1 }, (_, i) =>
      Math.min(2.6, 0.7 + (i * step) / 4, 0.7 + ((bars - i) * step) / 3.5)
    )
    stripe(
      k,
      wide.map((r, i) => at(i, r)),
      0,
      0.12,
      white
    )
    for (let i = 1; i < bars; i++) stripe(k, [at(i, 0.62), at(i, wide[i] - 0.05)], 0, 0.12, white)
    // Lanes run on through the gap in the median at Conduit Head Road.
    stripe(k, seg(-1898.9, -1009.6, -1917.6, -1016.3), 0, 0.12, white, 1.6, 1)
    stripe(k, seg(-1899, -1012.9, -1918, -1018.9), 0, 0.12, white, 1.6, 1)
    stripe(k, seg(-1938.6, -1023.2, -1963.2, -1031.7), 0, 0.12, white, 4, 2)
    // The mouth of the West Hub access, and the end of its slip lane
    stripe(k, seg(-1921.5, -1013, -1901, -1006.1), 0, 0.15, white, 0.6, 0.5)
    for (const r of [0, 0.5])
      stripe(k, seg(-1900.9 + r, -1005.7, -1899.9 + r, -1003), 0, 0.22, white, 0.6, 0.35)
    stripe(k, wedge, 0, 0.12, white)
    stripe(k, turnLine, 0, 0.12, white)
    for (let x = -1822; x < -1790; x += 2.6) {
      const a = span(wedge, x) + 0.15,
        b = span(turnLine, x + 0.8) - 0.15
      if (b - a > 0.25)
        strip(
          k,
          [
            [x, a],
            [x + 0.8, b],
          ],
          -0.08,
          0.08,
          paint,
          paint,
          white
        )
    }
    // East of the crossing, and the single westbound lane beyond the avenue
    stripe(k, seg(-1732.5, -974.1, -1722.4, -971.6), 0, 0.1, white, 2, 2)
    stripe(k, seg(-1738.4, -961.7, -1724.5, -961.1), 0, 0.1, white, 2, 2)
    stripe(k, seg(-1746.4, -962, -1756, -962.6), 0, 0.1, white, 2, 2)
    stripe(k, between(south, [-1896, -1001.1], [-1783, -961.4]), -1.6, 0.1, white, 2, 2)
    // Give way from the West Hub and from both arms of the avenue
    for (const r of [0, 0.3]) {
      stripe(k, seg(-1917.6, -1010 + r, -1912.6, -1008.3 + r), 0, 0.14, white, 0.6, 0.3)
      stripe(k, seg(-1776.6, -964.1 + r, -1773, -962.3 + r), 0, 0.14, white, 0.6, 0.3)
      stripe(k, seg(-1767.2, -962.9 + r, -1764.2, -962.6 + r), 0, 0.14, white, 0.6, 0.3)
    }
    // Avenue lanes converge on the two exits.
    stripe(
      k,
      [
        [-1771.2, -936.5],
        [-1770.3, -945],
        [-1769.4, -953.3],
      ],
      0,
      0.1,
      white
    )
    stripe(
      k,
      [
        [-1768.9, -937],
        [-1768.2, -942],
        [-1766.6, -949.2],
      ],
      0,
      0.1,
      white
    )
    stripe(
      k,
      [
        [-1766.8, -937],
        [-1765.1, -942],
        [-1762.9, -949.2],
      ],
      0,
      0.1,
      white
    )
    arrow(k, -1772, -947, 0, -1)
    arrow(k, -1768.6, -947, 0.2, 1)
    // Eastbound: left to Madingley Rise, ahead, and right to the avenue
    for (const [x, near, far, turn] of [
      [-1806, 1.9, 1.7, 1],
      [-1779, 2.2, 2.2, 1],
    ] as const) {
      arrow(k, x, span(laneLine, x) - near, -1.79, -1)
      arrow(k, x, span(laneLine, x) + far, -1.79, 0)
      arrow(k, x + 1, x < -1790 ? span(turnLine, x) + 1.7 : -974.3, -1.86, turn)
    }
    // Westbound: left to the avenue, and ahead
    arrow(k, -1730.5, -960.35, 1.62, -1)
    arrow(k, -1730.5, -963, 1.62, 0)
  })
  yield
  terrain(k, () => {
    // Stop lines, the cycle box, and studs beside both crossings
    const bar = (a: Vec2, b: Vec2, w = 0.2) => strip(k, [a, b], -w / 2, w / 2, paint, paint, white)
    bar([-1740.6, -978.8], [-1740.3, -972.2], 0.25)
    bar([-1738.2, -959.4], [-1738.4, -965.1], 0.25)
    bar([-1743.4, -959.6], [-1743.6, -965.5], 0.25)
    strip(k, seg(-1741, -959.5, -1741.2, -965.4), -2.2, 2.2, road + 0.004, road + 0.004, redLane)
    cycle(k, -1741.1, -962.3, Math.PI / 2)
    for (const [a, b] of [
      seg(-1737.1, -977.9, -1737.9, -971.9),
      seg(-1733.5, -977.2, -1734.4, -971.2),
      seg(-1746.6, -958.2, -1746.1, -965.7),
      seg(-1750.6, -958.4, -1750.2, -966.2),
    ] as [Vec2, Vec2][])
      stripe(k, [a, b], 0, 0.12, white, 0.12, 0.4)
    // Zigzags on the approach side of each crossing
    const zigzag = (line: Vec2[], offset: number) => {
      const n = Math.round(stationsOf(line).at(-1)! / 2)
      const points = part(
        line,
        0,
        Infinity,
        Array.from({ length: n }, (_, i) => i * 2)
      )
      const at = beside(points)
      points.slice(1).forEach((_, i) => {
        const a = at(i, offset + (i % 2 ? 0.18 : -0.18)),
          b = at(i + 1, offset + (i % 2 ? 0.18 : -0.18))
        strip(k, [a, b], -0.05, 0.05, paint + 0.002, paint + 0.002, white)
      })
    }
    zigzag(between(northEast, [-1757, -982], [-1742, -979.4]), 0.85)
    zigzag(between(laneLine, [-1757, -978.4], [-1742, -975.6]), 0)
    zigzag(seg(-1752, -973.4, -1742, -972.7), -0.35)
    // Blister paving at every crossing. The refuges are level with the road.
    const buff = 'tactile:#c9bfa9'
    landing(k, northEast, [-1735.1, -978], -0.8)
    landing(k, southEast, [-1748.9, -957.9], 1.2)
    blisters(k, [-1737.8, -971.2], [-1734.6, -970.6], 0.8)
    blisters(k, [-1749.8, -966.9], [-1746.2, -966.6], -0.8)
    landing(k, south, [-1774.2, -955.9], 0.8, buff)
    landing(k, southEast, [-1757.9, -950.2], 0.8, buff)
    // On to the paved path beside the avenue
    strip(k, seg(-1758.46, -948.6, -1757.47, -952), 2.9, 4.75, 0.005, -0.005, redPath)
    for (const [a, b] of [
      seg(-1769.6, -956.7, -1769.3, -954),
      seg(-1764.7, -955.8, -1765.2, -953.2),
      seg(-1762.4, -952, -1762.9, -950),
    ])
      blisters(k, a, b, 0.6, buff)
    // Gullies
    for (const [line, side] of [
      [northEast, 0.22],
      [south, -0.22],
    ] as [Vec2[], number][]) {
      const end = stationsOf(line).at(-1)!
      for (let s = 24; s < end - 8; s += 27)
        strip(
          k,
          part(line, s, s + 0.45),
          side - 0.19,
          side + 0.19,
          paint - 0.001,
          paint - 0.001,
          'marking:#4b4a47'
        )
    }
  })
  yield
}

const place: Place = {
  *paint(k) {
    yield* surfaces(k)
    yield* edges(k)
    yield* medians(k)
    yield* markings(k)
    terrain(k, () => {
      for (const p of lamps) column(k, ...p)
      for (const p of bollards) bollard(k, ...p)
      for (const p of signals) signal(k, ...p)
      for (const p of speedSigns) roundel(k, ...p)
      for (const p of giveWays) giveWay(k, ...p)
      for (const p of stops) busStop(k, ...p)
      // Bus boarding pad across the north verge
      strip(k, seg(-1839.5, -1002.5, -1833, -1000.7), -1.6, -0.1, 0.004, 0.018, tar)
      const [field, island] = boards
      board(k, [field[0], field[1]], field[2], {
        w: 1.9,
        h: 0.95,
        foot: 0.7,
        back: '#1f4e96',
        lines: [
          ['UNIVERSITY OF', 0.24],
          ['CAMBRIDGE', 0.24],
          ['West Cambridge', 0.3],
        ],
      })
      board(k, [island[0], island[1]], island[2], {
        w: 1.6,
        h: 0.66,
        foot: 0.6,
        back: '#1f4e96',
        lines: [
          ['West Cambridge', 0.27],
          ['\u2192', 0.28],
        ],
      })
      board(
        k,
        [-1914.3, -1025.6],
        -0.27,
        { w: 1.5, h: 0.24, foot: 0.4, back: '#efeee8', lines: [['CONDUIT HEAD ROAD', 0.17]] },
        '#17191a'
      )
      board(
        k,
        [-1779.4, -952.8],
        2.8,
        { w: 1.5, h: 0.3, foot: 0.4, back: '#efeee8', lines: [['JJ THOMSON AVENUE', 0.2]] },
        '#17191a'
      )
    })
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name === 'rail') continue
      // Leaves face the right of each line, which is the path. The belt has
      // fewer, because it stands behind the fence.
      const run = line as Vec2[]
      if (name.startsWith('clipped'))
        thicket(k, run, depth, height, { core: shaded, rough: 0.05, sprays: 8, size: 0.45 })
      else if (name === 'wild-belt') thicket(k, run, depth, height, { core: shaded, sprays: 4.5, size: 0.8 })
      else thicket(k, run, depth, height, { sprays: /garden|corner/.test(name) ? 8 : 6, size: 0.8 })
      yield
    }
    along(k, paddock, 1.8, (size, _, last) => {
      for (const y of [0.42, 0.78, 1.14]) k.box(0, y, 0, size + 0.02, 0.1, 0.04, timber)
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.55, -0.06, 0.1, 1.4, 0.09, timber)
    })
  },
  // Only the north path follows its mapped line. Beyond this stretch it keeps
  // the width that the map gives it.
  ribbon(k, f, index, { point, d }) {
    if (!northPath.has(f.id)) return
    const [a, b] = [f.points[index], f.points[index + 1]]
    const slim = (x: number) => x > -1956 && x < -1716
    const ends = [a, b].map(([x]) => slim(x))
    const band = (t: number, u: number, l: number, r: number, finish: string, y: number) => {
      k.tri(point(t, -l, y), point(t, l, y), point(u, r, y), finish)
      k.tri(point(t, -l, y), point(u, r, y), point(u, -r, y), finish)
    }
    const wide = 1.45,
      narrow = 0.875,
      grey = 'asphalt:#c6c1b7'
    if (!ends[0] && !ends[1]) return band(0, 1, wide, wide, grey, -0.017)
    const taper = 5 / d
    const from = ends[0] ? 0 : 1 - taper,
      to = ends[1] ? 1 : 1 - taper
    if (!ends[0]) {
      band(0, from, wide, wide, grey, -0.017)
      band(from, 1, wide, narrow, redPath, -0.012)
    } else {
      band(0, to, narrow, narrow, redPath, -0.012)
      if (!ends[1]) band(to, 1, narrow, wide, redPath, -0.012)
    }
  },
}
export default place
