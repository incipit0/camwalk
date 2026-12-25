import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { length, nearest, yawOf } from '../../streetPlan'
import { face } from '../eddingtonGround'
import { bench } from '../girtonGarden'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, lampColumn, pave, sheet, shrub, type P3 } from '../placeParts'
import { strip, thicket } from '../ruralParts'
import plan, {
  benches,
  board,
  bushes,
  camera,
  cars,
  field,
  globes,
  islands,
  lamps,
  lot,
  mouth,
  posts,
} from './plans/churchillRoad'

// Churchill Road, Cambridge, with the car park of the Møller Institute and the
// gravel path beside the college playing field.
// Kerbs, footway, bays, islands and verge trees: site plan of the Music Centre,
//   DSDHA, 2007, https://dsdha.co.uk/projects/the-moller-centre
// Surfaces, posts, birches, fence, crossing, swan-neck camera and speed sign:
//   photographs with that plan by Cristobal Palma, 2007, Cambridge 2000 P40225093e,
//   2 April 2008, and Geograph 6067536, 20 February 2019.
// Field path, globe lamps and benches: Geograph 3108978, 26 August 2012.
// Entrance board, yew hedge, golden shrubs and road markings at Storey's Way:
//   Storey's Way Photographic Survey, 6 April 2016. The board has a third line for
//   the Møller Centre. It is blank here, because that name has changed.
// Heights of the hedges, and trees: Environment Agency 1 m lidar, December 2019.
// The mapped line runs up to 1.4 m too close to the Music Centre. The road follows the plan.
// Estimated: the road away from the bend, lamp positions, mixed hedges, planting on
//   the islands, parked cars, and the whole form of the gateway in the hedge.
const way = region.roads.find((f) => f.id === 'w4195848')!
const tar = 'asphalt:#b4b1ab',
  walk = 'asphalt:#77767a',
  yard = 'asphalt:#8f8d8a',
  kerb = 'aggregate:#c2c3c0',
  mown = 'grass:#7d9c52',
  // The ground beyond the verges
  wild = 'grass:#84994d',
  // The college lawn beside the Music Centre
  lawnTint = 'grass:#78a556',
  gravel = 'aggregate:#c2ad88',
  white = 'marking:#dcdad0',
  yellow = 'marking:#d8b750'
const level = -0.009,
  paint = -0.003,
  // Road, back of the kerb, back of the footway
  half = 2.5,
  back = half + 0.12,
  outer = half + 1.27

/** A line with its stations, and the direction to its right at each corner. */
type Line = { p: Vec2[]; n: Vec2[]; s: number[] }
function lined(p: Vec2[]): Line {
  const right = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  const s = [0],
    last = p.length - 1
  for (let i = 1; i <= last; i++) s.push(s[i - 1] + length(p[i - 1], p[i]))
  const n = p.map((_, i): Vec2 => {
    const [a, b] = right(p[i && i - 1], p[i || 1]),
      [u, v] = right(p[Math.min(i, last - 1)], p[Math.min(i, last - 1) + 1]),
      fit = 1 / (1 + a * u + b * v)
    return [(a + u) * fit, (b + v) * fit]
  })
  return { p, n, s }
}
/** Round each corner of a line, up to this far from it. */
const rounded = (line: Vec2[], reach: number) =>
  line
    .flatMap((p, i): Vec2[] => {
      const [a, b] = [line[i - 1], line[i + 1]]
      if (!a || !b) return [p]
      const from = (q: Vec2): Vec2 => {
        const t = Math.min(0.5, reach / length(p, q))
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      }
      const [c, d] = [from(a), from(b)],
        n = Math.ceil((length(c, p) + length(p, d)) / 1.8)
      return Array.from({ length: n + 1 }, (_, j): Vec2 => {
        const t = j / n,
          [x, y, z] = [(1 - t) ** 2, 2 * t * (1 - t), t * t]
        return [x * c[0] + y * p[0] + z * d[0], x * c[1] + y * p[1] + z * d[1]]
      })
    })
    .filter((p, i, all) => !i || length(p, all[i - 1]) > 0.02)
function piece({ s }: Line, at: number) {
  const i = s.findIndex((v) => v >= at)
  return Math.max(0, (i < 0 ? s.length - 1 : i) - 1)
}
function spot({ p, n, s }: Line, at: number, r: number): Vec2 {
  const i = piece({ p, n, s }, at),
    t = (at - s[i]) / (s[i + 1] - s[i])
  const on = (c: 0 | 1) => p[i][c] + n[i][c] * r + t * (p[i + 1][c] - p[i][c] + (n[i + 1][c] - n[i][c]) * r)
  return [on(0), on(1)]
}
function station({ p, s }: Line, [x, z]: Vec2) {
  let best = Infinity,
    at = 0
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]],
      gap = nearest(x, z, a, b)
    if (gap >= best) continue
    best = gap
    const d = length(a, b)
    at = s[i - 1] + Math.max(0, Math.min(d, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / d))
  }
  return at
}
type Ends = number | Vec2
const both = (v: Ends): Vec2 => (typeof v === 'number' ? [v, v] : v)
/** One piece of a surface between two offsets, each with its height. */
function lay(k: Kit, { p, n }: Line, i: number, l: Ends, r: Ends, finish: string, y: Ends) {
  const [from, to, h] = [both(l), both(r), both(y)]
  const at = (j: 0 | 1, r: number, y: number): P3 => [
    p[i + j][0] + n[i + j][0] * r,
    y,
    p[i + j][1] + n[i + j][1] * r,
  ]
  const [a, b, c, d] = [at(0, from[0], h[0]), at(0, to[0], h[1]), at(1, to[1], h[1]), at(1, from[1], h[0])]
  face(k, a, b, c, finish)
  face(k, a, c, d, finish)
}

// The middle of the road, as drawn on the plan through the bend
const sketch = lined(
  rounded(
    [
      ...way.points.slice(0, 3),
      [-1073.4, -1109.2],
      [-1093.4, -1114.8],
      [-1104.2, -1121.1],
      [-1115.8, -1129.2],
      [-1128.1, -1135.8],
      [-1134.5, -1138.8],
      [-1165.7, -1152.5],
      [-1210, -1171.2],
      way.points[9],
      way.points[10],
    ],
    7
  )
)
const near = (x: number, z: number) => station(sketch, [x, z])
type Drive = { side: 1 | -1; s: number; w: number; flare: number }
/** Side roads: half their width behind the footway, and how much each side opens towards the road. */
const drives: Drive[] = (
  [
    [-910.7, -1039.2, -1],
    [-925.8, -1045.9, -1],
    [-941, -1052.7, -1],
    [-955.3, -1059.1, -1],
    [-1157.8, -1148, -1, 2.75, 2.4],
    [-1261.5, -1194.2, -1],
    [-1261.5, -1194.2, 1],
  ] as [number, number, 1 | -1, number?, number?][]
).map(([x, z, side, w = 1.8, flare = 1.2]) => ({ side, s: near(x, z), w, flare }))
const crossing = near(-1140.4, -1141.2)
/** Dropped kerbs, by station. */
const dropped: [side: 1 | -1, s: number][] = [
  [-1, crossing],
  [-1, near(-1186.9, -1160.9)],
  [1, near(-941, -1052.7)],
  [1, near(-970.9, -1066.1)],
  [1, near(-1039.6, -1095.7)],
]
const corner = 2.1,
  start = half + 0.45 + corner,
  end = sketch.s.at(-1)!
const bend: Vec2 = [near(-1075, -1110), near(-1150, -1146)],
  glass: Vec2 = [near(-1090, -1113.5), near(-1146.5, -1144)],
  lawn: Vec2 = [near(-1054.5, -1102), near(-1171.5, -1155)],
  green: Vec2 = [near(-1056.6, -1103), near(-1086.5, -1112.5)],
  bays: Vec2 = [glass[1], near(-1257, -1192)],
  // Mown lawns of the map lie behind the footway from here to the Music Centre.
  courts: Vec2 = [near(-1000.3, -1078.8), glass[0]]
const within = (s: number, [a, b]: Vec2) => s > a && s < b
const cuts = [
  start,
  9,
  26,
  end - 8,
  ...bend,
  ...glass,
  ...lawn,
  ...green,
  ...bays,
  ...courts,
  ...drives.flatMap(({ s, w, flare }) => [s - w - flare, s + w + flare]),
  ...dropped.flatMap(([, s]) => [s - 1.1, s + 1.1]),
]
const road = lined(
  cuts
    .map((s): [number, Vec2] => [s, spot(sketch, s, 0)])
    .concat(sketch.p.map((p, i) => [sketch.s[i], p]))
    .sort(([a], [b]) => a - b)
    .filter(([s], i, all) => !i || s - all[i - 1][0] > 0.03)
    .map(([, p]) => p)
)
/** The mapped segment that carries a station. */
function segment(s: number) {
  const [x, z] = spot(road, s, 0)
  let best = 0
  for (let i = 1; i < way.points.length - 1; i++)
    if (nearest(x, z, way.points[i], way.points[i + 1]) < nearest(x, z, way.points[best], way.points[best + 1]))
      best = i
  return best
}
const middle = (i: number) => (road.s[i] + road.s[i + 1]) / 2
const owner = road.p.slice(1).map((_, i) => segment(middle(i)))
/** The road widens to meet its next stretch. */
const edge = (i: number): Vec2 => {
  const at = (s: number) => half + 0.45 * Math.max(0, (s - end + 8) / 8)
  return [at(road.s[i]), at(road.s[i + 1])]
}
const at = (s: number, r: number) => spot(road, s, r)
const patch = (k: Kit, [s, S]: Vec2, [r, R]: Vec2, finish: string, y = paint) =>
  pave(k, [at(s, r), at(S, r), at(S, R), at(s, R)], y, finish)

/** Kerb beside a side road, curving from the main kerb to the back of the footway. */
function sweep({ side, s, w, flare }: Drive, way: 1 | -1, inset = 0): Vec2[] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i / 5) * (Math.PI / 2),
      deep = outer - half - inset
    return at(s + way * (w + flare - (flare - inset) * Math.sin(a)), side * (outer - deep * Math.cos(a)))
  })
}
function drive(k: Kit, d: Drive) {
  const { side, s, w, flare } = d
  const [a, b] = [sweep(d, -1), sweep(d, 1)]
  pave(
    k,
    [at(s - w - flare, side * (half - 0.2)), ...a, ...[...b].reverse(), at(s + w + flare, side * (half - 0.2))],
    -0.015,
    tar
  )
  for (const turn of [-1, 1] as const) {
    const line = turn < 0 ? a : b,
      inner = sweep(d, turn, 0.12)
    pave(k, [...line, ...[...inner].reverse()], 0.012, kerb)
    pave(
      k,
      [...inner, at(s + turn * (w + flare), side * outer)],
      side < 0 ? 0.006 : -0.012,
      side < 0 ? walk : mown
    )
  }
}

/** Dashes along a short line across the road. */
function dashes(k: Kit, s: number, [r, R]: Vec2, wide: number, size: number, gap: number) {
  for (let a = r; a + size <= R + 0.01; a += size + gap)
    patch(k, [s - wide / 2, s + wide / 2], [a, a + size], white)
}
/** The mouth at Storey's Way. It lies below the edge of that road. */
function junction(k: Kit) {
  const arc = (side: number, r: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const a = (i / 6) * (Math.PI / 2)
      return at(start - r * Math.sin(a), side * (half + corner - r * Math.cos(a)))
    })
  const [l, r] = [arc(-1, corner), arc(1, corner)]
  pave(k, [at(2.3, -4.6), ...[...l].reverse(), ...r, at(2.3, 4.6)], -0.015, tar)
  for (const side of [-1, 1]) {
    const inner = arc(side, corner - 0.12)
    pave(k, [...arc(side, corner), ...[...inner].reverse()], 0.012, kerb)
    pave(
      k,
      [
        ...inner,
        at(4.45, side * 4.75),
        at(4.6, side * 4.15),
        at(4.95, side * 3.8),
        at(start + 0.1, side * (side < 0 ? outer : 3.5)),
      ],
      0.004,
      // The north corner carries on the footway of Storey's Way.
      side < 0 ? walk : 'asphalt:#a19b93'
    )
    // Double yellow lines run round both corners.
    for (const inset of [0.28, 0.44])
      pave(k, [...arc(side, corner + inset), ...arc(side, corner + inset + 0.05).reverse()], -0.006, yellow)
  }
  dashes(k, 3.2, [-3.7, 2.2], 0.2, 0.5, 0.3)
  dashes(k, 3.62, [0.3, 2.2], 0.2, 0.5, 0.3)
  for (const [a, b] of [
    [4, 11],
    [15, 19],
  ])
    patch(k, [a, b], [0.02, 0.1], white)
  const [x, z] = board
  k.at(x, 0, z, -0.3, () => {
    for (const s of [-1, 1]) k.box(s * 0.47, 0.72, -0.03, 0.09, 1.7, 0.06, 'metal:#3a3d40')
    k.box(0, 1.13, 0, 1.1, 0.92, 0.05, 'enamel:#2a2b2e')
    k.box(0, 0.55, 0, 1.1, 0.26, 0.05, 'enamel:#c6cbcd')
    k.box(0, 0.32, 0, 1.1, 0.22, 0.05, 'enamel:#4f5f6c')
    const text = (y: number, w: number, h: number, label: string, dark = false) =>
      k.sign(0, y, 0.028, w, h, label, dark ? '#c6cbcd' : '#2a2b2e', dark ? '#101214' : '#dfe1df', 0, {
        font: 'Gill Sans,Arial,sans-serif',
        weight: dark ? 700 : 500,
        height: 0.8,
        tracking: 0.1,
        border: false,
      })
    text(1.04, 0.94, 0.13, 'CHURCHILL')
    text(0.9, 0.6, 0.1, 'COLLEGE')
    text(0.6, 0.86, 0.11, 'Churchill Road', true)
    text(0.48, 0.42, 0.075, 'PRIVATE', true)
  })
  for (const [s, r, size, tint] of [
    [9, 4, 0.8, '#84892f'],
    [10.6, 4.1, 1, '#98994a'],
    [12.4, 4.1, 0.85, '#7f8a3f'],
    [14.2, 4.1, 1.15, '#8d8c2c'],
    [17, 4.2, 0.8, '#6f8a4b'],
  ] as const)
    shrub(k, ...at(s, r), size, tint)
}

/** Swan-neck column with a dome camera and the speed sign. */
function watch(k: Kit) {
  const steel = 'metal:#b9bfc0',
    [x, z] = camera,
    [u, v] = at(near(x, z), 0)
  k.at(x, 0, z, Math.atan2(u - x, v - z), () => {
    k.cyl(0, 1.4, 0, 0.07, 0.08, 3, steel, 10)
    k.cyl(0, 3.75, 0, 0.045, 0.055, 1.9, steel, 8)
    const hook = Array.from({ length: 6 }, (_, i): Vec2 => {
      const a = (i / 5) * Math.PI
      return [0.24 - 0.24 * Math.cos(a), 4.7 + 0.26 * Math.sin(a)]
    })
    hook.slice(1).forEach(([c, d], i) => k.rod(0, hook[i][1], hook[i][0], 0, d, c, 0.03, steel, 6))
    k.cyl(0, 4.62, 0.48, 0.05, 0.1, 0.18, '#e4e6e4', 10)
    k.cyl(0, 4.5, 0.48, 0.095, 0.03, 0.1, 'glass:#2b3035', 10)
    // Cars from Storey's Way see the sign.
    k.at(0, 2.15, 0, Math.PI / 2, () => {
      k.cyl(0, 0, 0.081, 0.3, 0.3, 0.012, steel, 20, Math.PI / 2)
      k.cyl(0, 0, 0.093, 0.3, 0.3, 0.012, '#b52a2c', 20, Math.PI / 2)
      k.cyl(0, 0, 0.102, 0.225, 0.225, 0.004, '#efeee8', 20, Math.PI / 2)
      k.sign(0, 0, 0.107, 0.3, 0.22, '10', '#efeee8', '#1d1e20', 0, {
        font: 'Arial,sans-serif',
        weight: 700,
        height: 0.85,
        border: false,
      })
    })
  })
}

const leafy = {
    rough: 0.05,
    core: ['#5b7a3f', '#54733a'],
    tints: ['#a4bb8b', '#b4c698', '#93ad7a'],
    sprays: 9,
    size: 0.44,
  },
  yew = {
    rough: 0.05,
    core: ['#3f5b3a', '#46633f'],
    tints: ['#7d9877', '#6d8968', '#8aa582'],
    sprays: 6,
    size: 0.52,
  }
const planted = (k: Kit, name: string) => {
  const [, line, depth, height] = plan.walls.find(([id]) => id === name)!
  thicket(
    k,
    line,
    depth,
    height,
    name.startsWith('yew') ? yew : name.startsWith('clipped') ? leafy : { sprays: 6 }
  )
}
// Hedges far from the bend stream with their own stretch of the road.
const nearby: Record<number, string[] | undefined> = {
  0: ['yew-corner', 'yew-corner-north'],
  1: ['mixed-far'],
  2: ['mixed-east'],
}

function carriageway(k: Kit, index: number) {
  owner.forEach((own, i) => {
    const s = middle(i)
    if (own !== index || s < start) return
    const w = edge(i),
      by = (side: number, d: number): Vec2 => [side * (w[0] + d), side * (w[1] + d)]
    lay(k, road, i, by(-1, 0), by(1, 0), tar, level)
    for (const side of [-1, 1] as const) {
      const lines = within(s, bend) || s < (side < 0 ? 9 : 26)
      if (drives.some((d) => d.side === side && Math.abs(s - d.s) < d.w + d.flare)) continue
      const low = dropped.some(([t, d]) => t === side && Math.abs(s - d) < 1.1)
      if (lines && !low)
        for (const inset of [0.28, 0.44])
          lay(k, road, i, by(side, -inset - 0.05), by(side, -inset), yellow, paint)
      const top = low ? -0.002 : 0.014
      lay(k, road, i, by(side, 0), by(side, 0.12), kerb, top)
      if (!low) {
        const [a, b] = [0, 1].map((j) => at(road.s[i + j], side * w[j]))
        const ring: P3[] = [
          [a[0], -0.012, a[1]],
          [a[0], top, a[1]],
          [b[0], top, b[1]],
          [b[0], -0.012, b[1]],
        ]
        if (side < 0) ring.reverse()
        k.groundWall(ring[0], ring[1], ring[2], ring[3], 'stone:#8f8a80')
      }
      if (side < 0) lay(k, road, i, by(side, 0.12), by(side, 1.27), walk, low ? [0.002, 0.01] : 0.01)
      const from = side < 0 ? 1.27 : 0.12
      // Verges and lawns that are drawn elsewhere start level with the kerb.
      if (side < 0 && within(s, glass)) continue
      const college = side < 0 && within(s, green),
        flat = college || within(s, side < 0 ? bays : lawn)
      if (side > 0 && low) continue
      const lawned = college || (side < 0 && within(s, courts)) || s > bays[1],
        tint = lawned ? lawnTint : flat ? mown : wild,
        [far, foot] = flat ? [from + 0.4, -0.028] : [2.9, -0.05]
      lay(k, road, i, by(side, from), by(side, far), tint, [0.004, foot])
      // Feet reach 1.5 m past the mapped edge. The bare ground lies 5 cm lower.
      if (!flat) lay(k, road, i, by(side, far), by(side, far + 1), tint, [foot, -0.106])
    }
  })
  const here = (s: number) => segment(s) === index
  if (!index) junction(k)
  for (const d of drives) if (here(d.s)) drive(k, d)
  for (const name of nearby[index] ?? []) planted(k, name)
  if (here(crossing))
    for (let i = 0; i < 6; i++) {
      const r = -2.17 + i * 0.78
      patch(k, [crossing - 1.2, crossing + 1.2], [r, r + 0.5], white)
    }
  for (const [s, r, size] of [
    [near(-1083, -1111), 0.3, 0.62],
    [near(-1099, -1118), 1.7, 0.5],
    [near(-1147, -1144), -0.6, 0.62],
    [118, -1.1, 0.62],
  ])
    if (here(s)) patch(k, [s, s + size], [r, r + size], 'grate:#5d5b58')
  // Old trenches
  for (const [s, S, r] of [
    [near(-1079, -1110), near(-1090, -1113), 1.2],
    [near(-1120, -1131), near(-1133, -1138), 0.7],
    [70, 84, -1.5],
    [300, 318, 0.9],
  ])
    if (here((s + S) / 2)) patch(k, [s, S], [r, r + 0.55], 'asphalt:#a3a09b')
  posts.forEach(([x, z], i) => {
    if (!here(near(x, z))) return
    if (!i) k.cyl(x, 0.33, z, 0.1, 0.13, 0.86, 'aggregate:#f0efea', 10)
    else
      k.at(x, 0, z, yawOf(at(near(x, z), 0), at(near(x, z) + 1, 0)), () =>
        k.box(0, 0.4, 0, 0.1, 1, 0.1, 'metal:#b7bcbc')
      )
  })
  for (const [x, z] of lamps) {
    const s = near(x, z),
      [u, v] = at(s, 0)
    if (here(s)) lampColumn(k, x, z, Math.atan2(u - x, v - z), 6)
  }
  if (here(near(...camera))) watch(k)
}

/** Gravel with soft, uneven edges. */
const footpath: NonNullable<Place['ribbon']> = (k, _f, index, s) => {
  const wide = (t: number, side: number) => {
    const [x, , z] = s.point(t, 0, 0),
      v = Math.sin(x * 12.99 + z * 78.23 + side * 3.1) * 437.58
    return 0.86 + 0.2 * (v - Math.floor(v))
  }
  const n = Math.max(1, Math.round(s.d / 3.2))
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 1) / n]
    const ends = (side: number, more = 0): Vec2 => [
      side * (wide(t, side) + more),
      side * (wide(u, side) + more),
    ]
    strip(k, s, ends(-1), ends(1), gravel, -0.015, t, u)
    for (const side of [-1, 1])
      strip(k, s, ends(side), ends(side, 0.28), 'aggregate:#9c9a6c', [-0.015, -0.05], t, u)
  }
  if (index !== 12) return
  for (const [x, z] of globes) {
    k.cyl(x, 0.3, z, 0.032, 0.032, 0.8, 'metal:#a9aeae', 8)
    k.cyl(x, 0.71, z, 0.07, 0.04, 0.05, 'metal:#a9aeae', 8)
    k.ball(x, 0.83, z, 0.125, 0.125, 0.125, 'glass:#d3d6d2')
  }
  for (const [d, r] of benches) {
    const [x, z] = field(d, r)
    k.at(x, 0, z, -0.411, () => bench(k, 'matte:#7f7463'))
  }
}

const lawnEdge: Vec2[] = [
  [-1057.4, -1099],
  [-1068.3, -1102.4],
  [-1088.2, -1106.2],
]
const rect = ([p, P]: Vec2, [q, Q]: Vec2): Vec2[] => [lot(p, q), lot(P, q), lot(P, Q), lot(p, Q)]
function* carPark(k: Kit) {
  const verge = [bays[0], near(-1165.7, -1152.5), near(-1210, -1171.2), bays[1]].map((s) => at(s, -outer - 0.3))
  pave(k, [...verge, lot(103, -6.2), lot(-14.6, -6.2)], -0.03, mown)
  yield
  for (const [p, q] of [
    [
      [-14.6, -10.2],
      [-6.2, 9.9],
    ],
    [
      [-10.2, 89],
      [7.8, 9.9],
    ],
    [
      [89, 103],
      [3.75, 9.9],
    ],
    [
      [99.6, 103],
      [-6.2, 3.75],
    ],
  ] as [Vec2, Vec2][])
    pave(k, rect(p, q), -0.03, mown)
  yield
  pave(
    k,
    [lot(-10.2, -6.2), lot(99.6, -6.2), lot(99.6, 3.75), lot(89, 3.75), lot(89, 7.8), lot(-10.2, 7.8)],
    -0.015,
    yard
  )
  yield
  // Its entrance meets the footway, whose line drifts by a few centimetres here.
  const d = drives[4]
  pave(
    k,
    [
      at(d.s + d.w, -outer + 0.1),
      at(d.s - d.w, -outer + 0.1),
      lot(-2.15, -9.8),
      lot(-2.15, -6.1),
      lot(2.15, -6.1),
      lot(2.15, -9.8),
    ],
    -0.018,
    yard
  )
  pave(k, [lot(-2, 7.7), lot(2, 7.7), lot(2.7, 9.95), lot(-2.7, 9.95)], -0.018, yard)
  for (const [p, q] of [
    [
      [-10.2, -2.15],
      [-6.32, -6.2],
    ],
    [
      [2.15, 99.6],
      [-6.32, -6.2],
    ],
    [
      [-10.2, -2],
      [7.8, 7.92],
    ],
    [
      [2, 89],
      [7.8, 7.92],
    ],
    [
      [-10.32, -10.2],
      [-6.2, 7.8],
    ],
  ] as [Vec2, Vec2][])
    pave(k, rect(p, q), -0.006, kerb)
  yield
  const line = (p: number, q: Vec2) => pave(k, rect([p - 0.045, p + 0.045], q), level, white)
  const starts = [4.2, ...[14, 24.6, 35.2, 45.8, 56.4, 67, 77.6, 88.2].map((p) => p + 0.8)]
  for (const p of starts)
    for (let i = 1; i < 4; i++) {
      line(p + i * 2.25, [-6.2, -2.15])
      if (p < 88) line(p + i * 2.25, [3.75, 7.8])
    }
  for (const q of [
    [-6.2, -2.15],
    [3.75, 7.8],
  ] as Vec2[])
    line(-7.7, q)
  yield
  for (const [i, [p, q]] of islands.entries()) {
    const inner = ([a, b]: Vec2): Vec2 => [a + 0.12, b - 0.12]
    pave(k, rect(p, q), -0.004, kerb)
    pave(k, rect(inner(p), inner(q)), 0.004, 'aggregate:#6d5c48')
    // One low mass of leaves round each trunk
    const mid = (p[0] + p[1]) / 2,
      wide = p[1] - p[0]
    thicket(k, [lot(mid, q[0] + 0.6), lot(mid, q[1] - 0.6)], wide - 0.45, 0.5 + (i % 3) * 0.06, {
      rough: 0.22,
      size: 0.42,
      sprays: 7,
      ...[{}, { tints: ['#b9c27e', '#a3b06a', '#cbcf94'] }, { core: ['#54733a', '#4d6b38'] }][i % 3],
    })
    if (i % 5 === 4) yield
  }
  for (const [p, q, tint] of cars) {
    parkedCar(k, {
      way: 'w148248055',
      segment: 0,
      centre: lot(p, q),
      yaw: q < 0 ? 2.722 : -0.42,
      paint: tint,
      scale: 1,
      height: 1,
    })
    yield
  }
}

/** Open gateway in the hedge: four posts and a pyramid of tiles. */
function gateway(k: Kit, { points }: Feature) {
  const [a, b, c, d] = points,
    x = (a[0] + b[0] + c[0] + d[0]) / 4,
    z = (a[1] + b[1] + c[1] + d[1]) / 4
  const oak = 'matte:#7d6650',
    tile = 'slate:#8a6552',
    brick = 'brick:#cba790'
  k.at(x, 0, z, yawOf(a, b), () => {
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        k.box(s * 1.15, 1.2, t * 1.28, 0.2, 3, 0.2, oak)
        // Braces under the plates
        k.box(s * 0.86, 2.36, t * 1.28, 0.1, 0.8, 0.1, oak, 0, 0, (s * Math.PI) / 4)
        k.box(s * 1.15, 2.36, t * 0.99, 0.1, 0.8, 0.1, oak, (-t * Math.PI) / 4)
      }
      k.box(0, 0.3, s * 1.28, 2.1, 1.2, 0.215, brick)
      k.box(0, 0.93, s * 1.28, 2.1, 0.07, 0.29, 'stone:#b9ab98')
      k.box(0, 2.68, s * 1.28, 2.5, 0.18, 0.16, oak)
      k.box(s * 1.15, 2.68, 0, 0.16, 0.18, 2.4, oak)
    }
    const w = 1.75,
      low = 2.62,
      top = 4.3
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        const [p, q, peak]: P3[] = [
          [-w, low, w],
          [w, low, w],
          [0, top, 0],
        ]
        sheet(k, [p, q, peak], tile)
        sheet(
          k,
          [q, p, [0, top - 0.1, 0]].map(([x, y, z]): P3 => [x, y - 0.05, z]),
          'matte:#6a5745'
        )
        k.box(0, low - 0.05, w, 2 * w, 0.17, 0.04, '#463c34')
        k.rod(...p, ...peak, 0.06, tile, 6)
      })
    k.cyl(0, top + 0.06, 0, 0.03, 0.1, 0.22, 'metal:#7f868a', 8)
  })
}

const place: Place = {
  ribbon(k, f, index, section) {
    if (f.id === way.id) carriageway(k, index)
    // The car park covers its own lanes.
    else if (f.id === 'w148315437') footpath(k, f, index, section)
    // The outlines of the two small terraces, paved right across
    else if (/^w14831545[37]$/.test(f.id) && !index) pave(k, f.points.slice(1), -0.027, 'flags:#e3dacc')
  },
  *paint(k) {
    const fence = lined(plan.walls[0][1]),
      verge: Vec2[] = []
    for (let i = 0; i <= 16; i++) verge.push(at(lawn[0] + ((lawn[1] - lawn[0]) * i) / 16, back + 0.3))
    pave(k, [...verge, ...fence.p], -0.03, mown)
    yield
    boardFence(k, fence.p, 1.8, '#6e6a60')
    yield
    // Joints between the weathered boards
    for (const [i, end] of fence.p.slice(1).entries()) {
      along(k, [fence.p[i], end], 1.22, (size) => {
        for (let j = 0; j < 4; j++) {
          const x = ((j + 0.5) / 4 - 0.5) * size
          sheet(
            k,
            [
              [x - 0.011, 0.17, 0.017],
              [x + 0.011, 0.17, 0.017],
              [x + 0.011, 1.8, 0.017],
              [x - 0.011, 1.8, 0.017],
            ],
            'matte:#4b453c'
          )
        }
      })
      yield
    }
    // Garden shrubs stand over the fence.
    for (const [s, S, h] of [
      [4, 16, 2.6],
      [22, 40, 2.9],
      [47, 60, 2.4],
      [66, 84, 3.1],
      [90, 102, 2.6],
      [106, 122, 2.8],
    ]) {
      const middle = piece(fence, (s + S) / 2) + 1
      const bends = fence.s[middle] > s && fence.s[middle] < S ? [spot(fence, fence.s[middle], -1.6)] : []
      thicket(k, [spot(fence, s, -1.6), ...bends, spot(fence, S, -1.6)], 1.7, h, { sprays: 5, size: 0.75 })
      yield
    }
    for (const [x, z, size, tint] of bushes) shrub(k, x, z, size, tint)
    yield
    for (const name of ['mixed-west', 'clipped-corner', 'clipped-east', 'clipped-west']) {
      planted(k, name)
      yield
    }
    // The lawn runs on to the footway, and round the bend with it.
    const foot = Array.from({ length: 8 }, (_, i) =>
      at(green[1] + ((green[0] - green[1]) * i) / 7, -outer - 0.3)
    )
    pave(k, [...lawnEdge, ...foot], -0.036, lawnTint)
    yield* carPark(k)
  },
  homes: { w148248202: gateway },
}
export default place
