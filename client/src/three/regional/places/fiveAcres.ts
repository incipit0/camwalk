import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import {
  blocks,
  clearOf,
  concrete,
  estateRail,
  face,
  gravel,
  markLevel,
  meadow,
  on,
  overFootway,
  paint,
  roadLevel,
  spot,
  streetLamp,
  tar,
  track,
  trimmedEdging,
  youngHedge,
} from '../eddingtonGround'
import { hedgerow } from '../cotonHedge'
import { raisedFootway } from '../footways'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { cycleStand, pave } from '../placeParts'
import { sapling, strip, tuft } from '../ruralParts'
import {
  bars,
  bayCentre,
  bays,
  benches,
  cars,
  oldHedges,
  park,
  parkHedge,
  rail,
  railHedge,
  thickets,
  young,
} from './plans/fiveAcres'

// Five Acres, the paths round the playing field and the pavilion car park.
// Car park, benches and pitches: Architects' Journal site plan, 4 July 2019,
// https://www.architectsjournal.co.uk/buildings/robin-lee-architecture-designs-10-utility-buildings-for-north-west-cambridge
// Pull-up bars and young tree: 1 August 2018, https://www.geograph.org.uk/photo/6498847
// Field, railing and hedge: 2 March 2026, https://www.geograph.org.uk/photo/8268530
// It shows no goals, so none are drawn. Hedges and trees: Environment Agency
// 1 m lidar, about 2019. The road opened later and no photograph of it was
// found. Its kerbs and lamps, the bay count, cars and path widths are estimates.
const oak = 'matte:#b19f82',
  bay = 'asphalt:#8d8c8a',
  line = 'marking:#d5dcc4'
const roads = new Set(['w454542120', 'w1547981254'])
const paths: Record<string, [half: number, finish: string]> = {
  w501347180: [1.35, gravel],
  w501347240: [1, gravel],
  w1002078861: [1, gravel],
  w920886694: [1.1, blocks],
  w1234933222: [1.2, blocks],
  w1388501061: [1.5, blocks],
}

/** Other paths that meet the gravel loop, and the red track along the avenue. */
const crossing: [string, number][] = [
  ...Object.keys(paths).map((id): [string, number] => [id, 1.6]),
  ['w1388501060', 2.3],
  ['w1002078860', 2.3],
]

const ribbon: NonNullable<Place['ribbon']> = (k, f, i, s) => {
  if (roads.has(f.id)) {
    strip(k, s, -s.half, s.half, tar, roadLevel)
    for (const side of [-1, 1]) {
      strip(k, s, side * s.half, side * (s.half + 0.17), concrete, -0.012)
      // The pavement keeps the finish of the lane beyond the monitoring centre.
      const slabs = {
        tri: (...[a, b, c, finish, uv]: Parameters<Kit['tri']>) => face(k, a, b, c, finish, uv),
        groundWall: (...wall: Parameters<Kit['groundWall']>) => k.groundWall(...wall),
      }
      if (!raisedFootway(f, i, side, s, slabs))
        strip(k, s, side * (s.half + 0.17), side * (s.half + 1.3), meadow, -0.04)
    }
    return
  }
  const path = paths[f.id]
  if (!path) return strip(k, s, -2.6, 2.6, bay, -0.026)
  const [half, finish] = path
  // Gravel lies below the paved and standard paths that it meets.
  strip(k, s, -half, half, finish, finish === blocks ? -0.021 : -0.024)
  if (finish === blocks)
    trimmedEdging(k, s, half, [
      ...Object.entries(paths).flatMap(([id, [w]]): [string, number][] => (id === f.id ? [] : [[id, w]])),
      ['w1388501060', 2.15],
      ['w430429945', 2.15],
    ])
}

/** Painted line between two map points. */
function stroke(k: Kit, a: Vec2, b: Vec2, width: number, y: number, finish: string) {
  const d = length(a, b),
    u = (-(b[1] - a[1]) / d) * (width / 2),
    v = ((b[0] - a[0]) / d) * (width / 2)
  const [p, q, r, s] = [
    [a[0] + u, a[1] + v],
    [a[0] - u, a[1] - v],
    [b[0] - u, b[1] - v],
    [b[0] + u, b[1] + v],
  ].map(([x, z]): [number, number, number] => [x, y, z])
  face(k, p, q, r, finish)
  face(k, p, r, s, finish)
}

/** Football markings inside a mapped pitch. Sizes follow its length. */
function pitch(k: Kit, corners: [Vec2, Vec2, Vec2, Vec2], margin: number, full: boolean) {
  const [o, a, , b] = corners,
    long = length(o, a),
    wide = length(o, b)
  const at = (u: number, v: number): Vec2 => [
    o[0] + ((a[0] - o[0]) * u) / long + ((b[0] - o[0]) * v) / wide,
    o[1] + ((a[1] - o[1]) * u) / long + ((b[1] - o[1]) * v) / wide,
  ]
  const draw = (...points: Vec2[]) =>
    points.slice(1).forEach((p, i) => stroke(k, at(...points[i]), at(...p), 0.11, -0.032, line))
  const L = long - margin,
    W = wide - margin,
    mid = wide / 2
  draw([margin, margin], [L, margin], [L, W], [margin, W], [margin, margin])
  draw([long / 2, margin], [long / 2, W])
  const boxes = full
    ? [
        [16.5, 20.16],
        [5.5, 9.16],
      ]
    : [[6, 6]]
  for (const [depth, half] of boxes)
    for (const end of [margin, L]) {
      const inside = end === margin ? end + depth : end - depth
      draw([end, mid - half], [inside, mid - half], [inside, mid + half], [end, mid + half])
    }
  const radius = full ? 9.15 : 3,
    steps = full ? 28 : 16
  draw(
    ...Array.from({ length: steps + 1 }, (_, i): Vec2 => {
      const turn = (i / steps) * Math.PI * 2
      return [long / 2 + radius * Math.cos(turn), mid + radius * Math.sin(turn)]
    })
  )
}

function carPark(k: Kit) {
  const area = (s: number, S: number, t: number, T: number) => [park(s, t), park(S, t), park(S, T), park(s, T)]
  pave(k, area(-2.6, 39.7, -2.9, 8), -0.024, bay)
  pave(k, area(-2.1, 3.1, 8, 10.1), -0.024, bay)
  pave(k, area(-4.7, -2.7, 0.2, 7), -0.03, blocks)
  terrain(k, () => {
    // Flush kerb round the asphalt, open at the entrance and the pavilion path.
    for (const [a, b] of [
      [park(-2.6, -2.9), park(-2.6, 8)],
      [park(3.1, 8), park(39.7, 8)],
      [park(39.7, 8), park(39.7, -2.9)],
      [park(39.7, -2.9), park(-2.6, -2.9)],
    ])
      stroke(k, a, b, 0.14, -0.014, concrete)
    for (const s of bays) stroke(k, park(s, 3.1), park(s, 7.9), 0.1, -0.014, paint)
    // Hatched margin and end strip of the wide bay.
    stroke(k, park(6.1, 3.1), park(6.1, 7.9), 0.1, -0.014, paint)
    for (let t = 3.4; t < 7.4; t += 0.8) stroke(k, park(6.1, t), park(7.2, t + 0.55), 0.1, -0.014, paint)
  })
}
/** Bars of rising height between four squared timber posts. */
function pullUpBars(k: Kit) {
  const [x, z] = bars
  terrain(k, () => {
    const worn = Array.from({ length: 10 }, (_, i): Vec2 => {
      const a = (i / 10) * Math.PI * 2
      return [x + Math.cos(a) * (2.7 + (i % 3) * 0.25), z + Math.sin(a) * (1.9 + (i % 2) * 0.3)]
    })
    k.convexGround(worn.reverse(), -0.036, 'aggregate:#a18a68')
    k.at(x, 0, z, yawOf([-1.7, 1.05], [1.7, -1.05]), () => {
      const posts = [2.05, 2.35, 2.62, 2.5]
      posts.forEach((h, i) => {
        const u = (i - 1.5) * 1.25
        k.box(u, h / 2 - 0.1, 0, 0.13, h + 0.2, 0.13, oak)
        if (i < 3) k.rod(u, h - 0.16, 0, u + 1.25, h - 0.16, 0, 0.018, 'metal:#8b8f90', 6)
      })
    })
  })
}
function bench(k: Kit, x: number, z: number, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-0.7, 0.7]) {
        k.box(s, 0.2, 0, 0.09, 0.5, 0.42, oak)
        k.box(s, 0.62, -0.2, 0.09, 0.5, 0.07, oak, -0.14)
      }
      for (const v of [-0.12, 0.02, 0.16]) k.box(0, 0.46, v, 1.8, 0.04, 0.12, oak)
      for (const y of [0.64, 0.79]) k.box(0, y, -0.18 - (y - 0.64) * 0.14, 1.8, 0.11, 0.035, oak, -0.14)
    })
  )
}

const place: Place = {
  at: [-1812, -1940],
  reach: 125,
  *paint(k) {
    carPark(k)
    yield
    // Cars face the avenue. Four of them leave most bays free.
    for (const [i, tint] of cars) {
      const scale = 1 - (tint % 3) * 0.058,
        height = tint % 2 ? 1.05 : 0.982
      const yaw = Math.atan2(-0.7915, -0.6112)
      parkedCar(k, {
        way: 'w501347245',
        segment: 1,
        centre: park(bayCentre(i), 5.5),
        yaw,
        paint: tint,
        scale,
        height,
        panels: [],
      })
      yield
    }
    for (let i = 0; i < 5; i++) {
      const [x, z] = park(-3.6, 1.2 + i * 1.2)
      terrain(k, () => k.at(x, 0, z, Math.atan2(-0.7915, -0.6112), () => cycleStand(k, 0, 0)))
    }
    youngHedge(k, parkHedge)
    yield
    estateRail(k, rail)
    youngHedge(k, railHedge)
    yield
    for (const hedge of oldHedges) {
      hedgerow(
        k,
        hedge.map(([x, z], i) => [x, z, 3.2 + ((i * 5) % 4) * 0.3, 2.8])
      )
      yield
    }
    for (const edge of thickets)
      hedgerow(
        k,
        edge.map(([x, z], i) => [x, z, 2 + i * 0.4, 2.6])
      )
    yield
    for (const [i, tree] of young.entries()) {
      sapling(k, ...tree)
      if (i % 9 === 8) yield
    }
    terrain(k, () =>
      pitch(
        k,
        [
          [-1748.7, -1947.5],
          [-1690.2, -2028.3],
          [-1741.6, -2065.3],
          [-1800.1, -1984.5],
        ],
        3,
        true
      )
    )
    yield
    terrain(k, () => {
      const small: [Vec2, Vec2, Vec2, Vec2][] = [
        [
          [-1789.4, -1896.5],
          [-1763.6, -1930.2],
          [-1784, -1945.7],
          [-1809.8, -1912],
        ],
        [
          [-1816.1, -1914.8],
          [-1789.9, -1949.1],
          [-1811.1, -1965.2],
          [-1837.3, -1930.9],
        ],
      ]
      for (const corners of small) pitch(k, corners, 1.5, false)
      // Give way to the avenue. Drivers keep to the south-west side.
      for (const s of [3.35, 3.75])
        for (let r = 0.15; r < 2.7; r += 0.9)
          stroke(k, spot('w454542120', s, r), spot('w454542120', s, r + 0.6), 0.2, markLevel, paint)
    })
    yield
    // The shared path along the avenue crosses the pavement of the road.
    overFootway(k, 'w454542120', 1, [
      ['w430429945', 0, 2.06, track],
      ['w430429945', -2.06, 0, blocks],
    ])
    yield
    pullUpBars(k)
    for (const spec of benches) bench(k, ...spec)
    for (let s = 11; s < 24; s += 2) {
      const [x, z] = spot('w454542120', s, -6)
      terrain(k, () => k.box(x, 0.2, z, 0.13, 0.7, 0.13, 'matte:#b3a486', 0, 0.66))
    }
    for (const [id, stations, r] of [
      ['w454542120', [32, 63, 94, 125], 4.9],
      ['w1547981254', [16, 47, 78], -4.9],
    ] as const)
      for (const s of stations) {
        const { x, z, yaw } = on(id, s, r)
        streetLamp(k, x, z, yaw + (r > 0 ? Math.PI : 0), 6)
      }
    yield
    // Uncut grass on the outside of the gravel loop and round the bars.
    const rand = rng(501347180)
    for (let s = 2, n = 0; s < 174; s += 0.9 + rand(0.9), n++) {
      const [x, z] = spot('w501347180', s, (s < 60 ? 1 : -1) * (1.8 + rand(1.3)))
      if (!clearOf(crossing, x, z)) continue
      tuft(k, x, z, 0.2 + rand(0.2), n % 2 ? 'matte:#8c9850' : 'matte:#a4985c')
      if (n % 40 === 39) yield
    }
  },
  ribbon,
}
export default place
