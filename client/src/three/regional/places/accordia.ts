import type { Vec2 } from '../../../geo'
import { terrain } from '../../kit'
import { brassBuilding, lightBuilding } from '../accordiaFlats'
import { houses } from '../accordiaHomes'
import type { Place } from '../placePainters'
import { boardFence, hedge, pave, shrub } from '../placeParts'
import plan from './plans/accordia'

// Interpave's 2009 and 2011 visits, pp.3, 5–7, show flush garage courts
// with diagonal panels of blocks between straight margins, a central strip,
// footpaths in aggregate, deep lawns, low planting and timber posts.
// https://www.paving.org.uk/documents/accordia_case_study.pdf
// ACRA, 16 March 2020, pp.25–37. Soft gardens and screened courtyards.
// https://www.greatercambridgeplanning.org/media/30wjtk0q/accordia-design-guide.pdf
// Tree groups follow the 2013 Brooklands appraisal and the council trail.
// https://www.cambridge.gov.uk/media/2rmhmlsv/accordia-tree-trail-map.pdf
// Widths fit the mapped thresholds. Unmeasured tree positions, garden limits,
// side fences and the placement of individual paving bands are estimates.

// Keep the overlapping paving courses at walking level, with the drives
// under the paths and the mews above both. At the east turn of Henslow
// Mews the two short ends meet the north-south course from below.
const drive = -0.02,
  path = -0.016,
  crossing = -0.012,
  court = -0.003,
  turn = 0.004

// Left and right limits measured from the stored centre line. The east
// branch of Henslow Mews runs very close to the building line on the right.
const courts: Record<string, [number, number, number]> = {
  w4040826: [-4.8, 3.7, court], // Gilmour Road
  w134683697: [-3.84, 4.13, court], // Henslow Mews, north
  w134683701: [-6.63, 3.48, court], // south
  w161848545: [-3.38, 2.19, turn],
  w1113730534: [-3.38, 2.19, turn],
  w134683698: [-7.97, 2.23, court], // Copse Way
  w4040825: [-6.93, 4.75, court], // Richard Foster Road
  w4040823: [-4.76, 4.55, court], // Wilkinson Place
}
const buff = 'flags:#ddcdb7',
  edge = 'flags:#b9ad9c'
const ribbon: NonNullable<Place['ribbon']> = (k, f, i, { point, d, half }) => {
  const limits = courts[f.id]
  const avenue = f.id === 'w161809966',
    morland = f.id === 'w4040893'
  const run = avenue ? 1.5 : morland ? 1.2 : half
  // Lift the cross-path at the T junction north of Henslow Mews above
  // the two north-south runs that meet it.
  const crossPath = f.id === 'w161795068' || f.id === 'w161785527'
  const [l, r, y] = limits ?? [-run, run, avenue || morland || crossPath ? crossing : path]
  // A fixed-width drain between diagonal panels, with straight margins
  // against the buildings. At a bend share the same mitred vertices.
  const section = (s: number, left = l, right = r) => {
    const centre = (left + right) / 2,
      verge = Math.min(0.98, (right - left) * 0.12)
    const offsets = limits
      ? [
          left,
          left + verge,
          left + verge + 0.18,
          centre - 0.155,
          centre + 0.155,
          right - verge - 0.18,
          right - verge,
          right,
        ]
      : [left, left + 0.15, right - 0.15, right]
    return { s, offsets }
  }
  // Beyond the last garages the north court squeezes between the flank
  // walls of the villas facing the copse, 4.32 m apart at the turn.
  const sections =
    f.id === 'w134683697'
      ? [section(0), section(72.5), section(78.7, -2.18, 2.24), section(d, -2.08, 2.24)]
      : [section(0), section(d)]
  const courses = limits
    ? [buff, edge, buff, 'flags:#ab9e8d', buff, edge, buff]
    : [edge, avenue || morland ? buff : 'aggregate:#d5c3ab', edge]
  for (let j = 1; j < sections.length; j++) {
    const { s, offsets: near } = sections[j - 1],
      { s: end, offsets: far } = sections[j]
    for (const [band, finish] of courses.entries()) {
      const a = near[band],
        b = near[band + 1],
        c = far[band + 1],
        e = far[band]
      const p = point(s / d, a, y),
        q = point(s / d, b, y),
        u = point(end / d, c, y),
        v = point(end / d, e, y)
      const diagonal = limits && (band === 2 || band === 4)
      const uv = (x: number, z: number): Vec2 =>
        diagonal ? [(x + z) * 1.78, (z - x) * 1.78] : [x * 2.5, z * 2.5]
      k.tri(p, q, u, finish, [uv(s, a), uv(s, b), uv(end, c)])
      k.tri(p, u, v, finish, [uv(s, a), uv(end, c), uv(end, e)])
    }
  }
}

// Fill the bays behind the straight mews. Retain the public paths through
// the courts as the top surface where a driveway runs up to them.
const aprons: Vec2[][] = [
  [
    [701.9, 1399.2],
    [712.5, 1397.9],
    [727.4, 1492.3],
    [716.6, 1493.9],
  ],
  [
    [718.8, 1516.8],
    [734.2, 1514.6],
    [743.7, 1579.3],
    [728.7, 1582.1],
  ],
  // Follow the staggered garages round the Kingfisher Way bend, including
  // the end bay w161800991 facing north rather than along the terrace.
  [
    [680.32, 1509.6],
    [698.05, 1509.22],
    [710.6, 1507.3],
    [711.3, 1511.95],
    [704.4, 1512.96],
    [702.1, 1512.76],
    [696.7, 1513.66],
    [694.8, 1514.06],
    [689.3, 1514.96],
    [687, 1515.47],
    [681.41, 1516.4],
  ],
  [
    [729.5, 1395.1],
    [722.5, 1396.7],
    [737.5, 1490.9],
    [743.8, 1490],
  ],
  [
    [747.2, 1512.5],
    [751.2, 1512],
    [761, 1576.7],
    [753.5, 1577.3],
    [744.3, 1513.6],
  ],
  [
    [733.9, 1597.8],
    [755.3, 1595.1],
    [760.7, 1600.5],
    [737.8, 1608.2],
    [734.99, 1601.56],
  ],
  [
    [734.8, 1610.2],
    [759, 1607.7],
    [760, 1616.9],
    [737.4, 1620.5],
  ],
  [
    [690.4, 1368.5],
    [735.3, 1361.8],
    [736.9, 1372.1],
    [690.5, 1379.5],
  ],
  [
    [710.5, 1355.4],
    [714.3, 1354.9],
    [716.6, 1369.3],
    [712.6, 1369.8],
  ],
  [
    [754.1, 1366.7],
    [815.4, 1357.4],
    [816.3, 1361.5],
    [753.9, 1370.5],
  ],
  [
    [810, 1602.9],
    [852.9, 1596.1],
    [853.6, 1600.3],
    [810.4, 1607.4],
  ],
  [
    [855.1, 1522.8],
    [869.8, 1520.9],
    [871.3, 1534.6],
    [867.3, 1535.1],
    [865.9, 1523.9],
    [855.4, 1525.4],
  ],
  // Narrow strips of blocks from the back of the pavement to the
  // garage row w161800982 and the separate service hut w1029413180.
  [
    [693.74, 1590.49],
    [684.24, 1530.89],
    [683.7, 1530.98],
    [693.18, 1590.58],
  ],
  [
    [694.24, 1595.09],
    [693.74, 1591.89],
    [693.39, 1591.95],
    [693.9, 1595.15],
  ],
]
const borders: Vec2[] = [
  [676.1, 1429.7],
  [679.4, 1418.4],
  [682.6, 1437.9],
  [685.5, 1449.5],
  [686.8, 1460.1],
  [691.1, 1489.6],
  [692.7, 1492.4],
  [702.8, 1369.4],
  [704.4, 1369.3],
  [718.5, 1367.8],
  [757.6, 1364.5],
  [760.4, 1364.2],
  [764.7, 1363.5],
  [778.8, 1361.2],
  [791.6, 1359.5],
  [807.2, 1357.2],
  [784.7, 1414.6],
  [789.3, 1413.9],
  [805.2, 1411.8],
  [810.4, 1411.2],
  [797.4, 1458.9],
  [804.7, 1457.5],
  [813.6, 1456.3],
  [829.7, 1452.3],
  [829.9, 1505.8],
  [836.6, 1504.8],
  [838.8, 1504.5],
  [796.4, 1546.4],
  [799.1, 1545.9],
  [842.6, 1549.1],
  [849.3, 1548.8],
  [856.9, 1582.2],
  [847.6, 1599.9],
  [837.8, 1601.2],
  [835.1, 1601.5],
  [734.7, 1615.8],
  [733.4, 1616.4],
  [712.6, 1620.2],
  [710.4, 1620.6],
]
const place: Place = {
  homes: { ...houses, w161790648: brassBuilding, w171043445: lightBuilding },
  ribbon,
  *paint(k) {
    for (const [j, ring] of aprons.entries()) {
      pave(k, ring, j === 8 ? path : drive, j === 8 ? 'aggregate:#d5c3ab' : buff)
      yield
    }
    for (const [name, line, depth, height] of plan.walls ?? []) {
      if (name.startsWith('studio')) boardFence(k, line, height, '#927962')
      else hedge(k, line, height, depth, '#637648')
      yield
    }
    for (const [i, [x, z]] of borders.entries()) {
      shrub(k, x, z, [0.82, 0.64, 0.94, 0.73][i % 4], ['#667b42', '#53653a', '#827e4b'][i % 3])
      if (i % 4 === 3) yield
    }
    for (const [, ring] of plan.solids ?? []) {
      const x = (ring[0][0] + ring[2][0]) / 2,
        z = (ring[0][1] + ring[2][1]) / 2
      terrain(k, () => {
        k.box(x, 0.37, z, 0.156, 0.98, 0.156, 'matte:#977855')
        k.box(x, 0.77, z, 0.16, 0.028, 0.16, 'metal:#625744')
      })
    }
  },
}
export default place
