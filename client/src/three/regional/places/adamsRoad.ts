import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { arch, bollard, finish, leanTo, onWall, path, timbers } from '../adamsRoadParts'
import type { Place } from '../placePainters'
import { boardFence, cycleStand, gardenWall, hedge, pave, sheet, shrub } from '../placeParts'
import plan, { adams, bollards, columns, porchPosts, stands, sylvester } from './plans/adamsRoad'

// Front gardens of Adams Road and Sylvester Road, the forecourt of the hall of Robinson
// College, and ornament on four houses which the block kit cannot draw: the timbered
// gables of Thorneycreek and its cottage, the porch of 2 Adams Road and the portico
// behind 1 Sylvester Road.
//
// Seen: hedges and gravel along Adams Road and the hedge of the Old Field, West
// Cambridge Conservation Area Appraisal; the forecourt of 7 from the air, 2024, at the
// address in ../streets/w3997909.ts; the forecourt of the hall, 2015, at
// https://rhpartnership.co.uk/projects/crausaz-wordsworth-building; the porch and the
// gables in the photographs named in ../streets.
//
// Estimates: height and gaps of every hedge, the fences, all planting, the drives which
// the map leaves out, and the trees, because no tree here is mapped. The road was
// rebuilt as a cycle street in 2025 and 2026. The mapped line is kept until a survey shows it.
const gravel = 'aggregate:#c2ad8a',
  resin = 'aggregate:#cdb68e',
  flags = 'flags:#cbc4b5',
  drive = 'asphalt:#a9a6a0',
  brick = finish('brick:#aa6148'),
  white = '#ece9df'
const under = -0.034

const strip = (at: typeof adams, a: number, b: number, near: number, far: number): Vec2[] => [
  at(a, near),
  at(b, near),
  at(b, far),
  at(a, far),
]

function* ground(k: Kit) {
  // 8 and 7, then the garage of 7a.
  for (const s of [127.9, 113.3]) path(k, [adams(s, 4.4), adams(s, 15.7)], 1.5, under, flags)
  pave(k, [...strip(adams, 141, 146.2, 4.4, 7.4)], under, gravel)
  pave(
    k,
    [
      adams(138.4, 7.2),
      adams(158.4, 7.2),
      adams(158.4, 13.7),
      adams(148.6, 13.7),
      adams(148.6, 19.6),
      adams(138.9, 19.6),
    ],
    under,
    gravel
  )
  yield
  pave(k, strip(adams, 173.8, 178, 4.4, 9.3), under, drive)
  path(k, [adams(183, 4.4), adams(183, 14.8)], 1.4, under, flags)
  path(k, [adams(241.3, 4.4), adams(241.3, 11.7)], 1.3, under, flags)
  path(k, [adams(282.8, 4.4), adams(282.8, 13.4)], 1.4, under, flags)
  yield
  // Bound gravel before the hall, and its terrace towards the garden.
  pave(
    k,
    [
      adams(300.2, 4.4),
      adams(305.2, 4.4),
      adams(306, 8.8),
      adams(316.2, 8.8),
      adams(316.2, 25.9),
      adams(302.2, 25.9),
      adams(297, 23.6),
      adams(296.2, 12),
    ],
    under,
    resin
  )
  yield
  pave(k, strip(adams, 318.8, 322, 27, 57.6), under, flags)
  // The loops before 4 and 2, and the drive of 3.
  pave(k, strip(adams, 319.6, 338.4, 7, 11.2), under, gravel)
  yield
  pave(k, strip(adams, 356.7, 360.2, 4.4, 13), under, drive)
  path(k, [adams(362.8, 4.4), adams(362.8, 14.2)], 1.3, under, flags)
  pave(k, strip(adams, 377.5, 401, 7, 11.4), under, gravel)
  yield
  // Drive of the white cottage, and the court between 3A and 3B.
  pave(k, strip(sylvester, 44.6, 48.6, 4.4, 13), under, drive)
  pave(
    k,
    [
      [-1120.6, -202.6],
      [-1157.6, -211.4],
      [-1161.2, -198.4],
      [-1141.6, -191.6],
      [-1124, -192.8],
    ],
    // Above the asphalt of the drive, which the map runs on into the court.
    -0.012,
    'setts:#b5a797'
  )
  yield
}

function* planting(k: Kit) {
  // Beds below the walls. They keep clear of every door.
  const greens = ['#5d7f45', '#6d8a4a', '#4f7140']
  const beds: [at: typeof adams, r: number, from: number, to: number][] = [
    [adams, 14.6, 118, 124],
    [adams, 12.8, 160, 168],
    [adams, 13.7, 186, 191],
    [adams, 7.4, 230, 238],
    [adams, 7.3, 268.6, 274],
    [adams, 7.3, 291.4, 296],
    [adams, 7.6, 351, 355],
    [adams, 10.3, 384, 387],
    [sylvester, 7.6, 84, 96],
    [sylvester, -7.6, 64, 76],
  ]
  for (const [at, r, from, to] of beds) {
    for (let s = from, i = 0; s <= to; s += 1.7, i++)
      shrub(k, ...at(s, r + (i % 2) * 0.25), 0.6 + ((i * 5) % 4) * 0.12, greens[i % 3])
    yield
  }
}

/** White posts and two round arches below a tiled roof. */
function porch(k: Kit) {
  onWall(k, 'w143413418', 3, () => {
    const d = 2,
      [l, m, r] = porchPosts
    for (const x of porchPosts) k.box(x, 1.22, d, 0.18, 3.1, 0.18, white)
    for (const x of [l, r]) k.box(x, 1.22, 0.08, 0.18, 3.1, 0.16, white)
    for (const [a, b] of [
      [l, m],
      [m, r],
    ])
      arch(k, a + 0.09, b - 0.09, 1.6, 2.85, d, 0.1, white)
    for (const x of [l, r]) k.box(x, 2.62, d / 2, 0.1, 0.42, d, white)
    leanTo(k, (l + r) / 2, r - l + 0.7, d + 0.35, 2.83, 3.95, finish('plain:#6b4639'), white)
    k.box((l + r) / 2, 0.02, d / 2, r - l + 0.2, 0.1, d, 'stone:#bdb5a6')
  })
}

/** Four stone columns carry a flat roof over the garden doors. */
function portico(k: Kit) {
  const stone = 'stone:#d6cdbb'
  onWall(k, 'w143413412', 7, () => {
    const [l, , , r] = columns,
      mid = (l + r) / 2
    for (const x of columns) {
      k.cyl(x, 1.3, 1.9, 0.15, 0.17, 2.5, stone, 12)
      k.box(x, 0.02, 1.9, 0.44, 0.16, 0.44, stone)
      k.box(x, 2.6, 1.9, 0.42, 0.12, 0.42, stone)
    }
    k.box(mid, 2.79, 1.08, r - l + 0.6, 0.28, 2.16, stone)
    k.box(mid, 2.97, 1.12, r - l + 0.84, 0.09, 2.3, stone)
    k.box(mid, -0.03, 1.15, r - l + 0.9, 0.14, 2.3, 'flags:#cbc4b5')
  })
}

const place: Place = {
  *paint(k) {
    yield* ground(k)
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'fence') boardFence(k, line, height, name.includes('-a') ? '#77797a' : '#87725a')
      else if (kind === 'wall') gardenWall(k, line, height, brick, 'stone:#d5d2c8', depth)
      else hedge(k, line, height, depth, kind === 'field' ? '#5c8246' : '#6a9150')
      yield
    }
    yield* planting(k)
    for (const p of bollards) bollard(k, p)
    for (const p of stands) cycleStand(k, ...p)
    yield
    porch(k)
    portico(k)
    yield
    // Thorneycreek: the two gables of the garden front and the one to the south.
    onWall(k, 'w143413271', 0, (w) => timbers(k, [0, w], 5.8, 10.1))
    onWall(k, 'w143413271', 4, (w) => timbers(k, [0, w], 5.8, 10.1))
    onWall(k, 'w143413271', 19, (w) => timbers(k, [0, w], 5.8, 10.1))
    yield
    onWall(k, 'w143413266', 6, (w) => timbers(k, [0, w], 3.9, 7.4))
    onWall(k, 'w143413266', 3, (w) => timbers(k, [0, w], 3.9, 6.8, 0.9))
    onWall(k, 'w143413266', 5, () => timbers(k, [0, 5.1], 3.9, 6.8, 0.9))
    yield
    // Cream boards break the roughcast of its upper floor between the gables.
    onWall(k, 'w143413271', 2, (w) => {
      for (const y of [3.05, 5.55])
        sheet(
          k,
          [
            [0, y, 0.02],
            [w, y, 0.02],
            [w, y + 0.16, 0.02],
            [0, y + 0.16, 0.02],
          ],
          'matte:#e6dcc4'
        )
    })
  },
}
export default place
