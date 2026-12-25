import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Railings with a young hedge behind. The street lies to the right of each line. */
export const rails: Vec2[][] = [
  // West side, from the pumping station to the junction house.
  [
    [-1857.8, -2010.2],
    [-1836.6, -2037.6],
    [-1827.2, -2052.6],
    [-1825.6, -2056.1],
    [-1821.2, -2064.5],
    [-1814.5, -2073.1],
    [-1797.1, -2085.3],
    [-1789.3, -2092.5],
    [-1779.2, -2103.8],
    [-1770.9, -2116.4],
    [-1766.3, -2125.5],
    [-1762.5, -2134.8],
    [-1761.1, -2141.9],
    [-1761.6, -2150.6],
  ],
  // Playing field side, from Huntingdon Road to the gravel path.
  [
    [-1696, -2109],
    [-1705.8, -2108.2],
    [-1719, -2111.2],
    [-1724.6, -2111.2],
    [-1732, -2108.9],
    [-1755.5, -2092.1],
    [-1759.1, -2088],
    [-1766.1, -2078.6],
    [-1772.7, -2065.7],
    [-1773.3, -2063.4],
  ],
  // Past the crossing to the pavilion car park.
  [
    [-1813.4, -2014.2],
    [-1827.5, -2004.1],
    [-1835, -1998.2],
    [-1846.2, -1984.3],
    [-1835.6, -1977],
  ],
]
/** Inset from the rails, for the middle of the hedge. */
export const hedgeInset = 0.75
const behind = (line: Vec2[]): Vec2[] =>
  line.map((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [p[0] + ((b[1] - a[1]) / d) * hedgeInset, p[1] - ((b[0] - a[0]) / d) * hedgeInset]
  })
export const hedges = rails.map(behind)

export default {
  bounds: [-2014, -2152, -1695, -1792],
  ways: [
    'w370695825',
    'w449125066',
    'w449125067',
    'w449125068',
    'w1002088703',
    'w1002088704',
    'w448966838',
    'w920892977',
    'w501347250',
    'w501347257',
    'w1388500401',
    'w1388501060',
    'w1002078860',
    'w1002078859',
    'w430429945',
    'w430429947',
    'w430429949',
    'w448966837',
    'w1388500399',
    'w1388500400',
    'w1002088705',
    'w1127507076',
    'w501347232',
  ],
  // Both footways are separate mapped paths behind the verges.
  unraised: ['w370695825', 'w449125066', 'w449125067', 'w449125068', 'w1002088703', 'w1002088704'],
  walls: [
    ...rails.map((line, i): [string, Vec2[], number, number] => ['rail-' + i, line, 0.2, 1.1]),
    ...hedges.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 0.9, 1.3]),
  ],
} satisfies PlacePlan
