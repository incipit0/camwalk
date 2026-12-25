import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { board, column, cycle, signal } from './madingleyFurniture'
import { bend, dropped, landing, part, stationsOf, strip } from './madingleyRoad'
import {
  eastLamps,
  guard,
  lamps,
  lantern,
  north,
  on,
  phoneBox,
  pillarBox,
  shelter,
  signals,
  south,
} from './places/plans/hillsRoadWest'

// Carriageway, footways and street furniture of Hills Road between Glisson Road
// and the parade. Stations and offsets are explained in the plan. The west
// side has positive offsets. Kerbs stay low, since there is no raised pavement
// for feet here.
const road = -0.003,
  table = 0.001,
  patch = 0.002,
  gully = 0.005,
  paint = 0.007,
  foot = 0.009
const tar = 'asphalt:#a9a6a1',
  red = 'asphalt:#bb7d70',
  white = 'marking:#dcdacf',
  yellow = 'marking:#d7b653',
  granite = 'stone:#b9b5ab',
  channel = 'setts:#b9b2a8',
  buff = 'tactile:#cdb184'
export const slabs = 'flags:#d9d0bf',
  pavers = 'pavers:#9d7a6b',
  tables = 'setts:#d3c1b3'
const along: Vec2 = [0.4766, 0.8796]

/** Level paving over any simple outline, with its courses along a heading. */
export function tiled(k: Kit, ring: Vec2[], y: number, finish: string, [u, v] = along) {
  const map = ([x, z]: Vec2): Vec2 => [x * u + z * v, x * v - z * u]
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new Vector2(x, z)),
      []
    )) {
      const [a, b, c] = face.map((i) => ring[i])
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
      // Points along a straight kerb can leave slivers.
      if (Math.abs(area) < 1e-4) continue
      const p = area > 0 ? [a, c, b] : [a, b, c]
      const [A, B, C] = p.map(([x, z]): [number, number, number] => [x, y, z])
      k.tri(A, B, C, finish, p.map(map))
    }
  })
}

type Offset = (s: number) => number
/** Straight lines between pairs of station and offset. */
const taper =
  (...flat: number[]): Offset =>
  (s) => {
    let i = 0
    while (i < flat.length - 4 && s > flat[i + 2]) i += 2
    const [a, o, b, p] = flat.slice(i, i + 4)
    return o + (p - o) * Math.max(0, Math.min(1, (s - a) / (b - a)))
  }
const plus =
  (f: Offset, d: number): Offset =>
  (s) =>
    f(s) + d
// Kerbs from the Environment Agency's survey of 2022. In the north they meet those
// of stPaulsHillsRoad.ts. The kerb by No. 35 is drawn 0.6 m further out, because the
// mapped wall stands too close to it.
const west = taper(
    north,
    5.95,
    -20.4,
    5.4,
    -15.6,
    5.4,
    0,
    6.2,
    8,
    6.1,
    14,
    5.8,
    44,
    5.8,
    54,
    5.2,
    92,
    4.95,
    112,
    4.9,
    125,
    4.6,
    131.5,
    4.4,
    south,
    4
  ),
  east = taper(
    north,
    -4,
    -20,
    -4.1,
    -14,
    -3.4,
    3,
    -3.4,
    6,
    -3.8,
    20,
    -4,
    54,
    -4.1,
    92,
    -4.3,
    98,
    -4.2,
    131,
    -4.2,
    south,
    -4
  ),
  middle: Offset = (s) => (west(s) + east(s)) / 2
const row = (from: number, to: number, o: Offset, step = 5) => {
  const n = Math.max(1, Math.ceil((to - from) / step))
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = from + ((to - from) * i) / n
    return on(s, o(s))
  })
}
/** Surface between two offsets, the first further east. */
function band(k: Kit, from: number, to: number, l: Offset, r: Offset, y: number, finish: string) {
  const a = row(from, to, l),
    b = row(from, to, r)
  for (let i = 1; i < a.length; i++) {
    const at = ([x, z]: Vec2): [number, number, number] => [x, y, z]
    k.tri(at(a[i - 1]), at(b[i - 1]), at(b[i]), finish)
    k.tri(at(a[i - 1]), at(b[i]), at(a[i]), finish)
  }
}

/** Metres along a side street from the middle of Hills Road, then to its right. */
const arm =
  ([x, z]: Vec2, [u, v]: Vec2) =>
  (d: number, r: number): Vec2 => [x + u * d - v * r, z + v * d + u * r]
const norwich = arm([873.4, 877.7], [-0.9861, 0.1663]),
  bateman = arm([898.8, 925], [-0.9328, 0.3604]),
  glisson = arm([842.7, 823.3], [0.7936, -0.6084]),
  highsett = arm([873.4, 877.7], [0.8933, -0.4494])
const turn = (a: Vec2, corner: Vec2, b: Vec2, r: number) => bend([...a, 0, ...corner, r, ...b, 0])

// Every kerb runs so that one side of it is always paved: the right side in the
// west, the left side in the east.
const kerbs = {
  charter: [...row(north, 30, west), ...turn(on(32, 5.8), norwich(7.2, 3.05), norwich(12, 3.05), 5)],
  crowns: [
    ...turn(norwich(12, -3.05), norwich(4.6, -3.05), on(54, 5.2), 5),
    ...row(58, 86, west),
    ...turn(on(88, 4.97), bateman(5.4, 2.95), bateman(9, 2.95), 5),
  ],
  bateman: [...turn(bateman(9, -2.95), bateman(4.6, -2.95), on(109.5, 4.9), 4), ...row(111, south, west)],
  north: [
    ...turn(glisson(9, 2.95), glisson(3.1, 2.95), on(-6, -3.4), 3.5),
    ...row(-3, 38, east),
    ...turn(on(40, -4.05), highsett(4.05, -2.95), highsett(7.2, -2.95), 2.4),
  ],
  south: [
    ...turn(highsett(7.2, 2.95), highsett(4.1, 2.95), on(54.5, -4.1), 2.4),
    ...row(58, 126, east),
    ...turn(on(127.6, -4.2), on(130.6, -4.2), [919.6, 948.1], 1.6),
  ],
}
/** Where a kerb is lowered: at crossings and drives. */
const drops: Partial<Record<keyof typeof kerbs, Vec2[]>> = {
  charter: [on(-8.7, 5.6), norwich(9.6, 3.05)],
  crowns: [norwich(9.6, -3.05), bateman(8, 2.95)],
  bateman: [bateman(8, -2.95), on(111.6, 4.9)],
  north: [on(-8.7, -3.4), on(10.7, -3.8), on(14.3, -3.9), on(31.5, -4)],
  south: [on(111.6, -4.2)],
}

function kerbstone(k: Kit, name: keyof typeof kerbs) {
  const side = name === 'north' || name === 'south' ? -1 : 1,
    { line, lift } = dropped(kerbs[name], drops[name]),
    top = lift.map((t) => 0.004 + t * 0.014)
  const between = (l: number, r: number, y: number | number[], finish: string) =>
    strip(k, line, Math.min(l * side, r * side), Math.max(l * side, r * side), y, y, finish)
  between(0, 0.15, top, granite)
  between(-0.3, 0, gully, channel)
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      [p, q, u, v] = side > 0 ? [b, a, top[i + 1], top[i]] : [a, b, top[i], top[i + 1]]
    k.groundWall([p[0], u, p[1]], [p[0], road, p[1]], [q[0], road, q[1]], [q[0], v, q[1]], 'stone:#8f8a80')
  })
}

const dashes = (k: Kit, line: Vec2[], width: number, on: number, gap: number, finish = white, y = paint) => {
  const end = stationsOf(line).at(-1)!
  for (let s = 0; s + on * 0.5 < end; s += on + gap)
    strip(k, part(line, s, s + on), -width / 2, width / 2, y, y, finish)
}
/** Strokes across a line that leans one way and then the other. */
const zigzag = (k: Kit, from: number, to: number, o: Offset) => {
  const n = Math.round((to - from) / 2)
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const s = from + (i * (to - from)) / n
    return on(s, o(s) + (i % 2 ? 0.34 : 0))
  })
  strip(k, line, -0.05, 0.05, paint, paint, white)
}

/** The carriageway with its lanes and paint. */
export function* carriageway(k: Kit) {
  const stops = [north, -8, 20, 45, 70, 96, 116, south]
  for (let i = 1; i < stops.length; i++) {
    terrain(k, () => band(k, stops[i - 1], stops[i], plus(east, -0.05), plus(west, 0.05), road, tar))
    yield
  }
  // Mouths. Blocks fill those in the west, and Highsett and Claremont are asphalt.
  const curve = (name: keyof typeof kerbs, a: Vec2, b: Vec2) => {
    const line = kerbs[name],
      near = (p: Vec2) => line.reduce((best, q, i) => (length(p, q) < length(p, line[best]) ? i : best), 0)
    return line.slice(near(a), near(b) + 1)
  }
  const mouth = [
    ...curve('charter', on(32, 5.8), norwich(12, 3.05)),
    ...curve('crowns', norwich(12, -3.05), on(54, 5.2)),
  ]
  tiled(k, mouth, table, tables, [0.9861, -0.1663])
  tiled(
    k,
    [
      ...curve('crowns', on(88, 4.97), bateman(9, 2.95)),
      ...curve('bateman', bateman(9, -2.95), on(109.5, 4.9)),
    ],
    table,
    tables,
    [0.9328, -0.3604]
  )
  tiled(
    k,
    [
      ...curve('north', on(40, -4.05), highsett(7.2, -2.95)),
      ...curve('south', highsett(7.2, 2.95), on(54.5, -4.1)),
    ],
    road,
    tar
  )
  // The rounded corner at Glisson Road lies outside both ribbons.
  tiled(
    k,
    [...curve('north', glisson(9, 2.95), on(-6, -3.4)), on(-6, -3), glisson(3.4, 1), glisson(9, 2.7)],
    road - 0.001,
    tar
  )
  tiled(k, [...curve('south', on(127.6, -4.2), [919.6, 948.1]), [924.2, 956.1], on(south, -4)], road, tar)
  yield

  const edge = 0.3
  // The western lane is shared with buses north of Norwich Street, then narrows.
  const wide = taper(north, 1.5, -12, 3, 50, 3),
    shared: Offset = (s) => west(s) - edge - wide(s)
  terrain(k, () => {
    band(k, north, 50, shared, plus(west, -edge), patch, red)
    band(k, 50, 90, plus(west, -edge - 1.5), plus(west, -edge), patch, red)
    band(k, 113.4, south, plus(west, -edge - 1.5), plus(west, -edge), patch, red)
  })
  yield
  terrain(k, () => {
    band(k, north, 42, plus(east, edge), plus(east, edge + 1.6), patch, red)
    band(k, 42, 98, plus(east, edge), plus(east, edge + 1.6), patch, red)
    band(k, 98, south, plus(east, edge), plus(east, edge + 1.6), patch, red)
  })
  yield
  // Darker repairs round the covers
  terrain(k, () => {
    for (const [s, o, w, d] of [
      [-3, 0.4, 2.6, 1.5],
      [26, 0.2, 2, 1.4],
      [61, -0.6, 2.2, 1.3],
      [100.5, -0.4, 2.4, 1.5],
      [105, 1.6, 2, 1.3],
    ]) {
      const [x, z] = on(s, o)
      k.at(x, 0, z, yawOf(on(s, o), on(s + 1, o)), () => {
        const ring = (w: number, d: number): [number, number][] => [
          [-w / 2, -d / 2],
          [-w / 2, d / 2],
          [w / 2, d / 2],
          [w / 2, -d / 2],
        ]
        k.convexGround(ring(w, d), patch, 'asphalt:#8a8783')
        k.convexGround(ring(0.95, 0.65), paint, 'grate:#8b8a88')
      })
    }
  })
  yield
  terrain(k, () => {
    for (const [from, to] of [
      [north + 1, -13],
      [-4, 40],
      [50, 107],
      [116, south],
    ])
      dashes(k, row(from, to, middle), 0.1, 4, 2)
    // Edge of each red lane
    const narrow = plus(west, -edge - 1.5),
      own = plus(east, edge + 1.6)
    dashes(k, row(-3, 40, shared), 0.12, 1, 1)
    dashes(k, row(51, 90, narrow), 0.12, 2, 2)
    dashes(k, row(116, south, narrow), 0.12, 2, 2)
    dashes(k, row(-4, 42, own), 0.12, 2, 2)
    dashes(k, row(51, 107, own), 0.12, 2, 2)
    dashes(k, row(116, south, own), 0.12, 2, 2)
  })
  yield
  terrain(k, () => {
    for (const [side, from, to] of [
      [east, 9, 40],
      [east, 54, 98],
      [east, 121, 127],
      [west, 9, 30],
      [west, 57, 86],
      [west, 122, 133],
    ] as const)
      for (const inset of [0.42, 0.56]) {
        const o = plus(side, side === west ? -inset : inset)
        strip(k, row(from, to, o), -0.03, 0.03, paint, paint, yellow)
      }
    // Crossings: stop lines, studs and zigzags
    for (const s of [-8.7, 111.6]) {
      const across = (at: number, a: number, b: number) => [on(at, a), on(at, b)]
      strip(k, across(s - 2.7, east(s) + 0.35, middle(s)), -0.1, 0.1, paint, paint, white)
      strip(k, across(s + 2.7, middle(s), west(s) - 0.35), -0.1, 0.1, paint, paint, white)
      for (const d of [-1.6, 1.6]) dashes(k, across(s + d, east(s) + 0.4, west(s) - 0.4), 0.1, 0.1, 0.45)
    }
    for (const [from, to] of [
      [north + 1, -12.4],
      [-5, 8],
      [99.5, 108],
      [115.4, 121],
    ]) {
      if (from > -13) zigzag(k, from, to, plus(east, 0.75))
      if (from !== 99.5) zigzag(k, from, to, plus(west, -1.1))
    }
    // Give-way lines at the side streets
    for (const [from, to] of [
      [39.5, 49.6],
      [94.5, 105.5],
    ])
      for (const o of [0.1, 0.45])
        dashes(
          k,
          row(from, to, (s) => west(s) + o),
          0.12,
          0.6,
          0.3
        )
  })
  terrain(k, () => {
    for (const [s, side] of [
      [2, 1],
      [58, 1],
      [118, 1],
      [18, -1],
      [70, -1],
    ]) {
      const o = side > 0 ? west(s) - (s < 44 ? 1.8 : 1.05) : east(s) + 1.1,
        [x, z] = on(s, o)
      // The symbol faces the rider: north in the west and south in the east.
      k.at(0, paint - 0.003, 0, 0, () =>
        cycle(k, x, z, yawOf(on(s, o), on(s + 1, o)) + (side > 0 ? Math.PI / 2 : -Math.PI / 2))
      )
    }
  })
  yield
}

/** Footways on both sides, back to the walls and forecourts. */
export function* footways(k: Kit) {
  tiled(
    k,
    [
      ...kerbs.north,
      [877.7, 871],
      [865.3, 848.1],
      [859.5, 837.3],
      [859.15, 836.65],
      [857.3, 837.4],
      [850.2, 826.8],
      [850.6, 823.3],
      // Between the front of No. 35 and the pavement of Glisson Road
      [864.2, 814.6],
      [863.83, 812.97],
      glisson(19, 4.3),
      glisson(9, 4.3),
    ],
    foot - 0.001,
    slabs
  )
  yield
  tiled(
    k,
    [...kerbs.south, [918, 945.4], [909.2, 928.7], [904.6, 919], [892.5, 897.1], [881.6, 877.4]],
    foot - 0.001,
    slabs
  )
  yield
  tiled(
    k,
    [
      ...kerbs.charter,
      norwich(12, 4.4),
      norwich(40, 4.4),
      [831.7, 879.5],
      [849.1, 869.1],
      [840.9, 854.4],
      [846.2, 851.5],
      [835, 830.6],
      [829.3, 818.7],
    ],
    foot - 0.001,
    slabs
  )
  yield
  tiled(
    k,
    [
      ...kerbs.crowns,
      bateman(9, 4.4),
      [878.6, 924.1],
      on(90.6, 8.1),
      on(77.2, 8.1),
      on(77.2, 14.6),
      on(73.4, 14.6),
      on(73.4, 9.3),
      on(54.5, 9.3),
      [867.2, 886],
      norwich(12, -4.4),
    ],
    foot - 0.001,
    slabs
  )
  yield
  tiled(
    k,
    [...kerbs.bateman, [911.3, 957.1], [907.9, 957.5], on(112, 8), bateman(9, -4.4)],
    foot - 0.001,
    slabs
  )
  yield
  terrain(k, () => (Object.keys(kerbs) as (keyof typeof kerbs)[]).forEach((name) => kerbstone(k, name)))
  yield
  terrain(k, () => {
    // Buff at the signals, grey at the side streets
    landing(k, kerbs.charter, on(-8.7, 5.6), 0.8, buff)
    landing(k, kerbs.north, on(-8.7, -3.4), -0.8, buff)
    landing(k, kerbs.bateman, on(111.6, 4.9), 1.2, buff)
    landing(k, kerbs.south, on(111.6, -4.2), -1.2, buff)
    for (const [name, spot] of [
      ['charter', norwich(9.6, 3.05)],
      ['crowns', norwich(9.6, -3.05)],
      ['crowns', bateman(8, 2.95)],
      ['bateman', bateman(8, -2.95)],
    ] as const)
      landing(k, kerbs[name], spot, 0.8, 'tactile:#b5aea2')
  })
  yield
}

const black = 'metal:#1c1f21',
  scarlet = 'enamel:#b4241f'

/** Signals with a white-edged backing board, facing the traffic that they stop. */
function lights(k: Kit, [x, z]: Vec2, yaw: number) {
  signal(k, x, z, yaw)
  k.at(x, 0, z, yaw, () => {
    k.box(0, 3.1, 0.105, 0.6, 1.28, 0.02, '#e8e7e1')
    k.box(0, 3.1, 0.085, 0.6, 1.28, 0.02, black)
    k.box(0, 0.9, 0, 0.13, 0.12, 0.13, '#e8e7e1')
    // The head for people on foot looks across the road.
    k.box(0.15, 2.35, -0.05, 0.22, 0.5, 0.28, black)
  })
}

/** Royal Mail pillar box. */
function pillar(k: Kit) {
  k.cyl(0, 0.08, 0, 0.25, 0.25, 0.2, black, 14)
  k.cyl(0, 0.78, 0, 0.215, 0.215, 1.3, scarlet, 16)
  k.cyl(0, 1.45, 0, 0.255, 0.24, 0.09, scarlet, 16)
  k.cyl(0, 1.54, 0, 0.12, 0.25, 0.1, scarlet, 16)
  k.box(0, 1.26, 0.2, 0.25, 0.045, 0.05, black)
  k.box(0, 1.02, 0.21, 0.17, 0.2, 0.02, '#e9e6da')
}

/** Red telephone kiosk with eight rows of panes. */
function kiosk(k: Kit) {
  k.box(0, 0.06, 0, 0.94, 0.16, 0.94, '#3a3634')
  k.box(0, 2.22, 0, 0.9, 0.26, 0.9, scarlet)
  k.box(0, 2.38, 0, 0.96, 0.06, 0.96, scarlet)
  k.box(0, 2.45, 0, 0.72, 0.1, 0.72, scarlet)
  k.box(0, 1.12, 0, 0.78, 1.96, 0.78, 'glass:#4d5b60')
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      k.box(-0.41, 1.1, 0.41, 0.1, 2.05, 0.1, scarlet)
      k.box(0, 0.32, 0.4, 0.74, 0.4, 0.06, scarlet)
      k.box(0, 2.24, 0.456, 0.62, 0.14, 0.012, '#ece8db')
      if (i > 2) return // A plain panel at the back
      for (const x of [-0.2, 0.2]) k.box(x, 1.28, 0.4, 0.03, 1.6, 0.045, scarlet)
      for (let j = 0; j < 8; j++) k.box(0, 0.54 + j * 0.205, 0.4, 0.74, 0.028, 0.045, scarlet)
      k.sign(0, 2.24, 0.464, 0.58, 0.11, 'TELEPHONE', '#ece8db', '#1d1a18', 0, { height: 0.72, border: false })
    })
}

function lanternPost(k: Kit) {
  k.cyl(0, 0.35, 0, 0.1, 0.15, 0.8, black, 10)
  k.cyl(0, 1.6, 0, 0.045, 0.065, 1.9, black, 10)
  k.rod(-0.28, 2.42, 0, 0.28, 2.42, 0, 0.02, black, 6)
  k.cyl(0, 2.6, 0, 0.1, 0.05, 0.16, black, 8)
  k.cyl(0, 2.92, 0, 0.23, 0.13, 0.48, 'glass:#aab4b2', 6)
  k.cyl(0, 3.24, 0, 0.05, 0.27, 0.2, black, 6)
  k.cyl(0, 3.4, 0, 0.012, 0.03, 0.16, black, 6)
}

/** Shelter open to the road, which lies along local +Z. */
function busShelter(k: Kit) {
  const w = 4,
    d = 1.4
  for (const x of [-w / 2 + 0.04, -0.7, 0.7, w / 2 - 0.04])
    k.box(x, 1.18, -d / 2 + 0.05, 0.06, 2.4, 0.06, black)
  for (const x of [-1, 1]) k.box(x * (w / 2 - 0.04), 1.18, d / 2 - 0.35, 0.06, 2.4, 0.06, black)
  k.box(0, 2.42, 0, w + 0.1, 0.1, d + 0.1, black)
  k.box(0, 1.25, -d / 2 + 0.04, w - 0.14, 1.75, 0.015, 'plateGlass:#a9bcc0')
  for (const x of [-1, 1]) k.box(x * (w / 2 - 0.04), 1.25, -0.18, 0.015, 1.75, 0.9, 'plateGlass:#a9bcc0')
  // The end towards Norwich Street carries a poster case.
  k.box(w / 2 + 0.03, 1.25, -0.1, 0.09, 1.9, 1.25, black)
  for (const s of [-1, 1]) k.box(w / 2 + 0.03 + s * 0.05, 1.27, -0.1, 0.01, 1.66, 1.08, '#c8d0cf')
  k.box(-0.3, 0.52, -d / 2 + 0.3, 2.4, 0.05, 0.26, 'matte:#8a4a40')
  for (const x of [-1.2, 0.6]) k.box(x, 0.25, -d / 2 + 0.3, 0.05, 0.52, 0.16, black)
  k.box(-1.4, 1.5, -d / 2 + 0.09, 0.6, 0.85, 0.04, '#e9e8e2')
}

/** Guard rail with upright bars. */
function barrier(k: Kit, line: Vec2[]) {
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      d = length(a, b),
      n = Math.round(d / 0.13),
      grey = 'metal:#7f8585'
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (const y of [0.16, 1]) k.box(0, y, 0, d, 0.05, 0.05, grey)
      for (let i = 1; i < n; i++) k.box((i / n - 0.5) * d, 0.58, 0, 0.018, 0.82, 0.018, grey)
      for (const x of [-d / 2, d / 2]) k.box(x, 0.5, 0, 0.06, 1.1, 0.06, grey)
    })
  })
}

export function* furniture(k: Kit) {
  const facing = (s: number) => yawOf(on(s, 0), on(s + 1, 0))
  terrain(k, () => {
    for (const [x, z] of lamps) column(k, x, z, facing(50) + Math.PI)
    for (const [x, z] of eastLamps) column(k, x, z, facing(50))
    // Southbound traffic keeps to the east side, so its lights face north.
    const towardNorth = facing(50) - Math.PI / 2
    signals.forEach((p, i) => lights(k, p, i % 2 ? towardNorth : towardNorth + Math.PI))
  })
  yield
  terrain(k, () => {
    k.at(...([pillarBox[0], 0, pillarBox[1]] as const), facing(5), () => pillar(k))
    k.at(phoneBox[0], 0, phoneBox[1], facing(18) + Math.PI, () => kiosk(k))
    k.at(lantern[0], 0, lantern[1], facing(18), () => lanternPost(k))
    k.at(shelter[0], 0, shelter[1], facing(66) + Math.PI, () => busShelter(k))
    barrier(k, guard)
    // The names on the blue route board are not legible in the photographs.
    board(k, on(22.4, 7.4), facing(22) + Math.PI / 2, {
      w: 1.05,
      h: 0.62,
      foot: 2.2,
      back: 'enamel:#1f5fa8',
      lines: [],
    })
  })
  yield
}
