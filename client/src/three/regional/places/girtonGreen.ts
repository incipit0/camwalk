import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import {
  bench,
  birdBath,
  bollardLight,
  curvedShelter,
  discLamp,
  flatRailings,
  planter,
  summerHouse,
  terraceTable,
  vinePergola,
  youngTree,
} from '../girtonGarden'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, hedge, pave, type P3 } from '../placeParts'
import { strip, thicket } from '../ruralParts'
import { bush } from '../wellbrookBelt'
import {
  arc,
  benches,
  birdbath,
  bollards,
  boxHedges,
  cars,
  front,
  hedges,
  lamps,
  ne,
  pergola,
  planters,
  rails,
  roses,
  roundHedges,
  shelter,
  shrubs,
  summerhouse,
  sw,
  tables,
  young,
} from './plans/girtonGreen'

// Grounds of Girton Green retirement village: the street edge, the turning
// circle and the garden between the two ranges.
//
// Seen on 1 September 2012, Hugh Venables, CC BY-SA 2.0: railings, terrace,
// parasols, lamps, cycle shelter and slim young trees on the street.
// https://www.geograph.org.uk/photo/3154159
// Courtyard, street and aerial views by the operator, files of 2021 and 2024,
// read 25 December 2026: buff paths, slate rill, circles, hedges, pergola,
// planters, summer house, bollard lights, benches and golden trees.
// https://www.abbeyfieldliving.org.uk/independent-living/girton-green-in-cambridge-at-cb3-0gq/
// Places in the garden were read from the aerial view, fitted to six mapped
// points. They are good to about a metre. Paths: OpenStreetMap contributors.
// Hedges by the parking: Environment Agency 1 m LiDAR, 11 December 2019.
//
// Estimated: the extent of the parking beside the street, its cars, planting
// at the ends of both ranges, lamp places and all species. The young trees are
// painted here because the shared trees carry leaves only above 5 m.
const slabs = 'flags:#e2dbcc',
  gravel = 'aggregate:#d9bf92',
  bricks = 'herringbone:#d8ad99',
  blocks = 'herringbone:#e3cbb8',
  slate = 'aggregate:#776f7c',
  mulch = 'aggregate:#6f5846',
  mown = 'grass:#94ac62',
  tarmac = 'asphalt:#9b958f'

const foliage = [
  { core: ['#88aa5b', '#91b264', '#80a155'], tints: ['#a5ba8a', '#b4c792', '#93ad7f'] },
  { core: ['#82995f', '#8ca05e'], tints: ['#a7b08a', '#c0bd90', '#8fa57d'] },
  { core: ['#7d8f45', '#87964a'], tints: ['#e6dc7a', '#c5cb7d', '#a9bb7f'] },
  { core: ['#6f8a55'], tints: ['#eceadb', '#a9bb8f', '#dfe0c8'] },
]
const clipped = { rough: 0.05, sprays: 7, size: 0.44 },
  loose = { rough: 0.2, sprays: 7.5, size: 0.66 }

const path = (at: typeof front, ...line: Vec2[]) => line.map(([u, v]) => at(u, v))
const disc = ([x, z]: Vec2, r: number, n = 20) =>
  Array.from({ length: n }, (_, i): Vec2 => {
    const a = (i * 2 * Math.PI) / n
    return [x + r * Math.cos(a), z + r * Math.sin(a)]
  })

/** A path of even width along a line, with mitred bends. */
function trail(k: Kit, line: Vec2[], width: number, y: number, finish: string) {
  const closed = length(line[0], line.at(-1)!) < 0.01,
    n = line.length
  const side = (i: number): Vec2 => {
    const a = line[i ? i - 1 : closed ? n - 2 : 0],
      b = line[i],
      c = line[i < n - 1 ? i + 1 : closed ? 1 : n - 1]
    const p = length(a, b) || 1,
      q = length(b, c) || 1
    const u = (b[0] - a[0]) / p + (c[0] - b[0]) / q,
      v = (b[1] - a[1]) / p + (c[1] - b[1]) / q,
      d = Math.hypot(u, v)
    // Widen the bend so that both straights keep their width.
    const ends = !closed && (!i || i === n - 1),
      fit = ends ? 1 : Math.min(1.5, 2 / d)
    return [((-v / d) * width * fit) / 2, ((u / d) * width * fit) / 2]
  }
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      p = side(i),
      q = side(i + 1)
    pave(
      k,
      [
        [a[0] + p[0], a[1] + p[1]],
        [b[0] + q[0], b[1] + q[1]],
        [b[0] - q[0], b[1] - q[1]],
        [a[0] - p[0], a[1] - p[1]],
      ],
      y,
      finish
    )
  })
}

/** Paving from the raised footway down to the level of the garden. */
function crossing(k: Kit, t: number, w: number, finish = slabs) {
  const at = (u: number, o: number, y: number): [number, number, number] => {
    const [x, z] = front(u, o)
    return [x, y, z]
  }
  const [a, b, c, d] = [
    at(t - w / 2, 4.4, 0.068),
    at(t + w / 2, 4.4, 0.068),
    at(t + w / 2, 5.1, -0.02),
    at(t - w / 2, 5.1, -0.02),
  ]
  terrain(k, () => {
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  })
}

function ground(k: Kit) {
  // Lawns run under the ranges, which hide their inner edges.
  pave(
    k,
    path(
      front,
      [-60, 4.46],
      [54.2, 4.46],
      [54.2, 13],
      [44, 18],
      [-27, 19],
      [-31, 19.6],
      [-40, 19.6],
      [-60, 12]
    ),
    -0.05,
    mown
  )
  pave(
    k,
    [
      [-1879, -2943],
      [-1868, -2930],
      [-1848.5, -2912],
      [-1856, -2903],
      [-1861.5, -2896.5],
      [-1856.4, -2890.8],
      [-1846.6, -2901],
      [-1836.4, -2912.2],
      [-1815.4, -2937],
      [-1823, -2943],
      [-1833, -2931],
      [-1866, -2954],
    ],
    -0.05,
    mown
  )
  pave(
    k,
    path(
      ne,
      [-4, 0],
      [-4, -28],
      [20, -28],
      [38, -27.2],
      [55, -29],
      [80, -28],
      [94, -27.4],
      [96.5, -14],
      [86, -12]
    ),
    -0.05,
    mown
  )
}

/** Raised timber edges, mulch and low planting along the street. */
function streetEdge(k: Kit) {
  const bed = (t: number, T: number, o: number, O: number, y = -0.04) =>
    pave(k, path(front, [t, o], [T, o], [T, O], [t, O]), y, mulch)
  bed(-60.8, -31, 4.5, 7.4)
  bed(-28.2, -15.1, 4.5, 7)
  bed(-12.9, 5.4, 4.5, 9.4)
  bed(17.8, 27.8, 4.5, 9.1)
  bed(39.7, 54, 4.5, 7.6)
  bed(5.4, 40, 7.5, 9.05, -0.043)
  for (const [t, T] of [
    [5.6, 17.6],
    [28.2, 39.4],
  ]) {
    pave(k, path(front, [t - 0.2, 5.05], [T + 0.2, 5.05], [T + 0.2, 7.55], [t - 0.2, 7.55]), -0.022, tarmac)
    crossing(k, (t + T) / 2, T - t + 0.4, tarmac)
    for (const u of [t + 0.1, t + 5.1, T - 5.1, T - 0.1].filter((u) => u < t + 3 || u > T - 3 || T - t > 11.5))
      pave(
        k,
        path(front, [u - 0.05, 5.1], [u + 0.05, 5.1], [u + 0.05, 7.5], [u - 0.05, 7.5]),
        -0.012,
        'marking:#dedbd2'
      )
  }
  // Slabs under the shelter and on the restaurant terrace
  pave(k, path(front, [-22.6, 6.8], [-16.2, 6.8], [-16.2, 10.4], [-22.6, 10.4]), -0.03, slabs)
  pave(
    k,
    path(front, [-38.8, 19.5], [-30.4, 19.5], [-30.4, 7.6], [-46, 7.2], [-44, 11], [-40.4, 14]),
    -0.034,
    slabs
  )
  for (const [t, w] of [
    [-29.7, 2.5],
    [-14, 1.9],
  ])
    crossing(k, t, w)
  trail(k, path(front, [-29.7, 5], [-29.5, 19.6]), 2.5, -0.02, slabs)
  trail(k, path(front, [-14, 5], [-13.8, 11]), 1.9, -0.02, slabs)
}

/** Mapped garden paths, laid as mitred bands. */
const paths = {
  street: [
    [
      [-1918.2, -2942.1],
      [-1897.6, -2924.9],
    ],
    [
      [-1893.9, -2922.9],
      [-1862, -2896],
    ],
    [
      [-1891.7, -2927.7],
      [-1888.2, -2931.6],
    ],
    [
      [-1870.6, -2900.7],
      [-1869.2, -2902.6],
    ],
  ] as Vec2[][],
  oval: [
    [-1899.2, -2923.1],
    [-1899.5, -2921.8],
    [-1899.2, -2920.9],
    [-1898.1, -2920.1],
    [-1896.6, -2920.2],
    [-1891.9, -2925.1],
    [-1891.3, -2926.5],
    [-1891.7, -2927.7],
    [-1893.6, -2928.2],
    [-1894.9, -2927.8],
    [-1899.2, -2923.1],
  ] as Vec2[],
  garden: [
    [
      [-1857.7, -2895.4],
      [-1855.8, -2899.8],
      [-1852.6, -2902.9],
      [-1848, -2905.5],
      [-1845, -2908.5],
      [-1844.1, -2912.2],
      [-1845.4, -2916.6],
      [-1851.4, -2922.8],
    ],
    [
      [-1866.4, -2942.9],
      [-1864.9, -2943.2],
      [-1862.3, -2942.6],
      [-1860.2, -2941.3],
      [-1855.7, -2940.3],
      [-1851.2, -2937.1],
    ],
    [
      [-1866.4, -2942.9],
      [-1867.1, -2941.8],
      [-1867.3, -2940.1],
      [-1865.1, -2937.4],
      [-1863.7, -2933.7],
      [-1862, -2931],
      [-1860.7, -2929],
      [-1855.7, -2925.8],
    ],
    [
      [-1850.5, -2933.8],
      [-1852.7, -2927],
    ],
    [
      [-1847.2, -2934.6],
      [-1842.3, -2931.2],
      [-1837.4, -2928.4],
      [-1834, -2927.8],
      [-1830.2, -2929.2],
      [-1827.9, -2930.9],
      [-1826.3, -2933],
      [-1824.1, -2937.6],
      [-1824.5, -2938.9],
      [-1826.2, -2940.4],
    ],
    [
      [-1847.2, -2936.9],
      [-1844.8, -2938.1],
      [-1843.6, -2939.6],
    ],
  ] as Vec2[][],
}
const rill: Vec2[] = [
  [-1859.6, -2937.3],
  [-1858, -2936.7],
  [-1855.9, -2935.8],
  [-1854.9, -2933.6],
  [-1853.4, -2931.3],
  [-1851.1, -2929.8],
  [-1849.2, -2928.6],
  [-1846.6, -2927.8],
  [-1844.1, -2927.1],
  [-1840.8, -2925.3],
]

function garden(k: Kit) {
  // Pale slabs round the lounge
  pave(
    k,
    [
      [-1877.6, -2941.4],
      [-1872.4, -2937.3],
      [-1868.6, -2938.3],
      [-1865.7, -2940.4],
      [-1863.6, -2942.6],
      [-1863, -2945.6],
      [-1861.8, -2949.6],
      [-1867, -2954],
      [-1872, -2949],
    ],
    -0.034,
    slabs
  )
  for (const line of paths.garden) trail(k, line, 1.75, -0.021, gravel)
  trail(k, rill, 0.85, -0.03, slate)
  pave(k, disc(birdbath, 3.3), -0.017, bricks)
  pave(k, disc(birdbath, 1.25, 14), -0.012, 'setts:#c0a493')
  pave(k, disc(roses, 3), -0.018, gravel)
  pave(k, disc(roses, 0.85, 12), -0.01, mulch)
  pave(k, disc(summerhouse, 3.5), -0.026, slabs)
  pave(k, disc([-1860, -2894.2], 3.15), -0.018, slabs)
  pave(k, disc([-1860, -2894.2], 1.6, 12), -0.01, mulch)
  // Boards carry the path over the rill.
  terrain(k, () =>
    k.at(-1851.45, 0, -2929.9, Math.atan2(2.2, 6.8) + Math.PI, () => {
      const n = 16
      for (let i = 0; i < n; i++) {
        const z = (i / n - 0.5) * 2.6,
          w = 1.12
        k.convexGround(
          [
            [-w, z],
            [-w, z + 0.145],
            [w, z + 0.145],
            [w, z],
          ],
          -0.006,
          'matte:' + ['#c5bcae', '#b9b0a2', '#cdc4b5'][(i * 5) % 3]
        )
      }
      k.convexGround(
        [
          [-1.1, -1.3],
          [-1.1, 1.3],
          [1.1, 1.3],
          [1.1, -1.3],
        ],
        -0.012,
        'matte:#6f675c'
      )
    })
  )
}

/** A hedge clipped to a soft round top, as overlapping masses. */
function mound(k: Kit, line: Vec2[], depth: number, height: number) {
  along(k, line, depth * 0.62, (_, i) =>
    k.ball(
      0,
      height * 0.4,
      0,
      depth * 0.58,
      height * (0.6 - (i % 3) * 0.025),
      depth * (0.5 + (i % 2) * 0.03),
      'grass:' + foliage[0].core[i % 3]
    )
  )
}

/** Unclipped shrubs standing close together along a line. */
function shrubbery(k: Kit, line: Vec2[], depth: number, height: number, tints: string[]) {
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      n = Math.max(2, Math.round(length(a, b) / 1.05))
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      bush(
        k,
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        height * (1.08 - (i % 3) * 0.09),
        Math.max(depth, 1) * 1.35,
        tints
      )
    }
  })
}

/** Vine leaves over the lounge end and the sides of the pergola. */
function vine(k: Kit) {
  const { from, to, half } = pergola,
    d = length(from, to),
    u: Vec2 = [(to[0] - from[0]) / d, (to[1] - from[1]) / d],
    next = rng(1864)
  terrain(k, () => {
    for (let i = 0; i < 330; i++) {
      const hang = i % 3 === 0,
        t = hang ? Math.floor(next(4)) / 3 : 1.05 - next() ** 1.5,
        s = hang ? (next() < 0.5 ? -half : half) + next(0.3) - 0.15 : (next() * 2 - 1) * (half + 0.3),
        y = hang ? 0.5 + next(1.8) : 2.4 + next(0.22),
        size = 0.16 + next(0.12)
      const run = d * t + (hang ? next(0.3) - 0.15 : 0)
      k.at(from[0] + u[0] * run - u[1] * s, y, from[1] + u[1] * run + u[0] * s, next(6.28), () => {
        const rise = hang ? size : size * 0.35,
          tint = 'xuLeaves:' + ['#a5ba8a', '#b9c98c', '#93ad7f'][i % 3]
        const a: P3 = [-size, -rise, -size * 0.6],
          c: P3 = [size, rise, size * 0.6]
        k.tri(a, [size, -rise, -size * 0.6], c, tint, [
          [0.13, 0.05],
          [0.875, 0.05],
          [0.875, 0.98],
        ])
        k.tri(a, c, [-size, rise, size * 0.6], tint, [
          [0.13, 0.05],
          [0.875, 0.98],
          [0.13, 0.98],
        ])
      })
    }
  })
}

const place: Place = {
  at: [-1870, -2925],
  reach: 90,
  // The footways are drawn as whole lines in paint, because they bend sharply.
  ribbon(k: Kit, f: Feature, _, section) {
    // The two short service ways are the parking bays, which streetEdge draws.
    if (f.tags.highway !== 'service' || f.id === 'w1370038509' || f.id === 'w1370038510') return
    strip(k, section, -section.half, section.half, blocks, -0.012)
  },
  *paint(k) {
    ground(k)
    yield
    streetEdge(k)
    for (const line of paths.street) trail(k, line, 1.75, -0.021, slabs)
    trail(k, paths.oval, 1.35, -0.017, slabs)
    pave(k, paths.oval.slice(0, -1), -0.035, mulch)
    yield
    // Paving from the turning circle to the lounge
    pave(
      k,
      [
        ne(9, 1.6),
        ne(28, 1.7),
        ne(39.5, 3),
        [-1870.8, -2954],
        [-1874, -2950],
        [-1878.6, -2945.6],
        sw(20.5, -11.6),
        sw(9.5, -12.6),
        sw(0, -11.6),
        [-1902.6, -2961.4],
        [-1903.6, -2966.5],
        [-1905.5, -2971.6],
        [-1903, -2974.8],
      ],
      -0.024,
      blocks
    )
    pave(k, disc([-1896.1, -2967.7], 1, 12), -0.008, mulch)
    trail(
      k,
      [
        [-1901.1, -2961.4],
        [-1904.8, -2957],
      ],
      1.8,
      -0.018,
      slabs
    )
    garden(k)
    yield
    for (const line of rails) {
      flatRailings(k, line)
      yield
    }

    for (const [depth, height, ...line] of boxHedges) hedge(k, line, height, depth, '#7b9a55')
    for (const [depth, height, ...line] of roundHedges) mound(k, line, depth, height)
    for (const [depth, height, leaf, ...line] of hedges) {
      shrubbery(k, line, depth, height, foliage[leaf].tints)
      yield
    }
    thicket(k, arc, 0.7, 0.55, { ...foliage[0], ...clipped })
    for (const [height, leaf, ...line] of shrubs) thicket(k, line, 0.85, height, { ...foliage[leaf], ...loose })
    yield
    // Box balls in two rows
    terrain(k, () => {
      for (let i = 0; i < 30; i++) {
        // Leave the parking and both paths clear.
        const t = i < 18 ? -27.4 + i * 0.68 : i < 24 ? -8.9 + (i - 18) * 0.8 : 42.8 + (i - 24) * 0.72,
          [x, z] = front(t, i % 2 ? 4.95 : 5.4),
          r = 0.17 + ((i * 7) % 4) * 0.015
        k.ball(x, r * 0.55, z, r, r * 0.8, r, 'grass:#6f9148')
      }
    })
    const [x, z] = roses
    bush(k, x, z, 1.25, 1.7, ['#f08aa0', '#a5ba8a', '#e8728e', '#93ad7f'])
    for (const [i, line] of planters.entries()) {
      planter(k, line)
      thicket(k, line, 0.7, 0.8, { ...foliage[i ? 2 : 1], ...loose })
    }
    yield

    for (const [i, [at, height, crown, kind]] of young.entries()) {
      youngTree(k, at, height, crown, kind, i)
      if (i % 4 === 3) yield
    }
    yield
    for (const at of lamps) discLamp(k, at)
    for (const at of bollards) bollardLight(k, at)
    const street = Math.atan2(-0.6198, 0.7848)
    terrain(k, () => {
      const [u, v] = front(shelter.t, shelter.o)
      k.at(u, 0, v, street, () => curvedShelter(k, shelter.w, shelter.d))
      for (const [i, [x, z]] of tables.entries()) k.at(x, 0, z, street + i * 0.5, () => terraceTable(k))
      for (const [x, z] of benches) k.at(x, 0, z, Math.atan2(birdbath[0] - x, birdbath[1] - z), () => bench(k))
      k.at(birdbath[0], 0, birdbath[1], 0, () => birdBath(k))
      k.at(summerhouse[0], 0, summerhouse[1], Math.atan2(-0.76, -0.65), () => summerHouse(k))
    })
    yield
    const { from, to, half } = pergola,
      mid: Vec2 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
    terrain(k, () => k.at(mid[0], 0, mid[1], yawOf(from, to), () => vinePergola(k, length(from, to), half)))
    vine(k)
    for (const { t, o, paint } of cars)
      parkedCar(k, {
        way: 'w1369947957',
        segment: 0,
        centre: front(t, o),
        yaw: Math.atan2(0.7848, 0.6198),
        paint,
        scale: 1,
        height: 0.982,
        panels: [],
      })
  },
}
export default place
