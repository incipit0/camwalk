import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { raisedFootway } from '../footways'
import { bollard, cycle } from '../madingleyFurniture'
import type { Place } from '../placePainters'
import { gardenWall, lampColumn, pave, shrub } from '../placeParts'
import { prioryTerrace } from '../prioryTerraceHomes'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import {
  cabinets,
  corner,
  front,
  frontWalls,
  gaps,
  islands,
  lamps,
  mast,
  piers,
  road,
  wallLine,
  yard,
} from './plans/prioryTerrace'

// Nos 68 to 80 Huntingdon Road and 128 m of the road in front of them.
// Fronts and the corner of Priory Street: Geograph 5137794 (30 September 2016),
// which shows Nos 68 and 70. Depths, eaves, ridges, the gable of No. 80 and the
// rear wings: 1 m lidar, December 2019. Lanes, verge, island, parking strip, lamps,
// mast and cabinets: Geograph 6663670 and 6674899 (24 September 2019).
// The mapped road is narrower than the real one, so the parking strip lies behind
// the raised paving and the verge covers it on the college side.
// Estimates: the fronts of Nos 72 to 80, all door colours but two, the roof lights,
// the rear openings, forecourts and the spacing of lamps and symbols.
// https://www.geograph.org.uk/photo/5137794
// https://www.geograph.org.uk/photo/6663670
// https://www.geograph.org.uk/photo/6674899
const red = 'asphalt:#a5665c',
  white = 'marking:#dcdacf',
  steel = 'metal:#8d9292',
  turf = 'grass:#7d9c52',
  gault = 'stock:#b7baac'
/** Paint lies above the road, which is 9 mm below the ground. */
const lane = -0.003,
  line = 0.003
/** The lanes run on past the last station into those of newHallForecourt. The verge starts at the college exit. */
const [first, last, verge] = [-10, 118, -29.7]

const way = region.roads.find((f) => f.id === 'w128541167')!
// Stations run from Westfield Road, at the start of the fourth segment.
const parts = [2, 3, 4].map((i) => {
  const section = roadSection(way, i)
  return { i, section, start: i === 2 ? -section.d : i === 3 ? 0 : length(way.points[3], way.points[4]) }
})
/** Paint between two stations and two offsets, which may change along the way. */
function band(k: Kit, s: number, S: number, from: number | Vec2, to: number | Vec2, finish: string, y: number) {
  for (const { section, start } of parts) {
    const a = Math.max(s, start),
      b = Math.min(S, start + section.d)
    if (b - a < 0.01) continue
    const at = (r: number | Vec2): number | Vec2 =>
      typeof r === 'number' ? r : ([a, b].map((v) => r[0] + ((r[1] - r[0]) * (v - s)) / (S - s)) as Vec2)
    strip(k, section, at(from), at(to), finish, y, (a - start) / section.d, (b - start) / section.d)
  }
}
const stand = (k: Kit, s: number, o: number, paint: () => void, turn = 0) => {
  const [x, z] = road(s, o)
  terrain(k, () => k.at(x, 0, z, yawOf(road(s, 0), road(s + 0.5, 0)) + turn, paint))
}

function* carriageway(k: Kit) {
  for (const side of [-1, 1]) {
    terrain(k, () => {
      const kerb = side * 3.97,
        edge = side * 2.5
      band(k, first + 5, last, edge, kerb, red, lane)
      band(k, first, first + 5, [side * 3.9, edge], kerb, red, lane)
    })
    yield
    // The line breaks across side roads and the college drive.
    const mouths: Vec2[] =
      side < 0
        ? [
            [-5, 5],
            [92, 104],
          ]
        : [[80, 90]]
    terrain(k, () => {
      const mark = (s: number, S: number) => band(k, s, S, side * 2.45, side * 2.56, white, line)
      let from = first + 5
      for (const [a, b] of [...mouths, [last, last]]) {
        if (a > from) mark(from, a)
        if (b < last) for (let s = a + 0.5; s < b - 0.6; s += 2) mark(s, s + 1)
        from = b
      }
    })
    yield
    for (const s of side < 0 ? [18, 58, 108] : [30, 70, 109]) {
      const [x, z] = road(s, side * 3.25)
      // Riders keep left, so the college side leads out of town.
      terrain(k, () => cycle(k, x, z, side < 0 ? Math.atan2(-0.752, -0.6592) : Math.atan2(0.752, 0.6592)))
      yield
    }
  }
  // Hatching leads to the refuge from both sides.
  terrain(k, () => {
    for (const [s, S] of [
      [53, 65.8],
      [85, 72.2],
    ])
      for (const side of [-1, 1]) {
        const ends: Vec2 = s < S ? [side * 0.16, side * 0.62] : [side * 0.62, side * 0.16]
        band(k, Math.min(s, S), Math.max(s, S), ends, ends.map((o) => o + side * 0.1) as Vec2, white, line)
      }
  })
  yield
  for (const [s, r] of [
    [57, 0.3],
    [59.5, 0.4],
    [62, 0.48],
    [64.5, 0.56],
    [73.6, 0.56],
    [76, 0.48],
    [78.5, 0.4],
    [81, 0.3],
  ])
    stand(k, s, 0, () => k.box(0, line - 0.002, 0, 2.6 * r, 0.004, 0.1, white, 0, -0.9))
  yield
}

/** Kerbed stone pad with chamfered ends, for a bollard or the lit column. */
function refuge(k: Kit, s: number, column: boolean) {
  stand(k, s, 0, () => {
    const ring: Vec2[] = [
      [-0.95, 0.28],
      [-0.65, 0.58],
      [0.65, 0.58],
      [0.95, 0.28],
      [0.95, -0.28],
      [0.65, -0.58],
      [-0.65, -0.58],
      [-0.95, -0.28],
    ]
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % 8]
      k.groundWall(
        [a[0], -0.03, a[1]],
        [a[0], 0.11, a[1]],
        [b[0], 0.11, b[1]],
        [b[0], -0.03, b[1]],
        'stone:#9a948a'
      )
    })
    k.convexGround(ring, 0.11, 'stone:#aaa498')
    k.at(0, 0.1, 0, Math.PI / 2, () => bollard(k, 0, column ? -0.4 : 0, 0))
    if (!column) return
    k.cyl(0.35, 2.9, 0, 0.05, 0.065, 5.7, steel, 10)
    k.ball(0.35, 5.9, 0, 0.21, 0.21, 0.21, '#f1efe7')
    k.cyl(0.35, 5.7, 0, 0.1, 0.07, 0.1, steel, 10)
  })
}

function* edges(k: Kit) {
  // Grass covers the raised strip on the college side, behind its kerb.
  type P = [number, number, number]
  const mix = (a: P, b: P, t: number): P => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]
  for (const { i, section, start } of parts) {
    const quads: P[][] = []
    raisedFootway(way, i, 1, section, undefined, (...quad) => quads.push(quad))
    const [ux, uz] = [way.points[i + 1][0] - way.points[i][0], way.points[i + 1][1] - way.points[i][1]]
    const station = (p: P) =>
      start + ((p[0] - way.points[i][0]) * ux + (p[2] - way.points[i][1]) * uz) / section.d
    for (const [a, b, c, d] of quads) {
      const s = station(a),
        S = station(d)
      const t = Math.max(0, (verge - s) / (S - s)),
        u = Math.min(1, (last - s) / (S - s))
      if (u - t < 0.001) continue
      const lift = (p: P): P => [p[0], p[1] + 0.006, p[2]]
      const kerb = 0.19 / 1.88
      const p = lift(mix(mix(a, d, t), mix(b, c, t), kerb)),
        q = lift(mix(b, c, t)),
        r = lift(mix(b, c, u)),
        v = lift(mix(mix(a, d, u), mix(b, c, u), kerb))
      // A short bank hides the raw back of the strip.
      const foot = (p: P, q: P): P => {
        const size = 0.35 / Math.hypot(q[0] - p[0], q[2] - p[2])
        return [q[0] + (q[0] - p[0]) * size, -0.034, q[2] + (q[2] - p[2]) * size]
      }
      const [e, f] = [foot(p, q), foot(v, r)]
      terrain(k, () => {
        k.tri(p, q, r, turf)
        k.tri(p, r, v, turf)
        k.tri(q, e, f, turf)
        k.tri(q, f, r, turf)
      })
      yield
    }
  }
  // The strip drops to the road at each junction. Grass covers the level parts too.
  terrain(k, () => {
    for (const [s, S] of [
      [verge, 82],
      [88, last],
    ])
      band(k, s, S, 4.19, 5.9, turf, -0.028)
  })
  yield
  // Old concrete parking strip and its channel of setts, up to the mapped flags
  terrain(k, () => {
    band(k, 6.6, 93.4, -6.32, -5.86, 'setts:#a59f94', -0.026)
    band(k, 6.6, 93.4, [-8.62, -9.74], -6.3, 'aggregate:#cdc0a6', -0.027)
  })
  yield
}

function* furniture(k: Kit) {
  for (const [i, s] of islands.entries()) refuge(k, s, !i)
  yield
  for (const [s, o] of lamps) {
    const [x, z] = road(s, o)
    lampColumn(k, x, z, o > 0 ? Math.atan2(0.6592, -0.752) : Math.atan2(-0.6592, 0.752), 8)
  }
  yield
  stand(k, ...mast, () => {
    k.cyl(0, 0.75, 0, 0.17, 0.17, 1.6, '#8f9494', 12)
    k.cyl(0, 6.7, 0, 0.11, 0.14, 10.6, '#a3a8a8', 12)
    k.cyl(0, 11.4, 0, 0.15, 0.15, 1.5, '#b2b6b5', 12)
  })
  for (const [s, o] of cabinets)
    stand(k, s, o, () => {
      k.box(0, 0.62, 0, 0.95, 1.36, 0.44, 'enamel:#33473a')
      k.box(0, 1.32, 0, 1, 0.06, 0.5, 'enamel:#2b3c31')
      k.box(0, 0.68, -0.225, 0.02, 1.1, 0.012, '#1f2b23')
    })
  yield
}

function* forecourts(k: Kit) {
  // Gravel behind the walls, with a tiled path to each door
  pave(k, [front(0, wallLine), front(43.6, wallLine), front(43.6, 0), front(0, 0)], -0.034, 'aggregate:#b9ab94')
  for (const [a, b] of gaps)
    pave(
      k,
      [front(a, wallLine + 0.12), front(b, wallLine + 0.12), front(b, 0), front(a, 0)],
      -0.026,
      'flags:#b99a86'
    )
  yield
  frontWalls.forEach((run, i) => gardenWall(k, run, 0.62 + (i % 2) * 0.08, gault, 'stone:#bdb4a3', 0.22))
  gardenWall(k, corner, 0.7, gault, 'stone:#bdb4a3', 0.22)
  yield
  terrain(k, () => {
    const pier = (u: number, h: number) => {
      const [x, z] = front(u, wallLine)
      k.at(x, 0, z, -0.7027, () => {
        k.box(0, h / 2 - 0.1, 0, 0.35, h + 0.2, 0.35, gault)
        k.box(0, h + 0.04, 0, 0.43, 0.08, 0.43, 'stone:#bdb4a3')
      })
    }
    for (const u of piers) pier(u, 0.92)
    for (const [a, b] of gaps) for (const u of [a - 0.12, b + 0.12]) pier(u, 0.98)
    pier(43.5, 1.15)
  })
  yield
  for (const [u, size, tint] of [
    [1, 0.55, '#5c7a45'],
    [9.9, 0.6, '#4e6c3b'],
    [14.7, 0.6, '#6b8449'],
    [18.6, 0.5, '#547240'],
    [22.6, 0.6, '#4e6c3b'],
    [27, 0.55, '#7b8f4d'],
    [30.8, 0.55, '#5c7a45'],
    [34.5, 0.65, '#456437'],
    [39.3, 0.65, '#456437'],
    [43, 0.55, '#547240'],
  ] as const) {
    shrub(k, ...front(u, 0.5), size, tint)
    yield
  }
  // Yard wall along Priory Street, with a plank gate
  gardenWall(k, yard, 1.95, gault, 'stone:#b4a995', 0.22)
  const [x, z] = front(42.72, -14)
  terrain(k, () =>
    k.at(x, 0, z, yawOf(...(yard as [Vec2, Vec2])), () => {
      for (const s of [-1, 1]) k.box(s * 0.66, 1.1, 0, 0.36, 2.4, 0.36, gault)
      k.box(0, 0.98, 0.1, 0.96, 1.98, 0.05, '#2b2c2a')
      k.box(0, 2.06, 0.02, 1, 0.16, 0.24, 'stone:#b4a995')
    })
  )
  yield
}

const place: Place = {
  *paint(k) {
    yield* carriageway(k)
    yield* edges(k)
    yield* furniture(k)
    yield* forecourts(k)
  },
  homes: { w158289155: prioryTerrace },
}
export default place
