import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { walkHeight } from '../../walkHeight'
import { devonshireHomes } from '../devonshireHomes'
import { black, bin, edge } from '../devonshireParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { roadSection } from '../roadSection'
import {
  bins,
  cars,
  cottages,
  flats,
  frontWalls,
  lamps,
  palisade,
  pickets,
  rearHedge,
  signWall,
  yard,
} from './plans/devonshireCorner'

// Mill Road from Devonshire Road to the railway bridge, with the homes, flats
// and yards beside its western ramp. The Railway Cottages have their own model.
// Outlines: OpenStreetMap contributors. Heights: Environment Agency lidar,
// December 2019.
// Corner shop: Geograph 7142942, 25 June 2021, and 7840934, 5 August 2024. The
// name is confirmed by a food hygiene rating of 4 December 2024 and by reviews
// up to January 2026. The tenant next door is not dated, so its board is blank.
// Houses: Geograph 3610615, 18 August 2013. Homes of 2018: 5938048, 12 October
// 2018. Flats and their steps: Mill Road History Project report on Nos 124-134,
// January 2016. Railway roofs: the same report.
// Road, railings, murals and trees: 6982115, 4 October 2021; 7354538, 2 December
// 2022; 8284759, 2 April 2026; 8290529, 8 April 2026. Two framed panels: 6353883.
// Estimated: window sizes, rear walls, the yard, low planting, lamp positions,
// the outline of each mural and the levels of the 2018 homes.
const way = (id: string) => region.roads.find((f) => f.id === id)!
const ramp = way('w108165636'),
  bridge = way('w4241931'),
  foot = way('w1334384697')
const asphalt = 'asphalt:#b6b0a7',
  flags = 'pavement:#cbc5b9',
  white = 'marking:#d9d7c7',
  yellow = 'marking:#d2ab3f',
  cream = '#e7e3d6'
// The deck starts this far along the ramp. Before it the road lies on the ground.
const start = 22.27

/** Paint one length of a segment between two offsets, on the ground or on the deck. */
function band(k: Kit, f: typeof ramp, i: number, [from, to]: Vec2, [l, r]: Vec2, finish: string, lift: number) {
  const { point, d } = roadSection(f, i),
    raised = f === bridge || (f === ramp && i * 19.8 + from > start - 0.1)
  // Eight levels set the curve of the bridge. Break at each one.
  const n = f === bridge ? Math.max(1, Math.round(((to - from) / d) * 24)) : Math.ceil((to - from) / 6)
  const at = (s: number, o: number): P3 => {
    const [x, , z] = point(s / d, o, 0)
    return [x, raised ? walkHeight(x, z) + lift : lift - 0.009, z]
  }
  const draw = () => {
    for (let j = 0; j < n; j++) {
      const s = from + ((to - from) * j) / n,
        t = from + ((to - from) * (j + 1)) / n
      const [a, b, c, e] = [at(s, l), at(s, r), at(t, r), at(t, l)]
      k.tri(a, b, c, finish)
      k.tri(a, c, e, finish)
    }
  }
  if (raised) absolute(k, draw)
  else terrain(k, draw)
}

/** Lines along the whole approach. Stations run from the start of the ramp. */
function* lines(k: Kit) {
  const spans: [typeof ramp, number, number, number][] = [
    [foot, 0, 0, 6.45],
    [ramp, 0, 0, 19.75],
    [ramp, 1, 0, start - 19.8],
    [ramp, 1, start - 19.8, 19.74],
    [ramp, 2, 0, 23.21],
    [ramp, 3, 0, 24.48],
    [bridge, 0, 0, 42.94],
  ]
  for (const [f, i, from, to] of spans) {
    for (const side of [-1, 1])
      for (const inset of [0.3, 0.46]) {
        // The mouth of Headly Street stays open.
        const a = side < 0 && f === ramp && !i ? 8 : from
        if (side < 0 && f === foot) continue
        const o = side * (2.95 - inset)
        band(k, f, i, [a, to], [o - 0.035, o + 0.035], yellow, 0.012)
      }
    if (f === foot) continue
    const a = f === ramp && !i ? 3 : from
    band(k, f, i, [a, to], [-0.06, 0.06], white, 0.013)
    if (f === bridge)
      for (let s = 1.79; s < 41; s += 5.367) band(k, f, i, [s, s + 1.789], [0.2, 0.31], white, 0.013)
    else band(k, f, i, [a, to], [0.2, 0.31], white, 0.013)
    yield
  }
}

/** Worn red surface at the foot of the ramp, with a limit sign and two cycles painted on it. */
function redPatch(k: Kit) {
  band(k, ramp, 0, [0.4, 18.4], [-2.4, 2.4], 'asphalt:#dba99f', 0.006)
  const { point, d } = roadSection(ramp, 0)
  const flat = (points: Vec2[]) => {
    const ring = points.map(([s, o]): P3 => {
      const [x, , z] = point(s / d, o, 0)
      return [x, 0.004, z]
    })
    const [a, b, c] = ring
    const down = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0
    if (down) ring.reverse()
    for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], white)
  }
  const stroke = ([s, o]: Vec2, [t, p]: Vec2, w = 0.11) => {
    const n = Math.hypot(t - s, p - o),
      u = ((p - o) / n) * (w / 2),
      v = ((t - s) / n) * (w / 2)
    flat([
      [s + u, o - v],
      [t + u, p - v],
      [t - u, p + v],
      [s - u, o + v],
    ])
  }
  const ring = (s: number, o: number, a: number, b: number, w: number, n: number) => {
    const at = (i: number): Vec2 => [
      s + a * Math.cos((i * 2 * Math.PI) / n),
      o + b * Math.sin((i * 2 * Math.PI) / n),
    ]
    for (let i = 0; i < n; i++) stroke(at(i), at(i + 1), w)
  }
  terrain(k, () => {
    // Read from the west on the left side of the road.
    const s = 16,
      o = -1.45
    ring(s, o, 1.35, 0.78, 0.11, 18)
    const digit = (x: number, bars: [Vec2, Vec2][]) => {
      for (const [a, b] of bars) stroke([s + a[1], o + x + a[0]], [s + b[1], o + x + b[0]], 0.1)
    }
    const [l, r, h] = [-0.16, 0.16, 0.62]
    digit(-0.27, [
      [
        [l, h],
        [r, h],
      ],
      [
        [r, h],
        [r, 0.05],
      ],
      [
        [r, 0.05],
        [l, -h],
      ],
      [
        [l, -h],
        [r, -h],
      ],
    ])
    digit(0.27, [
      [
        [l, h],
        [r, h],
      ],
      [
        [r, h],
        [r, -h],
      ],
      [
        [r, -h],
        [l, -h],
      ],
      [
        [l, -h],
        [l, h],
      ],
    ])
    for (const [s, o, t] of [
      [10.4, -1.4, 1],
      [13, 1.4, -1],
    ]) {
      for (const p of [-0.42, 0.42]) ring(s, o + p, 0.42, 0.26, 0.06, 10)
      const bar = (a: Vec2, b: Vec2) => stroke([s + t * a[0], o + t * a[1]], [s + t * b[0], o + t * b[1]], 0.06)
      bar([0, -0.42], [0.62, -0.2])
      bar([0.62, -0.2], [0.62, 0.26])
      bar([0.62, 0.26], [0, 0])
      bar([0, 0], [0.62, -0.2])
      bar([0, 0.42], [0.85, 0.22])
      bar([0.85, 0.22], [0.85, 0.45])
    }
  })
}

// Bridge frame: X runs east along the axis and +Z lies to the south.
const [west, eastEnd] = bridge.points
const heights = new Map<number, number>()
const deck = (s: number) => {
  let y = heights.get(s)
  if (y === undefined) {
    const t = s / length(west, eastEnd)
    y = walkHeight(west[0] + (eastEnd[0] - west[0]) * t, west[1] + (eastEnd[1] - west[1]) * t)
    heights.set(s, y)
  }
  return y
}
const knot = 42.94 / 8

/** Solid length of parapet that follows the deck and hides the railing inside it. */
function wall(k: Kit, side: number, [from, to]: Vec2, half: number, [low, high]: Vec2, finish: string) {
  const stops = [from]
  for (let i = Math.ceil(from / knot + 0.01); i * knot < to - 0.05; i++) stops.push(i * knot)
  stops.push(to)
  const o = side * 4.83
  const quad = (a: P3, b: P3, c: P3, d: P3) => {
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
  stops.slice(1).forEach((t, i) => {
    const s = stops[i],
      at = (x: number, y: number, z: number): P3 => [x, deck(x) + y, o + z]
    quad(at(s, low, half), at(t, low, half), at(t, high, half), at(s, high, half))
    quad(at(t, low, -half), at(s, low, -half), at(s, high, -half), at(t, high, -half))
    quad(at(s, high, half), at(t, high, half), at(t, high, -half), at(s, high, -half))
    if (low > 0) quad(at(s, low, -half), at(t, low, -half), at(t, low, half), at(s, low, half))
  })
  for (const [x, t] of [
    [from, -1],
    [to, 1],
  ])
    k.at(x, deck(x), o, (t * Math.PI) / 2, () =>
      k.box(0, (low + high) / 2, -0.01, 2 * half, high - low, 0.02, finish)
    )
}

/** Flat shapes on the road side of a parapet: station, height, layer. */
function mural(k: Kit, side: number) {
  const face = (layer: number) => side * (4.69 - 0.004 * layer)
  const shape = (points: Vec2[], tint: string, layer = 1) => {
    const ring = points.map(([s, h]): P3 => [s, deck(s) + h, face(layer)])
    if (side > 0) ring.reverse()
    for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], tint)
  }
  const round = (s: number, h: number, r: number, n = 14, from = 0, to = 1): Vec2[] =>
    Array.from({ length: n }, (_, i) => {
      const a = 2 * Math.PI * (from + ((to - from) * i) / (to - from < 1 ? n - 1 : n))
      return [s + r * Math.cos(a), h + r * Math.sin(a)]
    })
  const petals = (s: number, h: number, r: number, long: number, n: number, tint: string, layer: number) => {
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        b = Math.PI / n
      shape(
        [
          [s + r * Math.cos(a - b), h + r * Math.sin(a - b)],
          [s + (r + long) * Math.cos(a), h + (r + long) * Math.sin(a)],
          [s + r * Math.cos(a + b), h + r * Math.sin(a + b)],
        ],
        tint,
        layer
      )
    }
  }
  return { shape, round, petals, face }
}

function southMural(k: Kit) {
  const { shape, round, petals, face } = mural(k, 1)
  const [from, to] = [6.2, 29.4]
  wall(k, 1, [from, to], 0.135, [-0.2, 1.3], '#7fb89b')
  wall(k, 1, [from - 0.05, to + 0.05], 0.17, [1.3, 1.39], '#2a66b0')
  const field = (l: number, r: number, tint: string) => {
    for (let s = l; s < r - 0.01; ) {
      const t = Math.min(r, (Math.floor(s / knot + 0.001) + 1) * knot)
      shape(
        [
          [s, 0.02],
          [t, 0.02],
          [t, 1.29],
          [s, 1.29],
        ],
        tint,
        1
      )
      s = t
    }
  }
  field(12.6, 19.8, '#1f4f8a')
  field(25.4, 29.4, '#2d7f9c')
  for (const [s, r, hot, warm] of [
    [10.6, 0.5, '#c8573a', '#e39a52'],
    [17.9, 0.46, '#d7693f', '#e8b04e'],
    [23.4, 0.5, '#c8573a', '#e39a52'],
  ] as const) {
    petals(s, 0.66, r * 0.86, 0.17, 14, hot, 2)
    shape(round(s, 0.66, r * 0.88), warm, 3)
    shape(round(s, 0.66, r * 0.62), hot, 4)
    shape(round(s, 0.66, r * 0.36, 10), warm, 5)
    shape(round(s, 0.66, r * 0.16, 8), '#8a2f2c', 6)
  }
  for (const [s, h, r, tint, eye] of [
    [7.6, 0.8, 0.2, '#f0e3c8', '#d7693f'],
    [8.7, 0.46, 0.17, '#e8b04e', '#8a2f2c'],
    [13.6, 0.72, 0.22, '#8fcbd0', '#e8b04e'],
    [15.9, 0.42, 0.18, '#e07f7c', '#f0e3c8'],
    [21.2, 0.88, 0.17, '#d0544a', '#f0e3c8'],
    [26.6, 0.74, 0.24, '#e8b04e', '#c8573a'],
    [28.3, 0.52, 0.2, '#f0e3c8', '#1f4f8a'],
  ] as const) {
    petals(s, h, r * 0.45, r * 0.9, 7, tint, 2)
    shape(round(s, h, r * 0.42, 8), eye, 3)
    if (h > 0.6)
      shape(
        [
          [s - 0.025, 0.04],
          [s + 0.025, 0.04],
          [s + 0.02, h - r * 0.7],
          [s - 0.02, h - r * 0.7],
        ],
        '#2f6d50',
        2
      )
  }
  // Leaves along the foot of the wall.
  for (let i = 0; i < 26; i++) {
    const s = from + 0.6 + i * 0.86,
      h = 0.26 + ((i * 7) % 5) * 0.05
    shape(
      [
        [s - 0.11, 0.03],
        [s + 0.05, 0.03],
        [s + 0.12 - (i % 3) * 0.1, h],
      ],
      i % 2 ? '#3d8a68' : '#d9c65a',
      2
    )
  }
  k.sign(20.5, deck(20.5) + 0.52, face(3), 0.95, 0.42, 'CB1', '#7fb89b', '#1d3f75', Math.PI, {
    font: 'Arial,sans-serif',
    weight: 800,
    height: 0.86,
    border: false,
  })
  for (const s of [from - 0.2, to + 0.2])
    k.box(s, deck(s) + 0.62, 4.83, 0.36, 1.72, 0.44, s < 10 ? '#2356a0' : 'stock:#c9b79a')
}

function northMural(k: Kit) {
  const { shape, round } = mural(k, -1)
  const [from, to] = [3, 26.6]
  wall(k, -1, [from, to], 0.135, [-0.2, 1.3], '#e9e2cf')
  wall(k, -1, [from - 0.05, to + 0.05], 0.17, [1.3, 1.39], '#2f86b8')
  // Blocks of colour that lean and overlap, each no longer than a panel.
  const tints = ['#d95f3b', '#2f7f9d', '#edb53f', '#20262b', '#c9483f', '#74b7a4', '#1f4f8a', '#e8905a']
  for (let i = 0; i < 16; i++) {
    const s = from + 0.05 + i * 1.47,
      lean = ((i * 5) % 4) * 0.13 - 0.2,
      right = Math.min(to - 0.02, s + 1.46)
    shape(
      [
        [s, 0.02],
        [right, 0.02],
        [Math.min(to - 0.02, right + lean), 1.29],
        [Math.max(from, s + lean), 1.29],
      ],
      tints[i % 8],
      1 + (i % 2)
    )
  }
  for (let i = 0; i < 15; i++) {
    const s = from + 1 + i * 1.53,
      r = 0.34 + ((i * 3) % 4) * 0.05,
      h = 0.5 + ((i * 7) % 5) * 0.07
    if (i % 3 === 2) shape(round(s, 0.04, r * 1.5, 9, 0, 0.5), tints[(i + 4) % 8], 3)
    else {
      shape(round(s, h, r), i % 2 ? '#efe8d6' : tints[(i + 3) % 8], 3)
      shape(round(s, h, r * 0.62, 12), tints[(i + 6) % 8], 4)
      shape(round(s, h, r * 0.26, 8), i % 2 ? '#20262b' : '#efe8d6', 5)
    }
  }
  // Brick pier, then two framed panels under a stone coping.
  for (const s of [from - 0.25, to + 0.3]) k.box(s, deck(s) + 0.66, -4.83, 0.5, 1.8, 0.5, 'stock:#c9b79a')
  const [l, r] = [30, 36.7]
  wall(k, -1, [l, r], 0.15, [-0.2, 1.24], 'stone:#e6dcc6')
  wall(k, -1, [l - 0.06, r + 0.06], 0.22, [1.24, 1.38], 'stone:#f3ecdc')
  for (const [a, b, tint] of [
    [30.25, 33.2, '#17408c'],
    [33.5, 36.45, '#5fa6c4'],
  ] as const)
    for (const [s, t] of [
      [a, Math.min(b, 6 * knot)],
      [Math.max(a, 6 * knot), b],
    ])
      if (t > s + 0.01)
        shape(
          [
            [s, 0.16],
            [t, 0.16],
            [t, 1.12],
            [s, 1.12],
          ],
          tint,
          6
        )
  shape(round(31.7, 0.62, 0.3), '#6fc0d2', 7)
  shape(round(31.62, 0.68, 0.14, 8), '#4f8f4a', 8)
  shape(round(31.84, 0.5, 0.1, 7), '#4f8f4a', 8)
  for (let i = 0; i < 12; i++) {
    const s = 30.45 + ((i * 0.83) % 2.6),
      h = 0.26 + ((i * 0.37) % 0.78)
    if (Math.hypot(s - 31.7, h - 0.62) > 0.38)
      shape(round(s, h, 0.05, 5), ['#e39a52', '#e9e2cf', '#c9483f', '#d9c65a'][i % 4], 7)
  }
  for (const [i, tint] of ['#d0544a', '#e8b04e', '#5d9a55', '#3a67a8', '#d9c4a0'].entries())
    shape(round(35, 0.18, 0.84 - i * 0.13, 12, 0, 0.5), tint, 7 + i)
  shape(round(36.05, 0.98, 0.11, 8), '#edc545', 7)
}

/** Locked gate over the old steps, hung with notices, between brick piers. */
function noticeGate(k: Kit) {
  const [l, r] = [3.5, 5.6],
    y = deck(4.5),
    z = 4.66
  for (const s of [l - 0.2, r + 0.02]) k.box(s, y + 0.75, 4.83, 0.36, 1.9, 0.44, 'stock:#b8a98f')
  for (const h of [0.14, 0.95, 1.72]) k.box((l + r) / 2, y + h, z, r - l, 0.05, 0.05, 'metal:#7d8488')
  for (let i = 0; i <= 14; i++) k.box(l + ((r - l) * i) / 14, y + 0.93, z, 0.025, 1.6, 0.025, 'metal:#7d8488')
  for (let i = 0; i < 15; i++)
    k.box(
      l + 0.22 + ((i * 0.47) % (r - l - 0.4)),
      y + 0.62 + ((i * 0.31) % 1),
      z - 0.03 - (i % 3) * 0.006,
      0.2 + (i % 3) * 0.05,
      0.3,
      0.006,
      ['#e9e7df', '#6f9fc0', '#d98a4a', '#e8d774', '#b9523f', '#dfe6e0'][i % 6]
    )
}

/** Tall column with a curved neck over the road, along local +Z. */
function swanLamp(k: Kit, x: number, z: number, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.65, 0, 0.085, 0.1, 1.5, black, 10)
      k.cyl(0, 4.7, 0, 0.055, 0.075, 6.8, black, 8)
      let [d, y] = [0, 7.6]
      for (const [e, v] of [
        [0.35, 7.85],
        [0.85, 7.98],
        [1.35, 7.98],
      ]) {
        k.rod(0, y, d, 0, v, e, 0.035, black, 6)
        ;[d, y] = [e, v]
      }
      k.box(0, 7.95, 1.62, 0.24, 0.1, 0.62, black)
      k.box(0, 7.89, 1.64, 0.17, 0.02, 0.44, '#e8e4d2')
    })
  )
}

/** Steel bench with its back to the south parapet. */
function bench(k: Kit) {
  const s = 7.2,
    steel = 'metal:#9ba1a2'
  k.at(s, deck(s), 4.35, Math.PI, () => {
    for (let i = 0; i < 6; i++) k.box(0, 0.44, 0.2 - i * 0.075, 1.8, 0.02, 0.05, steel)
    for (let i = 0; i < 5; i++) k.box(0, 0.54 + i * 0.075, -0.21 - i * 0.018, 1.8, 0.05, 0.02, steel)
    for (const x of [-0.7, 0.7]) {
      k.rod(x, 0, 0.12, x, 0.44, 0.02, 0.025, steel, 6)
      k.rod(x, 0, -0.2, x, 0.44, -0.12, 0.025, steel, 6)
      k.rod(x, 0.44, -0.18, x, 0.88, -0.28, 0.025, steel, 6)
    }
  })
}

/** Blue plate for buses and cycles on a post. */
function busPlate(k: Kit, x: number, z: number, yaw: number) {
  rigid(k, walkHeight(x, z), () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 1.35, 0, 0.035, 0.035, 2.7, 'metal:#8d9292', 7)
      k.cyl(0, 2.4, 0.05, 0.27, 0.27, 0.02, '#1f5fae', 18, Math.PI / 2)
      k.box(0, 2.48, 0.065, 0.26, 0.11, 0.008, cream)
      k.box(0, 2.5, 0.071, 0.2, 0.045, 0.006, '#1f5fae')
      for (const u of [-0.08, 0.08]) {
        k.cyl(u, 2.415, 0.066, 0.025, 0.025, 0.01, cream, 8, Math.PI / 2)
        k.cyl(u, 2.28, 0.066, 0.05, 0.05, 0.01, cream, 10, Math.PI / 2)
        k.cyl(u, 2.28, 0.069, 0.034, 0.034, 0.01, '#1f5fae', 10, Math.PI / 2)
      }
      k.box(0, 2.31, 0.068, 0.12, 0.014, 0.008, cream)
    })
  )
}

const place: Place = {
  homes: devonshireHomes,
  *paint(k) {
    // Forecourts between the public footway and the mapped fronts.
    pave(
      k,
      [
        [1495.75, 541.7],
        [1496.7, 538.4],
        [1500.45, 541.66],
        [1507.1, 545.33],
        [1511.6, 546.75],
        [1516.6, 549.6],
        [1524.8, 554.93],
        [1522.7, 554.6],
        [1518.2, 552.2],
        [1503.5, 544.5],
        [1499.03, 542.07],
        [1498.1, 542.65],
        [1495, 548.4],
        [1492.3, 556.1],
        [1491.3, 556],
      ],
      -0.014,
      flags
    )
    yield
    // Yard behind the shops, then the ground around the steps to the flats.
    pave(
      k,
      [
        [1496.4, 557.6],
        [1487.2, 568.9],
        [1486.4, 571.6],
        [1486, 573],
        [1494.8, 572.5],
        [1511.3, 580.5],
        [1514.9, 581.2],
        [1518.2, 579.6],
        [1514.6, 571.2],
        [1521, 560.2],
        [1514, 554],
        [1504, 551],
      ],
      -0.024,
      asphalt
    )
    yield
    pave(
      k,
      [flats(16.2, 0), flats(-0.3, 0), flats(-0.6, 3.7), [1533.13, 560.35], [1524.8, 554.93], [1523, 553.7]],
      -0.03,
      flags
    )
    // Two mapped paths with different paving meet here at one height and would flicker.
    pave(
      k,
      [
        [1532.46, 561.03],
        [1533.02, 560.18],
        [1533.88, 560.72],
        [1533.33, 561.57],
      ],
      -0.014,
      flags
    )
    yield
    for (const [l, r] of [
      [0.3, 3.7],
      [6.2, 10.3],
      [12.8, 15.6],
    ]) {
      pave(k, [flats(l, 0.25), flats(l, 3.2), flats(r, 3.2), flats(r, 0.25)], -0.018, 'grass:#6f7a4e')
      const n = Math.round((r - l) / 1.1)
      for (let i = 0; i < n; i++) {
        const [x, z] = flats(l + 0.6 + (i * (r - l - 1.2)) / Math.max(1, n - 1), 0.9 + (i % 2) * 1.3)
        shrub(k, x, z, 0.65 + ((i * 5) % 3) * 0.12, i % 2 ? '#5d7f45' : '#7a8a52')
      }
      yield
    }
    // Paved yards behind the cottages and bays for the flats.
    pave(
      k,
      [cottages(0, -8.2), cottages(48.8, -8), cottages(48.8, -11.4), cottages(0, -11.4)],
      -0.03,
      'flags:#cfc6b5'
    )
    pave(k, [yard(3.6, 1.7), yard(19.4, 1.7), yard(19.4, 6.7), yard(3.6, 6.7)], -0.02, asphalt)
    yield
    terrain(k, () => {
      for (let i = 0; i <= 6; i++) {
        const [a, b] = [yard(4 + i * 2.5, 1.9), yard(4 + i * 2.5, 6.6)]
        edge(k, [a[0], -a[1]], [b[0], -b[1]], (w) => k.box(w / 2, -0.012, 0, w, 0.004, 0.09, white))
      }
    })
    const nose = Math.atan2(-0.4627, 0.8866)
    for (const [i, centre] of cars.entries()) {
      parkedCar(k, {
        way: 'w135009392',
        segment: 7,
        centre,
        yaw: i ? nose + Math.PI : nose,
        paint: i ? 6 : 2,
        scale: 0.96,
        height: 1,
      })
      yield
    }
    for (const [[x, z], tint, size, wide] of bins) {
      rigid(k, k.ground(x, z), () => bin(k, x, z, tint, x < 1500 ? -0.3 : -2, size, wide))
    }
    yield

    // Walls, fences and hedges.
    for (const [i, line] of frontWalls.entries())
      gardenWall(
        k,
        line,
        i > 1 ? 0.42 : 0.66,
        i === 1 ? '#d3d0c6' : 'stock:#b9b2a0',
        i === 1 ? 'stone:#e6dfd0' : 'brick:#c39a86',
        0.18
      )
    gardenWall(k, signWall, 1.12, 'stock:#c9bfb0', 'brick:#c9a58f')
    const [p, q] = signWall
    terrain(k, () =>
      edge(k, [q[0], -q[1]], [p[0], -p[1]], (w) =>
        k.at(0, 0, 0, Math.PI, () =>
          k.sign(-w * 0.45, 0.88, 0.13, 1.3, 0.2, '124 A–H Mill Road', '#e9e7df', '#2b2b2b', 0, {
            font: 'Arial,sans-serif',
            weight: 600,
            height: 0.62,
            border: true,
          })
        )
      )
    )
    // Planter beside the glazed shop, with clipped evergreens.
    const [a, b] = [
      [1505.51, 544.71],
      [1503.57, 543.68],
    ] as [Vec2, Vec2]
    gardenWall(k, [a, b], 0.74, 'stock:#e9dfc4', 'stone:#cfc6b4', 0.38)
    for (let i = 0; i < 5; i++) {
      const t = 0.1 + i * 0.2
      k.at(0, 0.7, 0, 0, () => shrub(k, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.4, '#48683f'))
    }
    shrub(k, 1513.75, 548.6, 1.05, '#4c7040')
    yield
    hedge(k, rearHedge, 1.1, 0.5)
    yield
    for (const line of pickets) {
      along(k, line, 1.8, (size, _, last) => {
        for (const y of [0.28, 0.7]) k.box(0, y, 0, size, 0.07, 0.03, 'matte:#6b5441')
        const n = Math.round(size / 0.17)
        for (let i = 0; i < n; i++)
          k.box(((i + 0.5) / n - 0.5) * size, 0.47, 0.03, 0.075, 0.88, 0.018, 'matte:#79604a')
        for (const x of last ? [-size / 2, size / 2] : [-size / 2])
          k.box(x, 0.48, 0, 0.09, 1.04, 0.09, 'matte:#5e4937')
      })
      yield
    }
    along(k, palisade, 2.75, (size) => {
      for (const y of [0.35, 1.5]) k.box(0, y, 0, size, 0.05, 0.04, 'metal:#6f7a70')
      k.box(-size / 2, 0.85, -0.03, 0.08, 1.8, 0.06, 'metal:#5f6a61')
      const n = Math.round(size / 0.27)
      for (let i = 0; i < n; i++)
        k.box(((i + 0.5) / n - 0.5) * size, 0.94, 0.03, 0.065, 1.72, 0.012, 'metal:#6f7a70')
    })
    yield

    // Planted bank between the ramp and the path, kept low so that the
    // cottages show from the road.
    pave(k, [cottages(1, 1.9), cottages(46.6, 2), cottages(46, 5.6), cottages(1, 7.4)], -0.036, 'grass:#7c8a56')
    yield
    const greens = ['#56743f', '#6d8a4a', '#48683f', '#7f8a4c']
    for (let i = 0; i < 62; i++) {
      const u = 2 + i * 0.71,
        front = i % 2 === 0
      const [x, z] = cottages(u, front ? 2.6 : 4.4 + ((i * 7) % 5) * 0.28)
      shrub(k, x, z, front ? 0.7 + ((i * 3) % 4) * 0.08 : 0.95 + ((i * 5) % 4) * 0.12, greens[(i * 3) % 4])
      if (i % 5 === 4) yield
    }
    for (const [x, z, size] of [
      [1565.6, 565.1, 1.3],
      [1564, 563.7, 1.2],
      [1573.4, 561.9, 1.1],
      [1571.6, 552.8, 1.3],
      [1559, 561.6, 0.9],
      [1555, 559.7, 1],
    ])
      shrub(k, x, z, size, '#3f5f38')
    yield

    redPatch(k)
    yield
    yield* lines(k)
    const paintings: ((k: Kit) => void)[] = [southMural, northMural, noticeGate, bench]
    for (const draw of paintings) {
      absolute(k, () => k.at(west[0], 0, west[1], yawOf(west, eastEnd), () => draw(k)))
      yield
    }
    // Black lamps at street level and grey columns behind the raised footways.
    const across = Math.atan2(0.48, -0.88)
    swanLamp(k, ...lamps[0], across)
    swanLamp(k, ...lamps[1], across + Math.PI)
    for (const [i, s, side] of [
      [1, 12.6, -1],
      [2, 12.4, 1],
      [3, 3, 1],
      [3, 17, -1],
    ]) {
      const { point, d } = roadSection(ramp, i),
        [x, , z] = point(s / d, side * 4.68, 0),
        yaw = yawOf(ramp.points[i], ramp.points[i + 1]) + (side > 0 ? Math.PI : 0)
      const lift = walkHeight(x, z) - k.ground(x, z)
      k.at(0, lift, 0, 0, () => lampColumn(k, x, z, yaw, 7.5))
    }
    yield
    busPlate(k, 1536.2, 562, yawOf([1552.6, 566.5], [1535.7, 556.3]) + Math.PI / 2)
    busPlate(k, 1540.3, 553.8, yawOf([1552.6, 566.5], [1535.7, 556.3]) + Math.PI / 2)
  },
}
export default place
