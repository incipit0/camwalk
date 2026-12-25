import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { absolute, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { raisedFootway } from '../footways'
import { busStop, cycle } from '../madingleyFurniture'
import { bush, bushes, type Leaves } from '../margaretPlants'
import { brick, brickWall, concrete, edge, wall, weathered, type Part } from '../newHallRanges'
import type { Place } from '../placePainters'
import { along, cycleStand, gardenWall, lampColumn, pave, sheet, stack, type P3 } from '../placeParts'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import { glass, hole, level, quad } from '../wychfieldParts'
import {
  beds,
  boxes,
  busFlag,
  gateway,
  kerbs,
  lamps,
  leaf,
  lodge,
  pier,
  postBox,
  railings,
  road,
  round,
  screens,
  stands,
  steps,
  walls,
} from './plans/newHallForecourt'

// Forecourt of Murray Edwards College, its edge on Huntingdon Road and the
// rectory beside it. Lines come from OpenStreetMap and heights from Environment
// Agency 1 m lidar. Paving, planters, hornbeams and the steps: Kim Fyson, 12
// July 2013, https://www.geograph.org.uk/photo/4029059. Gate, walls, railings,
// lamps, verge and lanes: N Chadwick, 24 September 2019,
// https://www.geograph.org.uk/photo/6674885 and
// https://www.geograph.org.uk/photo/6674883. Rectory: Keith Edkins, 20 June 2008,
// https://www.geograph.org.uk/photo/851687
// Five steps lead up to the lodge. The walk is level there, so each step is only
// a pale edge in the paving. The rear of the rectory, its door colours and the
// places of single plants, stands and symbols are estimated.
// Small grey concrete blocks in running courses
const setts = 'setts:#c9d3e2',
  flags = 'flags:#bdb7aa',
  edging = 'plaster:#d8d3c7',
  red = 'asphalt:#a5665c',
  line = 'marking:#dcdacf',
  turf = 'grass:#7d9c52',
  tarmac = 'asphalt:#8b8985',
  iron = 'metal:#24282a',
  hoop = 'enamel:#e4e4df'
/** The verge lies this far above the raised strip that it covers. */
const over = 0.006
const evergreen: Leaves = { core: ['#4d6a3a', '#567341'], tints: ['#9fb584', '#8ba673', '#b3c396'] }
const laurel: Leaves = { core: ['#58783a', '#4f6e36'], tints: ['#a5bd6c', '#93ad5e', '#b8c983'] }
const berried: Leaves = { core: ['#566a40'], tints: ['#93a678', '#a4b189', '#a9705f'] }
const lavender: Leaves = { core: ['#5f7350'], tints: ['#a8b598', '#93a387', '#9384ab'] }

const [west, east] = ['w128541167', 'w1032682165'].map((id) => region.roads.find((f) => f.id === id)!)
const parts = [
  [west, 4],
  [west, 5],
  [east, 0],
].map(([f, n]) => {
  const [way, i] = [f as Feature, n as number]
  // Stations count from the bend where the two ways meet.
  const start =
    way === east ? 0 : -way.points.slice(i + 1).reduce((d, p, j) => d + length(way.points[i + j], p), 0)
  return { way, i, section: roadSection(way, i), start }
})
/** The lanes run on from those of Nos 80 to 68. The verge stops at the lodge drive. */
const [first, last, lawn] = [-135.56, 53, -62]
/** Paint between two stations and two offsets, which may change along the road. */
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

function* carriageway(k: Kit) {
  for (const side of [-1, 1]) {
    terrain(k, () => {
      const kerb = side * 3.97,
        edge = side * 2.5
      band(k, first, last - 5, edge, kerb, red, -0.003)
      band(k, last - 5, last, [edge, side * 3.9], kerb, red, -0.003)
    })
    yield
    terrain(k, () => {
      const mark = (s: number, S: number) => band(k, s, S, side * 2.45, side * 2.56, line, 0.003)
      // Broken at the two drives, and at Benson Street across the road
      const mouths: Vec2[] = [side < 0 ? [-75, -62] : [-102, -90], [29, 38.6]]
      let from = first
      for (const [a, b] of mouths) {
        mark(from, a)
        for (let s = a + 0.6; s < b - 0.6; s += 2) mark(s, s + 1)
        from = b
      }
      mark(from, last - 5)
    })
    yield
    for (const s of [-84, -38, 12]) {
      const [x, z] = road(s, side * 3.25),
        [a, b] = [road(s, 0), road(s + 1, 0)]
      terrain(k, () => cycle(k, x, z, Math.atan2(side * (a[0] - b[0]), side * (a[1] - b[1]))))
      yield
    }
  }
}

/**
 * Paved strip for permit parking opposite the college. Its line and use come
 * from way 1292710970 on OpenStreetMap, and the bays along it are estimated.
 */
function* parking(k: Kit) {
  // It runs under the edge of the mapped footway, which comes nearer at the south-east end.
  terrain(k, () => {
    band(k, -50, 30, -5.8, -11.5, 'asphalt:#9b968e', -0.036)
    band(k, 30, 40, -5.8, [-11.5, -10.7], 'asphalt:#9b968e', -0.036)
  })
  yield
  terrain(k, () => band(k, -49, 39, -8, -10.2, 'setts:#b3b4b6', -0.03))
  yield
  terrain(k, () => {
    band(k, -49, 39, -7.94, -8.04, line, -0.024)
    for (let i = 0; i <= 16; i++) band(k, -49 + 5.5 * i - 0.05, -48.95 + 5.5 * i, -8, -10.2, line, -0.024)
  })
  yield
}

/** Axis of the mapped footway on the college side, in metres from the axis of the road. */
const footway = region.roads.find((f) => f.id === 'w1539062231')!
const walk = footway.points
  .map(([x, z]): Vec2 => {
    const [dx, dz] = [x + 571, z + 1197.9],
      s = 0.7775 * dx + 0.6289 * dz
    return s < 0 ? [0.7618 * dx + 0.648 * dz, 0.7618 * dz - 0.648 * dx] : [s, 0.7775 * dz - 0.6289 * dx]
  })
  .filter(([s]) => s > -110 && s < 90)
  .sort((a, b) => a[0] - b[0])
function axis(s: number) {
  const i = Math.max(
    1,
    walk.findIndex((p) => p[0] >= s)
  )
  const [a, b] = [walk[i - 1], walk[i]]
  return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0])
}

/** Grass behind the kerb, then an asphalt footway that falls to the map's own. */
function* verge(k: Kit) {
  const mix = (a: P3, b: P3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as P3
  for (const { way, i, section, start } of parts) {
    const quads: P3[][] = []
    raisedFootway(way, i, 1, section, undefined, (...quad) => quads.push(quad))
    const [a, b] = [way.points[i], way.points[i + 1]]
    const station = (p: P3) =>
      start + ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[1]) * (b[1] - a[1])) / section.d
    for (const [p, q, r, v] of quads) {
      // The offset of the footway changes slowly, so cut each run into short lengths.
      const [s, S] = [station(p), station(v)],
        from = Math.max(0, (lawn - s) / (S - s)),
        to = Math.min(1, (last + 2 - s) / (S - s))
      if (to - from < 0.001) continue
      const n = Math.max(1, Math.ceil(((to - from) * (S - s)) / 6))
      for (let j = 0; j < n; j++) {
        const [t, u] = [j, j + 1].map((w) => from + ((to - from) * w) / n)
        const cut = (w: number) => {
          const kerb = mix(p, v, w),
            back = mix(q, r, w),
            o = axis(s + (S - s) * w),
            at = (share: number): P3 => {
              const [x, y, z] = mix(kerb, back, share)
              return [x, y + over, z]
            },
            inner = Math.min(1, (o - 0.98 - section.half) / 1.88)
          const [x, z] = road(s + (S - s) * w, o + 1)
          return { edge: at(0.1), share: inner, inner: at(inner), back: at(1), outer: [x, -0.013, z] as P3 }
        }
        const [c, d] = [cut(t), cut(u)]
        terrain(k, () => {
          const face = (a: P3, b: P3, c: P3, d: P3, finish: string) => {
            k.tri(a, b, c, finish)
            k.tri(a, c, d, finish)
          }
          face(c.edge, c.inner, d.inner, d.edge, turf)
          // The mapped footway leaves the raised strip at either end.
          if (c.share < 0.999) k.tri(c.inner, c.back, d.back, tarmac)
          if (d.share < 0.999) k.tri(c.inner, d.back, d.inner, tarmac)
          face(c.back, c.outer, d.outer, d.back, tarmac)
        })
        yield
      }
    }
  }
}

const arc = (a: number, b: number, r: number, n = 11) =>
  Array.from({ length: n + 1 }, (_, i) => lodge(a + ((b - a) * i) / n, r))
/** One level strip along a line, `d` wide, with mitred bends. */
function rule(k: Kit, points: Vec2[], d: number, y: number, finish: string) {
  const sides = points.map((p, i): [P3, P3] => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
    const unit = (u: Vec2, v: Vec2): Vec2 => {
      const w = length(u, v)
      return w ? [(v[0] - u[0]) / w, (v[1] - u[1]) / w] : [0, 0]
    }
    const [e, f] = [unit(a, p), unit(p, b)],
      [u, v] = [e[0] + f[0], e[1] + f[1]],
      // An end has one neighbour, so its sum is 1 m long. A bend needs a longer mitre.
      size = Math.hypot(u, v),
      half = a === p || b === p ? d / 2 : d / size
    const [x, z] = [(v / size) * half, (-u / size) * half]
    return [
      [p[0] - x, y, p[1] - z],
      [p[0] + x, y, p[1] + z],
    ]
  })
  terrain(k, () =>
    sides.slice(1).forEach(([c, e], i) => {
      const [a, b] = sides[i]
      k.tri(a, c, e, finish)
      k.tri(a, e, b, finish)
    })
  )
}

function* paving(k: Kit) {
  pave(
    k,
    [
      [-557.5, -1121.3],
      [-549.7, -1117],
      [-548, -1116.5],
      [-533.6, -1134.1],
      [-535.6, -1135.7],
      [-541.5, -1135.4],
      [-543.6, -1136.8],
      [-548.9, -1137.1],
      [-551.3, -1138.2],
      [-552.8, -1140.9],
      [-556.3, -1147],
      [-560.8, -1151.5],
      [-559.5, -1155.5],
      [-556.2, -1159.8],
      [-553.1, -1162.4],
      gateway(2.6, 2.4),
      gateway(1.45, 0),
      road(35.6, 7),
      road(31.3, 7),
      gateway(-1.45, 0),
      [-553.6, -1170],
      [-555.8, -1167.5],
      [-574.6, -1141.5],
      [-573.6, -1142.7],
      lodge(-40.7, 8.5),
      ...arc(-25, 30, 7.2),
      lodge(43.2, 8.7),
      [-570.7, -1128.6],
    ],
    -0.014,
    setts
  )
  // The footway runs up to the walls on both sides of the gate.
  pave(
    k,
    [
      [-574.2, -1189.5],
      [-553.7, -1172.6],
      [-547.4, -1167.4],
      [-526.1, -1148.9],
      road(64.5, 6.6),
      road(33, 6.6),
      road(2.6, 6.2),
    ],
    -0.02,
    tarmac
  )
  yield
  // Floor behind the glass front
  pave(
    k,
    [...arc(-25, 30, 7.2), lodge(43.2, 8.6), ...arc(62, -58, 4.3), lodge(-40.7, 8.4)],
    -0.014,
    'flags:#a69d8c'
  )
  // Landing of the lodge
  pave(
    k,
    [
      ...arc(-25, 30, 7.2),
      lodge(43.2, 8.7),
      [-570.7, -1128.6],
      [-568.5, -1128.3],
      ...arc(35, -40, steps[0]),
      [-569.9, -1143.2],
      [-571.8, -1144.9],
      [-573.6, -1142.7],
      lodge(-40.7, 8.5),
    ],
    -0.008,
    flags
  )
  yield
  for (const [i, r] of steps.entries()) {
    rule(k, arc(29 - i * 0.4, -29.5 + i * 0.4, r + 0.17, 12), 0.35, -0.008, 'flags:#cbc5b7')
    rule(k, arc(29 - i * 0.4, -29.5 + i * 0.4, r, 12), 0.07, -0.002, i ? '#8d877a' : '#77726a')
    yield
  }
  for (const run of kerbs) rule(k, run, 0.16, -0.008, edging)
  yield
  // Path from the small gate past the fire stair to the door of the long range
  rule(
    k,
    [
      [-582.1, -1197.8],
      [-584.7, -1191.5],
      [-584.3, -1187],
      [-581.4, -1184.3],
    ],
    1.3,
    -0.018,
    'flags:#b7b1a4'
  )
  yield
}

/** Flowers on short stems over a bed of leaves. `on` gives a point of the bed from two shares. */
function flowers(
  k: Kit,
  on: (u: number, v: number) => Vec2,
  y: number,
  n: number,
  tints: string[],
  tall = 0.3
) {
  absolute(k, () => {
    for (let i = 0; i < n; i++) {
      const [x, z] = on((i * 0.618) % 1, (i * 0.7549) % 1),
        base = terrainHeight(x, z) + y
      if (!(i % 4)) clump(k, [x, base, z], tall * 0.95, 0.42, '#8fae6c', { seed: i, cards: 5 })
      const top = base + tall * (0.85 + ((i * 0.37) % 1) * 0.4),
        r = 0.045,
        a = i * 1.3,
        [c, s] = [Math.cos(a) * r, Math.sin(a) * r],
        tint = 'matte:' + tints[i % tints.length]
      k.tri([x - c, top, z - s], [x + c, top, z + s], [x, top + 0.09, z], tint)
      k.tri([x - s, top, z + c], [x + s, top, z - c], [x, top + 0.09, z], tint)
      k.tri([x - c, top, z - s], [x, top - 0.05, z], [x + c, top, z + s], tint)
      k.tri([x - s, top, z + c], [x, top - 0.05, z], [x + s, top, z - c], tint)
    }
  })
}

function* planting(k: Kit) {
  const [x, z, r] = round,
    rim = Array.from({ length: 17 }, (_, i): Vec2 => {
      const a = (-i * Math.PI) / 8
      return [x + (r - 0.12) * Math.cos(a), z + (r - 0.12) * Math.sin(a)]
    })
  along(k, rim, 3, (size) => {
    k.box(0, 0.15, 0, size + 0.06, 0.54, 0.24, weathered)
    k.box(0, 0.45, 0, size + 0.09, 0.09, 0.4, concrete)
  })
  yield
  pave(k, rim.slice(0, 16), 0.36, 'gravel:#6b5b49')
  const spot =
    (from: number, to: number) =>
    (u: number, v: number): Vec2 => {
      const [a, d] = [u * 2 * Math.PI, from + (to - from) * Math.sqrt(v)]
      return [x + d * Math.cos(a), z + d * Math.sin(a)]
    }
  flowers(k, spot(0.3, 2.4), 0.36, 150, ['#b3262f', '#c4343a', '#a81f2c', '#c93f35'])
  yield
  bush(k, x, z, 1.1, 1.1, evergreen)
  yield
  for (const [bx, bz, yaw, w] of boxes) {
    terrain(k, () =>
      k.at(bx, 0, bz, yaw, () => {
        k.box(0, 0.26, 0, w, 0.62, 0.8, 'matte:#c9c6bd')
        for (const s of [-1, 1]) k.box((s * (w - 0.08)) / 2, 0.28, 0, 0.12, 0.66, 0.86, 'matte:#b9b6ad')
        k.box(0, 0.575, 0, w - 0.2, 0.02, 0.64, 'gravel:#5c4e3f')
      })
    )
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
    flowers(
      k,
      (u, v) => {
        const [a, b] = [(u - 0.5) * (w - 0.3), (v - 0.5) * 0.6]
        return [bx + a * c + b * s, bz - a * s + b * c]
      },
      0.58,
      44,
      ['#c23a3f', '#ece6de', '#d9616b', '#efe9dd'],
      0.22
    )
    yield
  }
  // Clay pots below the fascia
  for (const [i, [turn, d]] of (
    [
      [37, 8.35],
      [33, 7.95],
      [-28, 7.85],
      [-32.5, 8.2],
      [-37, 8.6],
    ] as Vec2[]
  ).entries()) {
    const [px, pz] = lodge(turn, d)
    terrain(k, () => k.cyl(px, 0.2, pz, 0.24, 0.17, 0.42, 'matte:#a9644a', 12))
    bush(k, px, pz, 0.85 - (i % 2) * 0.15, 0.5, i % 2 ? lavender : evergreen)
    yield
  }
  for (const [i, run] of beds.entries()) {
    gardenWall(k, run, 0.55, brick, concrete, 0.26)
    yield
    if (i) continue
    for (const t of [0.12, 0.34, 0.58, 0.82]) {
      const [a, b] = run
      bush(k, a[0] + (b[0] - a[0]) * t - 1.1, a[1] + (b[1] - a[1]) * t - 0.6, 1 + t * 0.4, 1.3, evergreen)
      yield
    }
  }
  // Laurel and other evergreens stand well above the walls beside the gate.
  for (const { line, depth, height, leaves } of screens) {
    bushes(k, line, depth, height, { laurel, evergreen, berried }[leaves])
    yield
  }
  // Garden of the rectory, seen over its inner wall
  for (const [sx, sz, h, w] of [
    [-540.2, -1137.6, 1.2, 1.4],
    [-554.3, -1147.2, 1.5, 1.5],
    [-551.2, -1143.4, 1.3, 1.3],
  ]) {
    bush(k, sx, sz, h, w, evergreen)
    yield
  }
}

/** Upright bar as two crossed faces. */
function bar(k: Kit, x: number, y: number, Y: number, w: number, finish: string, z = 0) {
  quad(k, x - w / 2, x + w / 2, y, Y, z, finish)
  k.tri([x, y, z + w / 2], [x, y, z - w / 2], [x, Y, z - w / 2], finish)
  k.tri([x, y, z + w / 2], [x, Y, z - w / 2], [x, Y, z + w / 2], finish)
}

function* boundaries(k: Kit) {
  for (const { line, height } of walls) {
    brickWall(k, line, height)
    yield
  }
  // White hooped railings, with a post every 2.7 m
  for (const run of railings) {
    for (const [a, b] of run.slice(1).map((p, i) => [run[i], p])) {
      const d = length(a, b),
        n = Math.round(d / 2.7)
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n
        terrain(k, () =>
          k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yawOf(a, b), () => {
            const w = d / n,
              m = 2 * Math.round(w / 0.24)
            for (const x of i === n - 1 ? [-w / 2, w / 2] : [-w / 2]) {
              k.box(x, 0.72, 0, 0.06, 1.6, 0.06, hoop)
              k.box(x, 1.54, 0, 0.09, 0.05, 0.09, hoop)
            }
            for (const y of [0.16, 1.24]) k.box(0, y, 0, w, 0.04, 0.03, hoop)
            const at = (j: number) => -w / 2 + ((j + 0.5) * w) / m
            for (let j = 0; j < m; j++) bar(k, at(j), 0.14, 1.34, 0.02, hoop)
            // Each pair of bars is one rod, bent over in a half circle at the top.
            for (let j = 0; j < m; j += 2) {
              const r = w / m / 2,
                c = at(j) + r
              const bow = (i: number, e: number): P3 => {
                const a = (i * Math.PI) / 4
                return [c - (r + e) * Math.cos(a), 1.34 + (r + e) * Math.sin(a), 0]
              }
              for (let i = 0; i < 4; i++) {
                k.tri(bow(i, -0.01), bow(i, 0.01), bow(i + 1, 0.01), hoop)
                k.tri(bow(i, -0.01), bow(i + 1, 0.01), bow(i + 1, -0.01), hoop)
              }
            }
          })
        )
        yield
      }
    }
  }
  // Small gate in the railings, folded back against them
  terrain(k, () => {
    const [a, b] = [railings[0][1], railings[1][0]]
    for (const [x, z] of [a, b]) {
      k.box(x, 0.75, z, 0.36, 1.7, 0.36, brick, 0, yawOf(a, b))
      k.box(x, 1.63, z, 0.44, 0.08, 0.44, weathered, 0, yawOf(a, b))
    }
    for (const t of [0.22, 0.78]) {
      const [x, z] = [a[0] + (b[0] - a[0]) * t + 0.5, a[1] + (b[1] - a[1]) * t - 0.62]
      k.cyl(x, 0.45, z, 0.055, 0.055, 1, 'metal:#7d8385', 10)
    }
  })
  yield
}

/** Iron gates between two brick piers. Both leaves stand open. */
function* gates(k: Kit) {
  const yaw = yawOf(gateway(0, 0), gateway(1, 0))
  const [gx, gz] = gateway(0, 0)
  for (const s of [-1, 1]) {
    terrain(k, () =>
      k.at(gx, 0, gz, yaw, () => {
        // The pier steps down to the wall in a curve.
        k.box(s * pier, 0.9, 0, 0.5, 2.1, 0.5, brick)
        k.box(s * pier, 1.99, 0, 0.6, 0.09, 0.6, weathered)
        const from = s * (pier + 0.25),
          to = s * 3.32,
          n = 5
        for (let i = 0; i < n; i++) {
          const [a, b] = [i / n, (i + 1) / n].map((t) => from + (to - from) * t),
            h = 1.45 + 0.42 * (1 - Math.min(1, (i + 0.5) / 3.6)) ** 2
          k.box((a + b) / 2, h / 2 - 0.15, 0, Math.abs(b - a) + 0.01, h + 0.3, 0.24, brick)
          k.box((a + b) / 2, h + 0.03, 0, Math.abs(b - a) + 0.02, 0.06, 0.3, weathered)
        }
        k.cyl(s * leaf, 1, 0.05, 0.05, 0.05, 2.2, iron, 10)
        k.ball(s * leaf, 2.18, 0.05, 0.09, 0.09, 0.09, iron)
      })
    )
    yield
    const [hx, hz] = gateway(s * leaf, 0.05)
    terrain(k, () =>
      k.at(hx, 0, hz, yaw - Math.PI / 2 + s * 0.09, () => {
        const w = 1.28,
          top = (x: number) => 1.72 + 0.26 * Math.sin((x / w) * (Math.PI / 2))
        for (const y of [0.12, 0.95, 1.05, 1.62]) k.box(w / 2, y, 0, w, 0.045, 0.035, iron)
        for (const x of [0.03, w - 0.03]) k.box(x, top(x) / 2 + 0.02, 0, 0.05, top(x), 0.045, iron)
        for (let i = 1; i < 11; i++) {
          const x = (i * w) / 11
          bar(k, x, 0.1, top(x), 0.02, iron)
          k.cyl(x, top(x) + 0.06, 0, 0.001, 0.03, 0.13, iron, 4)
        }
        for (const x of [0.32, 0.64, 0.96]) k.cyl(x, 1, 0, 0.05, 0.05, 0.02, iron, 10, Math.PI / 2)
      })
    )
    yield
    const [bx, bz] = gateway(s * 0.8, -3.2)
    terrain(k, () => {
      k.cyl(bx, 0.42, bz, 0.075, 0.085, 1, iron, 12)
      k.cyl(bx, 0.94, bz, 0.05, 0.085, 0.08, iron, 12)
      k.cyl(bx, 0.74, bz, 0.088, 0.088, 0.05, '#dcdad2', 12)
    })
  }
  yield
}

function* furniture(k: Kit) {
  const [a, b] = [road(0.5, 0), road(1.5, 0)]
  const toRoad = (o: number) => yawOf(a, b) + (o > 0 ? Math.PI : 0)
  for (const [s, o] of lamps) lampColumn(k, ...road(s, o), toRoad(o), 8)
  yield
  // Blue cycle sign on the lamp near the gate
  const [lx, lz] = road(...lamps[1])
  terrain(k, () =>
    k.at(lx, 0, lz, yawOf(a, b) + Math.PI / 2, () => {
      k.cyl(0, 2.6, 0.09, 0.2, 0.2, 0.02, '#1c5a9c', 18, Math.PI / 2)
      for (const s of [-1, 1]) k.cyl(s * 0.075, 2.57, 0.102, 0.045, 0.045, 0.004, '#eceae4', 10, Math.PI / 2)
      k.box(0, 2.62, 0.102, 0.13, 0.02, 0.004, '#eceae4', 0, 0, 0.2)
    })
  )
  yield
  busStop(k, ...road(...busFlag), toRoad(1) + Math.PI / 2)
  yield
  const [px, pz] = road(...postBox)
  terrain(k, () =>
    k.at(px, 0, pz, toRoad(-1), () => {
      const paint = 'enamel:#b3202a'
      k.cyl(0, 0.1, 0, 0.22, 0.24, 0.36, 'enamel:#1d1f20', 18)
      k.cyl(0, 0.82, 0, 0.215, 0.215, 1.16, paint, 18)
      k.cyl(0, 1.44, 0, 0.27, 0.25, 0.08, paint, 18)
      k.cyl(0, 1.52, 0, 0.12, 0.27, 0.08, paint, 18)
      k.box(0, 1.24, 0.21, 0.24, 0.045, 0.05, '#17191a')
      k.box(0, 1.02, 0.212, 0.16, 0.2, 0.02, '#ebe8df')
    })
  )
  yield
  // Covered stands at the end of the wing
  const yaw = yawOf(stands[0], stands[5]),
    along: Vec2 = [Math.cos(yaw), -Math.sin(yaw)]
  pave(
    k,
    [
      [-3.9, -1.3],
      [4.2, -1.3],
      [4.2, 1.5],
      [-3.9, 1.5],
    ].map(([u, v]): Vec2 => [-555.95 + along[0] * u - along[1] * v, -1114.93 + along[1] * u + along[0] * v]),
    -0.02,
    setts
  )
  yield
  for (const p of stands) {
    terrain(k, () => k.at(...([p[0], 0, p[1]] as P3), yaw, () => cycleStand(k, 0, 0)))
  }
  yield
  const middle: Vec2 = [(stands[0][0] + stands[5][0]) / 2, (stands[0][1] + stands[5][1]) / 2]
  terrain(k, () =>
    k.at(middle[0], 0, middle[1], yaw, () => {
      for (const x of [-3.4, 0, 3.4]) k.cyl(x, 1.1, 0.75, 0.045, 0.045, 2.4, 'metal:#5b6163', 10)
      for (const x of [-3.4, 0, 3.4]) k.rod(x, 2.28, 0.75, x, 2.4, -0.8, 0.03, 'metal:#5b6163', 6)
      k.box(0, 2.38, -0.05, 7.2, 0.07, 1.9, 'metal:#8b9294', 0.07)
    })
  )
  yield
  for (const [i, tint] of [
    [1, '#355868'],
    [4, '#624035'],
  ] as const) {
    const [x, z] = stands[i]
    terrain(k, () => k.at(x + 0.12, 0, z + 0.07, yaw + Math.PI / 2, () => bicycle(k, tint, false)))
    yield
  }
}

const timber = 'matte:#6e6a63',
  render = 'matte:#e6e0d3',
  clay = 'brick:#cdaa9a',
  tiles = 'slate:#bd7c64',
  joinery = '#eceae2'
/** Two-storey rectory of about 1900, with timbered gables over rendered walls. */
function rectory(k: Kit, { points: p }: Feature) {
  const eaves = 6.7,
    ridge = 9.76,
    belt = 3.55
  const casement = (x: number, w: number, y: number, h: number, lights = 3): Part => {
    const o = hole(x, w, y, h)
    return {
      hole: o,
      paint(k) {
        glass(k, o, -0.13, { tint: 'glass:#46545a', frame: joinery, lights, bars: [0.68], bar: 0.07 })
        k.box(x, y - 0.05, 0.03, w + 0.2, 0.1, 0.2, joinery)
      },
    }
  }
  /** Brick up to the first floor and render above it. */
  const face = (i: number, low: Part[] = [], high: Part[] = [], paint: (w: number) => void = () => {}) =>
    edge(k, p[i], p[(i + 1) % p.length], (w) => {
      wall(k, [0, w], [-0.33, belt], low, clay)
      wall(k, [0, w], [belt, eaves], high, render)
      k.box(w / 2, belt, 0.02, w, 0.2, 0.1, timber)
      paint(w)
    })
  const door = (x: number, tint: string) => {
    k.box(x, 1.06, 0.02, 1.16, 2.2, 0.1, joinery)
    k.box(x, 1.02, 0.06, 0.94, 2.04, 0.06, tint)
    k.box(x, 1.6, 0.095, 0.5, 0.6, 0.012, 'glass:#5b666c')
    k.box(x, -0.08, 0.35, 1.4, 0.2, 0.7, 'plaster:#c9c3b6')
    // Tiled hood on brackets
    sheet(
      k,
      [
        [x - 0.95, 2.4, 0.95],
        [x + 0.95, 2.4, 0.95],
        [x + 0.95, 2.95, 0],
        [x - 0.95, 2.95, 0],
      ],
      tiles
    )
    for (const s of [-1, 1]) k.rod(x + s * 0.8, 1.9, 0.05, x + s * 0.8, 2.42, 0.8, 0.045, timber, 4)
  }
  const posts = (w: number, xs: number[]) => {
    for (const x of xs) k.box(x, (belt + eaves) / 2, 0.02, 0.17, eaves - belt, 0.07, timber)
    k.box(w / 2, eaves - 0.08, 0.02, w, 0.18, 0.08, timber)
  }
  // Road side
  face(
    11,
    [casement(2.5, 2.2, 0.85, 1.7), casement(5.9, 2.2, 0.85, 1.7)],
    [casement(2.5, 1.9, 4.45, 1.35), casement(5.9, 1.9, 4.45, 1.35)],
    (w) => posts(w, [0.12, 4.2, w - 0.12])
  )
  face(12)
  face(
    13,
    [casement(2.4, 1.7, 0.95, 1.5, 2), casement(6.9, 1.7, 0.95, 1.5, 2)],
    [casement(2.4, 1.7, 4.5, 1.3), casement(6.9, 1.7, 4.5, 1.3)]
  )
  // Garden end, then the side towards the forecourt with its two bays
  face(10, [casement(3.2, 1.8, 0.9, 1.6), casement(7.6, 1.8, 0.9, 1.6)], [casement(5.4, 1.8, 4.45, 1.35)])
  face(
    1,
    [casement(1.6, 1.2, 1.1, 1.3, 2), casement(6.1, 1.6, 0.95, 1.5, 2)],
    [casement(1.6, 1.2, 4.6, 1.2, 2), casement(4, 1, 4.6, 1.2, 1), casement(6.1, 1.6, 4.5, 1.3)],
    () => door(3.97, '#5b2f2c')
  )
  face(5)
  face(9)
  for (const i of [2, 4, 6, 8])
    face(i, [casement(0.55, 0.6, 0.85, 1.7, 1)], [casement(0.55, 0.6, 4.45, 1.35, 1)])
  for (const i of [3, 7]) face(i, [casement(1, 1.6, 0.85, 1.7)], [casement(1, 1.6, 4.45, 1.35)])
  edge(k, p[14], p[15], (w) => wall(k, [0, w], [-0.33, 2.9], [], clay))
  face(0)
  // One-storey end
  const low = 2.75
  const bare = (i: number, parts: Part[] = [], paint: () => void = () => {}) =>
    edge(k, p[i], p[(i + 1) % p.length], (w) => {
      wall(k, [0, w], [-0.33, low], parts, clay)
      paint()
    })
  bare(15, [casement(1.1, 1, 1, 1.3, 2), casement(4.7, 1.2, 1, 1.3, 2)], () => door(2.97, '#2f4a44'))
  bare(16, [casement(2.7, 1.6, 1, 1.3)], () => k.tri([0, low, 0], [5.42, low, 0], [2.71, 4.55, 0], render))
  bare(17, [casement(3, 1.5, 1, 1.3)])

  edge(k, p[11], p[12], () => {
    /** Slope with its underside, from the eaves up. */
    const slope = (ring: P3[]) => {
      sheet(k, ring, tiles)
      sheet(k, ring.map(([x, y, z]): P3 => [x, y - 0.12, z]).reverse(), joinery)
      const [a, b] = ring
      k.rod(a[0], a[1] - 0.04, a[2], b[0], b[1] - 0.04, b[2], 0.06, 'metal:#3b3d3d', 6)
    }
    const [x, z] = [4.17, -6.55],
      drop = 0.35 * 0.73
    // Cross range with a gable at each end, and the main range along the road
    slope([
      [8.69, eaves - drop, 0.35],
      [8.69, eaves - drop, -11.2],
      [x, ridge, -11.2],
      [x, ridge, 0.35],
    ])
    slope([
      [-0.35, eaves - drop, -11.2],
      [-0.35, eaves - drop, 0.35],
      [x, ridge, 0.35],
      [x, ridge, -11.2],
    ])
    slope([
      [x + 4, eaves - drop, -1.95],
      [18.4, eaves - drop, -1.95],
      [18.4, ridge - 0.04, z],
      [x, ridge - 0.04, z],
    ])
    slope([
      [18.4, eaves - drop, -11.2],
      [x + 4, eaves - drop, -11.2],
      [x, ridge - 0.04, z],
      [18.4, ridge - 0.04, z],
    ])
    k.rod(x, ridge + 0.02, 0.35, x, ridge + 0.02, -11.2, 0.09, tiles, 6)
    k.rod(x, ridge - 0.02, z, 18.4, ridge - 0.02, z, 0.09, tiles, 6)
    // Timbered gables
    const gable = (gx: number, gz: number, yaw: number, r: number) =>
      k.at(gx, 0, gz, yaw, () => {
        k.tri([-r, eaves, 0], [r, eaves, 0], [0, ridge - 0.12, 0], render)
        const top = (u: number) => eaves + (ridge - eaves - 0.12) * (1 - Math.abs(u) / r)
        for (const u of [-0.62, -0.31, 0, 0.31, 0.62])
          k.box(u * r, (eaves + top(u * r)) / 2, 0.03, 0.16, top(u * r) - eaves - 0.05, 0.06, timber)
        k.box(0, eaves + 1.15, 0.035, r * 1.2, 0.16, 0.06, timber)
        for (const s of [-1, 1])
          k.rod(s * (r + 0.32), eaves - drop - 0.06, 0.32, 0, ridge - 0.06, 0.32, 0.1, joinery, 4)
      })
    gable(x, 0.02, 0, 4.17)
    gable(x, -10.86, Math.PI, 4.17)
    gable(18.15, z, Math.PI / 2, 4.26)
    // End wall of the upper floor above the lower range
    k.at(18.13, 0, z, Math.PI / 2, () => {
      wall(k, [-3, 2.42], [low, eaves], [casement(-0.3, 1.5, 4.75, 1.15)], render)
      quad(k, -4.26, -3, low, eaves, 0, render)
    })
    // Bays end in a small lead roof below the eaves.
    level(
      k,
      [p[2], p[3], p[4], p[5]].map((q) => local(p, q)),
      eaves - 0.02,
      'metal:#8b8f90'
    )
    level(
      k,
      [p[6], p[7], p[8], p[9]].map((q) => local(p, q)),
      eaves - 0.02,
      'metal:#8b8f90'
    )
    // End range
    const m = -6.26
    slope([
      [18.13, low - 0.18, -3.27],
      [24.3, low - 0.18, -3.27],
      [24.3, 4.62, m],
      [18.13, 4.62, m],
    ])
    slope([
      [24.3, low - 0.18, -9.25],
      [18.13, low - 0.18, -9.25],
      [18.13, 4.62, m],
      [24.3, 4.62, m],
    ])
    stack(k, 12.4, -6.9, 8.9, 11.2, clay, 4)
    stack(k, 0.9, -7.4, 6.6, 10.3, clay, 2)
  })
}
/** A corner of the rectory in the frame of its road front. */
const local = (p: Vec2[], [x, z]: Vec2): Vec2 => {
  const [a, b] = [p[11], p[12]],
    d = length(a, b),
    u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return [(x - a[0]) * u[0] + (z - a[1]) * u[1], (z - a[1]) * u[0] - (x - a[0]) * u[1]]
}

/** White box for meters or plant, with two louvred doors to the road. */
function serviceBox(k: Kit, { points: p }: Feature) {
  const skin = 'matte:#e6e6e1'
  p.forEach((a, i) =>
    edge(k, a, p[(i + 1) % 4], (w) => {
      quad(k, 0, w, -0.5, 2.5, 0, skin)
      k.box(w / 2, 2.53, -0.1, w + 0.12, 0.12, 0.32, 'metal:#8f9595')
      if (i !== 1) return
      for (const s of [-1, 1]) {
        const x = w / 2 + s * 0.6
        k.box(x, 1.02, 0.02, 1.16, 2.1, 0.06, '#d3d5d3')
        for (let j = 0; j < 11; j++) k.box(x, 0.22 + j * 0.16, 0.055, 0.98, 0.02, 0.07, 'metal:#a5aaab', -0.6)
      }
    })
  )
  level(k, p, 2.56, 'matte:#96968f')
}

const place: Place = {
  *paint(k) {
    yield* paving(k)
    yield* carriageway(k)
    yield* parking(k)
    yield* verge(k)
    yield* boundaries(k)
    yield* gates(k)
    yield* planting(k)
    yield* furniture(k)
  },
  homes: { w155165972: rectory, w368669961: serviceBox },
}
export default place
