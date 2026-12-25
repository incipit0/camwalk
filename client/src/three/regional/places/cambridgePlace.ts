import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { dazeley, mewsRow, smallTerrace, stPaulsWalk } from '../cambridgePlaceHouses'
import {
  arenaHouse,
  atlasHouse,
  goldenRange,
  normanHouse,
  surgery,
  warehouse,
  yardOffices,
} from '../cambridgePlaceOffices'
import { tiled } from '../hillsRoadStreet'
import { railings } from '../hillsVillas'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, hedge, lampColumn, pave, shrub } from '../placeParts'
import plan, {
  arena,
  bins,
  bollards,
  cars,
  dazeley as flank,
  front,
  garden,
  globes,
  line,
  no14,
  no16,
  no20,
  no35,
  no43,
  no50,
  norman,
  terrace,
  yard,
} from './plans/cambridgePlace'

// Cambridge Place, St Paul's Place and the houses of St Paul's Walk.
// Photographs on Geograph: 4574699, 4 July 2015 (Nos 24 to 40), 6046082 and
// 6046087, February 2019 (the court, Nos 14 to 20 and 43 to 48), 6020917, 2018,
// and 6654691, 2019 (the mouth of the lane), and 6911142, July 2021 (Dazeley House).
// Planning reports 15/1760/FUL, 12/0260/FUL and 10/0594/FUL. Roofs, walls, trees
// and boundaries: Environment Agency 1 m lidar.
// Estimated: every side away from the street, the walk side of St Paul's Walk,
// Atlas House, Norman House, Nos 50 and 51 and the surgery beyond their sizes,
// widths of the footways, planting, bins and cars.
const blocks = 'herringbone:#cdc6b8',
  court = 'herringbone:#b4bbc0',
  slabs = 'flags:#dcd4c6',
  tar = 'asphalt:#a19e9b',
  granite = 'stone:#b9b5ab',
  pale = 'pavement:#cfc4b4',
  yellow = 'marking:#d7b653',
  white = 'marking:#dcdacf',
  lawn = 'grass:#7d9c52',
  iron = 'metal:#1f2326'
const level = { yard: -0.036, blocks: -0.014, detail: -0.007, paint: -0.004, foot: 0.002, kerb: 0.007 }
const heading: Vec2 = [0.757, -0.653]

// Stations along the mapped lane, with offsets to its right.
const axis: Vec2[] = line(823.5, 786.7, 858.9, 757.5, 883.4, 735.2, 931.6, 694.5, 981.5, 648.6)
function lane(s: number, out: number): Vec2 {
  let i = 0
  while (i < axis.length - 2 && s > length(axis[i], axis[i + 1])) s -= length(axis[i], axis[++i])
  return front(axis[i], axis[i + 1])(s, out)
}
const shop = front([826.5, 781.2], [832.9, 777]),
  south = front([852.4, 768.4], [829.7, 784.7]),
  atlas = front([852, 750.7], [861.4, 742.9])

/** Walls on the left and right of the lane, from Hills Road to the open end. The blocks run into the doorways. */
const banks: [Vec2, Vec2][] = [
  [
    [826.1, 781.3],
    [829.6, 784.8],
  ],
  [flank(0, -0.4), south(18.6, -0.05)],
  [flank(16.6, -0.4), [852.4, 768.4]],
  [yard(13, 0), [860.2, 761.7]],
  [norman(0, -0.25), [868, 755]],
  [norman(3, -0.25), no50(17.75, -0.25)],
  [norman(6.75, -0.25), no50(11, -0.25)],
  [[880.4, 736], no50(-0.05, -0.25)],
  [no14(-0.05, -0.6), no43(40.55, -0.25)],
  [no14(14.3, -0.6), no43(27, -0.25)],
  [no16(9.7, -0.6), no43(17, -0.25)],
  [no20(-0.05, -0.45), no43(10, -0.25)],
  [no20(13, -0.45), no43(-0.05, -0.25)],
  [no20(22.85, -0.45), no35(46.95, -0.25)],
  [arena(-7.95, 0.05), no35(40, -0.25)],
  [arena(0, 0.05), no35(31, -0.25)],
  [arena(15.4, 0.05), no35(16, -0.25)],
  [[952.5, 671.5], no35(7, -0.25)],
  [lane(175.6, -2.65), no35(-0.05, -0.25)],
  [lane(184, -2.6), lane(184, 2.6)],
]
/** Openings off the lane with the same blocks. They run in under the lane, so they lie a little lower. */
const pockets: Vec2[][] = [
  line(825.7, 780.1, 826.5, 781.4, 827.6, 780.5),
  [no16(9.6, -0.1), no20(0.1, -0.1), no20(0.1, -10.6), no16(9.6, -10.7)],
  [no20(22.7, -0.1), arena(-7.8, 0.15), [924.4, 690.3], [922, 692]],
  line(889.6, 715, 889.4, 710.5, 888, 711.1, 889, 715),
  [arena(0, 0.06), arena(15.4, 0.06), arena(15.4, -0.95), arena(0, -0.95)],
  [no35(13.5, 0), no35(10.7, 0), no35(10.7, -1.25), no35(13.5, -1.25)],
  [no35(25.8, 0), no35(24.2, 0), no35(24.2, -0.65), no35(25.8, -0.65)],
  [no43(0.05, -0.05), no35(46.85, -0.05), [925.5, 708.1], [920.9, 711.3]],
  [no50(0.05, -0.05), no43(40.45, -0.05), [890.3, 737.9], [887, 741.5]],
]

/** Even band along a line. Its courses follow the lane. */
function band(k: Kit, line: Vec2[], width: number, y: number, finish: string) {
  const side = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  const edge = line.map((p, i) => {
    const m = side(line[i && i - 1], line[i || 1]),
      n = i < line.length - 1 ? side(p, line[i + 1]) : m,
      t = width / 2 / (1 + m[0] * n[0] + m[1] * n[1])
    return [-t, t].map((r): Vec2 => [p[0] + (m[0] + n[0]) * r, p[1] + (m[1] + n[1]) * r])
  })
  for (let i = 1; i < edge.length; i++)
    tiled(k, [edge[i - 1][0], edge[i][0], edge[i][1], edge[i - 1][1]], y, finish, heading)
}
const pair = (k: Kit, line: Vec2[], out: Vec2[]) => {
  for (const l of [line, out]) band(k, l, 0.07, level.paint, yellow)
}

function* street(k: Kit) {
  for (let i = 1; i < banks.length; i++) {
    const [[l, r], [L, R]] = [banks[i - 1], banks[i]]
    tiled(k, [l, r, R, L], level.blocks, blocks, heading)
    if (i % 5 === 0) yield
  }
  for (const ring of pockets) tiled(k, ring, level.blocks - 0.004, blocks, heading)
  // The tint of the standard roads that it runs into
  tiled(
    k,
    [lane(184, -2.6), lane(184, 2.6), lane(209.9, 2.6), lane(209.9, -2.6)],
    level.blocks,
    'asphalt:#c6c1b7',
    heading
  )
  yield
  // Low footways of the same blocks at the mouth, behind flat granite.
  const left = (u: number, o: number) => (u < 7.7 ? shop(u, o) : flank(u - 7.7, o))
  for (const [u, U] of line(0.9, 7.6, 7.71, 24.2))
    tiled(k, [left(u, -0.05), left(u, 0.6), left(U, 0.6), left(U, -0.05)], level.foot, blocks, heading)
  tiled(
    k,
    [south(27.5, -0.05), south(27.5, 0.8), south(0.6, 0.8), south(0.6, -0.05)],
    level.foot,
    blocks,
    heading
  )
  band(k, [left(0.9, 0.6), left(7.65, 0.6), left(24.2, 0.6)], 0.14, level.kerb, granite)
  band(k, [south(27.5, 0.8), south(0.6, 0.8)], 0.14, level.kerb, granite)
  yield
  // Double yellow lines on both sides, open at the yards and St Paul's Place.
  const lines = (points: (o: number) => Vec2[]) => pair(k, points(0), points(0.19))
  lines((o) => [left(1.4, 0.86 + o), left(7.65, 0.86 + o), left(24.3, 0.86 + o)])
  lines((o) => [south(26.8, 1.06 + o), south(0.3, 1.06 + o)])
  lines((o) => [norman(-0.2, 0.4 + o), norman(6.9, 0.4 + o)])
  lines((o) => [no14(0, 0.2 + o), no16(9.4, 0.2 + o), no20(0, 0.35 + o)])
  yield
  lines((o) => [no20(0, 0.35 + o), no20(22.6, 0.35 + o), arena(-7, 0.6 + o), arena(24, 0.6 + o)])
  lines((o) => [no50(17.6, 0.35 + o), no50(0.2, 0.35 + o)])
  lines((o) => [no43(40.2, 0.68 + o), no43(0, 0.68 + o), no35(46.6, 0.4 + o)])
  lines((o) => [no35(46.6, 0.4 + o), no35(0.2, 0.4 + o)])
  yield
  // Pale drain channel, with a grating here and there.
  const drain: Vec2[] = line(60, 0.5, 84, 1.15, 107, 0.9, 116, 0.6, 138, 0.5, 150, 0, 180, 0)
  band(
    k,
    drain.map(([s, o]) => lane(s, o)),
    0.42,
    level.detail,
    pale
  )
  for (const [s, o] of line(72, 0.83, 98, 1, 127, 0.55, 160, 0))
    tiled(
      k,
      [lane(s, o - 0.2), lane(s, o + 0.2), lane(s + 0.5, o + 0.2), lane(s + 0.5, o - 0.2)],
      level.paint,
      'metal:#54585a'
    )
  for (const [x, z] of bollards) post(k, x, z)
  terrain(k, () => {
    for (const [at, u, colours] of bins)
      colours.forEach((tint, i) => {
        const [x, z] = at(u + 0.33 + i * 0.66, 0.45),
          face = Math.atan2(at(0, 1)[0] - at(0, 0)[0], at(0, 1)[1] - at(0, 0)[1])
        k.at(x, 0, z, face + (i % 2 ? 0.06 : -0.04), () => bin(k, tint))
      })
  })
  lampColumn(k, ...lane(197, -3.2), yawOf(axis[3], axis[4]))
  yield
}
function bin(k: Kit, tint: string) {
  k.box(0, 0.52, 0, 0.5, 0.86, 0.56, tint)
  k.box(0, 0.98, 0.01, 0.57, 0.07, 0.7, tint)
  k.box(0, 0.94, -0.36, 0.48, 0.05, 0.06, '#26292c')
  for (const s of [-0.24, 0.24]) k.cyl(s, 0.1, -0.27, 0.1, 0.1, 0.06, '#1d1f21', 8, 0, 0, Math.PI / 2)
}
function post(k: Kit, x: number, z: number) {
  terrain(k, () => {
    k.cyl(x, 0.45, z, 0.065, 0.075, 1, iron, 8)
    k.cyl(x, 0.98, z, 0.03, 0.07, 0.07, iron, 8)
  })
}

/** Yard in front of Atlas House, with the bed of the great tree by the lane. */
function* yards(k: Kit) {
  pave(
    k,
    [
      yard(-0.05, 0.1),
      [838.4, 757.6],
      [836.7, 758],
      [833.1, 753.5],
      [832.3, 745.3],
      [841, 737.6],
      atlas(0, -0.3),
      atlas(12.2, -0.3),
      [861.7, 743.2],
      [863.5, 741.6],
      yard(30, 0.1),
    ],
    level.yard,
    tar
  )
  yield
  pave(k, [yard(0.3, -3.5), yard(0.3, -0.3), yard(9.2, -0.3), yard(9.2, -3.5)], -0.01, 'aggregate:#7a6552')
  for (const o of [-6.6, -9.8, -12.1, -15.2])
    band(k, [yard(0.9, o), yard(5.9, o)], 0.1, level.yard + 0.007, white)
  for (const [s, o, size] of [
    [1.2, -1.2, 0.9],
    [2.5, -2.3, 1.2],
    [6.1, -1.1, 0.8],
    [7.6, -2.2, 1.2],
    [8.3, -1, 0.7],
  ])
    shrub(k, ...yard(s, o), size)
  yield
}

function* gardens(k: Kit) {
  const walk = front([828.8, 725.6], [884.2, 681.3]),
    wood = front([884.2, 681.3], [901.8, 703.3])
  // Lawns beside the walk, the corner between the offices, and the bed by the link.
  pave(
    k,
    [
      walk(0.4, 0.7),
      walk(24.4, 0.7),
      terrace(0.1, -9.7),
      terrace(0.1, 0),
      [852.6, 723.4],
      [848.6, 726.5],
      [839.7, 732.8],
      [837.9, 733.3],
      [833.2, 731.8],
    ],
    -0.046,
    lawn
  )
  pave(
    k,
    [wood(0.4, 0.7), wood(27, 0.7), [897, 704.5], terrace(43.4, 14.8), terrace(43.4, -10.4)],
    -0.046,
    lawn
  )
  pave(k, line(852.8, 732.8, 864.6, 732.7, 857.8, 739), -0.046, lawn)
  pave(k, line(864.4, 732.7, 866, 732.6, 876.4, 733.5, 880.5, 735.9, 872.7, 741.9), -0.046, lawn)
  band(k, line(864.5, 732.7, 866, 732.7, 876.4, 733.6, 880.5, 736), 0.14, level.kerb, granite)
  band(k, [norman(7, -0.2), [880.5, 736]], 0.14, level.kerb, granite)
  yield
  // The walk, with narrow beds below its brick wall and fence.
  band(k, [walk(0, 0), wood(0, 0), wood(28.2, 0)], 1.5, -0.021, slabs)
  band(k, [walk(21, -1), wood(-1, -1), wood(27.6, -1)], 0.55, -0.046, lawn)
  pave(
    k,
    [
      [889.2, 710.4],
      [897, 704.2],
      wood(26.5, 0.7),
      wood(28.6, -0.8),
      [902.9, 704.5],
      [897.4, 708.9],
      [889.5, 714.9],
    ],
    -0.026,
    slabs
  )
  yield
  // Lightwells: a flagged strip with dark gratings behind the railings.
  for (const [at, size, count] of [
    [(u: number, o: number) => terrace(43.5 - u, -9.7 - o), 43.5, 6],
    [(u: number, o: number) => terrace(43.5 + o, 14.8 - u), 24.5, 3],
  ] as const) {
    tiled(k, [at(-0.7, -0.05), at(-0.7, 0.76), at(size, 0.76), at(size, -0.05)], -0.018, slabs)
    const unit = size / count
    let from = 0.05
    for (let i = 0; i <= count; i++) {
      const door = (i + 0.2) * unit,
        to = i === count ? size : door - 0.72
      if (to - from > 0.4) {
        railings(k, at(from, 0.72), at(to, 0.72), 0.95, { pitch: 0.16, posts: 2 })
        for (const u of [from, to]) railings(k, at(u, 0.04), at(u, 0.72), 0.95, { pitch: 0.17, posts: 2 })
        if (to - from > 2)
          tiled(
            k,
            [at(from + 0.3, 0.1), at(from + 0.3, 0.62), at(to - 0.3, 0.62), at(to - 0.3, 0.1)],
            -0.01,
            'metal:#2b2f32'
          )
      }
      from = door + 0.72
      yield
    }
  }
}

function* square(k: Kit) {
  const [l, r] = garden.x,
    [near, far] = garden.z
  tiled(
    k,
    [
      [837.6, 733.3],
      [839.8, 732.6],
      [848.7, 726.3],
      [852.7, 723.2],
      terrace(0, 1.75),
      terrace(8.5, 1.75),
      terrace(8.5, 1.5),
      terrace(32.2, 1.5),
      terrace(32.2, 14.8),
      [889.5, 714.95],
      [878.65, 724.6],
      no14(0.12, -0.6),
      [880.4, 736],
      [876.4, 733.6],
      [866, 732.7],
      [852.7, 732.8],
      atlas(12.1, -16.8),
      atlas(0, -16.8),
    ],
    level.blocks,
    court,
    [0.772, -0.635]
  )
  yield
  tiled(
    k,
    [
      terrace(8.5, -1.45),
      terrace(35.2, -1.45),
      terrace(35.2, 14.8),
      terrace(32.2, 14.8),
      terrace(32.2, 1.5),
      terrace(8.5, 1.5),
    ],
    level.blocks,
    slabs,
    [0.772, -0.635]
  )
  pave(
    k,
    [terrace(0, 1.15), terrace(8.5, 1.15), terrace(8.5, 1.78), terrace(0, 1.78)],
    -0.004,
    'aggregate:#7a6552'
  )
  for (const u of [0.8, 2, 3.1, 4.6, 5.5, 7]) shrub(k, ...terrace(u, 1.5), 0.5 + (u % 1) * 0.25)
  yield
  // Threshold of the gate from the lane.
  band(k, line(837.5, 733.25, 841.05, 737.7), 0.3, level.kerb, granite)
  // Railed garden.
  const ring: Vec2[] = [terrace(l, near), terrace(r, near), terrace(r, far), terrace(l, far)]
  pave(k, ring, -0.002, lawn)
  pave(k, [terrace(l, 5.4), terrace(l + 3, 5.4), terrace(l + 3, 6.6), terrace(l, 6.6)], 0.004, slabs)
  band(k, [...ring, ring[0]], 0.2, level.kerb, granite)
  yield
  const [rail] = plan.walls.filter(([name]) => name === 'rail-garden').map(([, points]) => points)
  for (let i = 1; i < rail.length; i++) {
    crossed(k, rail[i - 1], rail[i])
    yield
  }
  pergola(k)
  for (const [u, o, size] of [
    [l + 1, 3.9, 1],
    [l + 1.1, 8.1, 1.1],
    [l + 3, 8.2, 0.8],
    [l + 5.4, 4, 1.2],
    [l + 8, 8, 1.1],
    [l + 11, 3.9, 0.9],
    [l + 13.4, 8.1, 1.2],
    [l + 16.6, 4.2, 1.1],
  ])
    shrub(k, ...terrace(u, o), size, u % 2 > 1 ? '#6f8f45' : '#5d7f45')
  yield
  for (const [x, z] of globes)
    terrain(k, () => {
      k.cyl(x, 1.6, z, 0.045, 0.06, 3.3, 'metal:#8b9092', 8)
      k.cyl(x, 3.22, z, 0.13, 0.07, 0.1, 'metal:#6e7476', 8)
      k.ball(x, 3.47, z, 0.24, 0.24, 0.24, '#eeece2')
    })
  post(k, 855.6, 722.4)
  for (const x of [854.7, 858, 861.3, 866.7, 870.2])
    band(
      k,
      [
        [x, 728],
        [x - 0.3, 732.6],
      ],
      0.1,
      level.detail,
      pale
    )
  for (const [x, z, size] of [
    [855.4, 734.2, 0.9],
    [857.9, 736.8, 1.2],
    [860.8, 734.4, 1],
    [867.6, 734.6, 0.9],
    [870.3, 738, 1.2],
    [873.2, 734.8, 1.1],
    [877.9, 736.1, 0.9],
    [849.6, 719.4, 1],
    [851.6, 721.6, 0.8],
    [845.8, 717.5, 1.2],
  ])
    shrub(k, x, z, size)
}
/** Low iron rail with crossed bars and ball tops. */
function crossed(k: Kit, a: Vec2, b: Vec2) {
  const d = length(a, b),
    n = Math.max(1, Math.round(d / 1.5)),
    bay = d / n
  terrain(k, () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (let i = 0; i <= n; i++) {
        k.box(i * bay, 0.48, 0, 0.05, 1.05, 0.05, iron)
        k.box(i * bay, 1.03, 0, 0.08, 0.08, 0.08, iron)
      }
      for (let i = 0; i < n; i++) {
        const [x, X] = [i * bay, (i + 1) * bay]
        for (const y of [0.16, 0.9]) k.box((x + X) / 2, y, 0, bay, 0.035, 0.03, iron)
        k.rod(x, 0.17, 0, X, 0.89, 0, 0.013, iron, 3)
        k.rod(x, 0.89, 0, X, 0.17, 0, 0.013, iron, 3)
      }
    })
  )
}
/** Open iron arbour with a swept top at the garden gate. */
function pergola(k: Kit) {
  const [x, z] = terrace(garden.x[0], 6)
  terrain(k, () =>
    k.at(x, 0, z, yawOf(terrace(0, 0), terrace(1, 0)), () => {
      for (const s of [-0.7, 0.7])
        for (const t of [-0.3, 0.3]) {
          k.box(t, 1.05, s, 0.045, 2.2, 0.045, iron)
          k.rod(t, 2.15, s, t * 0.75, 2.4, s * 0.55, 0.018, iron, 4)
          k.rod(t * 0.75, 2.4, s * 0.55, t * 0.5, 2.75, s * 0.3, 0.018, iron, 4)
        }
      for (const s of [-0.7, 0.7]) for (let y = 0.3; y < 2.1; y += 0.35) k.box(0, y, s, 0.6, 0.025, 0.025, iron)
      for (const t of [-0.3, 0.3]) k.box(t, 2.14, 0, 0.04, 0.04, 1.44, iron)
      for (const s of [-1, 1]) k.box(0, 2.14, s * 0.7, 0.64, 0.04, 0.04, iron)
      k.box(0, 2.77, 0, 0.36, 0.04, 0.46, iron)
    })
  )
}

function* boundaries(k: Kit) {
  for (const [name, line, depth, height] of plan.walls) {
    const kind = name.split('-')[0]
    if (kind === 'brick') gardenWall(k, line, height - 0.06, 'brick:#b98f80', 'stone:#a9a093')
    else if (kind === 'low') gardenWall(k, line, height - 0.06, 'stock:#e6cfa8')
    else if (kind === 'hedge') hedge(k, line, height, depth)
    else if (kind === 'board') boardFence(k, line, height)
    else if (kind === 'timber') boardFence(k, line, height, '#6b5541')
    else if (kind === 'gate') railings(k, line[0], line[1], height - 0.1, { pitch: 0.15 })
    yield
  }
  for (const [centre, yaw, paint] of cars) {
    parkedCar(k, { way: 'w4235426', segment: 0, centre, yaw, paint, scale: 1, height: 1 })
    yield
  }
}

const place: Place = {
  *paint(k) {
    yield* street(k)
    yield* yards(k)
    yield* gardens(k)
    yield* square(k)
    yield* boundaries(k)
  },
  homes: {
    w134805843: dazeley,
    w1436920872: dazeley,
    w134799582: stPaulsWalk,
    w134799571: smallTerrace,
    w134799589: smallTerrace,
    w134799586: atlasHouse,
    w134799573: normanHouse,
    w134805844: surgery,
    w134802641: warehouse,
    w134802639: arenaHouse,
    w134802637: mewsRow,
    w134802640: goldenRange,
    w134802635: yardOffices,
  },
}
export default place
