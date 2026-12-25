import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import {
  axis,
  blocks,
  clearOf,
  concrete,
  edging,
  face,
  estateRail,
  grassVerge,
  lanes as outlines,
  markLevel,
  meadow,
  on,
  overFootway,
  paint,
  pale,
  roadLevel,
  span,
  spot,
  streetLamp,
  tar,
  track,
  trimmedEdging,
  yellow,
  youngHedge,
  type Course,
  type Section,
} from '../eddingtonGround'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { strip, tuft } from '../ruralParts'
import plan, { hedges, rails } from './plans/eddingtonAvenue'

// Eddington Avenue from Huntingdon Road to Turing Way.
// Junction, lanes, island, railings and lamps: 28 January to 20 December 2016,
// https://www.geograph.org.uk/photo/4807656 https://www.geograph.org.uk/photo/5151263
// https://www.geograph.org.uk/photo/5230722
// Road, red tracks, block footways, kerbs and trees: 9 and 15 September 2017,
// https://www.geograph.org.uk/photo/5533644 https://www.geograph.org.uk/photo/5537885
// Direction sign: https://www.geograph.org.uk/photo/5533633, 9 September 2017.
// Railing beside the playing field: 2 March 2026, https://www.geograph.org.uk/photo/8268530
// Layout of crossings and plot fence: Architects' Journal site plan, July 2019.
// Trees are in eddingtonTrees. Widths, lamp spacing, lane markings since 2017
// and the hedges in 2026 are estimated.
const west = 'w449125068',
  east = 'w1002088703',
  huntingdon: [Vec2, Vec2] = [
    [-1792, -2193.7],
    [-1691.4, -2112.2],
  ]
const lead = 'metal:#6f7678'

/** Clear distance between the axes of the two junction arms, s metres along the west one. */
const gap = (s: number) => (s < 30 ? s * 0.2215 : s < 65 ? 6.65 + (s - 30) * 0.1465 : 11.78 + (s - 65) * 0.006)
/** Inner side of the lanes to the signals. A second lane opens before the island. */
const lanes = (s: number) => (s < 24 ? s * 0.06 : s < 37 ? 1.44 + (s - 24) * 0.235 : 4.5)
const inner = (s: number) => gap(s) - Math.min(2.6, 0.5 + s * 0.035)

/** Red cycle tracks with a block footway on their left. */
const pairs = [
  'w448966838',
  'w920892977',
  'w1388501060',
  'w1002078860',
  'w1002078859',
  'w1388500401',
  'w430429945',
]
/** Single tracks and footways, with half their width. */
const single: Record<string, [half: number, finish: string]> = {
  w501347250: [1.1, track],
  w430429947: [1.1, track],
  w430429949: [1.95, blocks],
  w501347257: [1.75, blocks],
  w448966837: [1.6, blocks],
  w1388500399: [1.6, blocks],
  w1388500400: [1.6, blocks],
  // Two crossings of the avenue, by Milne Avenue and by Turing Way.
  w1127507076: [1.6, blocks],
  w501347232: [1.6, blocks],
}
const others = (id: string): [string, number][] => [
  ...pairs.map((other): [string, number] => [other, 2.16]),
  ...Object.entries(single).flatMap(([other, [half]]): [string, number][] =>
    other === id ? [] : [[other, half - 0.05]]
  ),
]
/** The shared paths lie above the standard paths that end on their axis. */
const sharedLevel = -0.0155
function shared(k: Kit, s: Section) {
  strip(k, s, 0.03, 2.02, track, sharedLevel)
  strip(k, s, -2.02, -0.03, blocks, sharedLevel)
  for (const r of [-2.06, 0, 2.06]) edging(k, s, r)
}
/** Two mapped ways meet at an angle. Fill the gap on the outside of the bend. */
function elbow(k: Kit, from: string, to: string) {
  const a = axis(from),
    b = axis(to),
    [x, z] = b[0]
  const across = ([p, q]: Vec2[], r: number): Vec2 => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    return [x - ((q[1] - p[1]) / d) * r, z + ((q[0] - p[0]) / d) * r]
  }
  for (const [r, finish] of [
    [2.02, track],
    [-2.02, blocks],
  ] as const) {
    const [p, q] = [across(a.slice(-2), r), across(b, r)],
      y = sharedLevel
    terrain(k, () => face(k, [x, y, z], [p[0], y, p[1]], [q[0], y, q[1]], finish))
  }
}

type Verge = [left: boolean, right: boolean]
const verges: Record<string, Verge> = {
  w370695825: [true, true],
  w449125066: [true, true],
  w449125067: [true, true],
  w1002088704: [true, true],
  [west]: [true, false],
  [east]: [true, false],
}
const half = 2.95,
  crossings = outlines([
    ...pairs.flatMap((id): Course[] => [
      [id, 0, 2.06, track],
      [id, -2.06, 0, blocks],
    ]),
    ...Object.entries(single).map(([id, [w, finish]]): Course => [id, -w, w, finish]),
    // The path from the pavilion. fiveAcres paints the rest of it.
    ['w1388501061', -1.5, 1.5, blocks],
  ]),
  // Each lane beside the central island stays clear of the other lane's verge.
  opposite: Record<string, Course> = {
    w449125066: ['w449125067', -half, half + 0.17, ''],
    w449125067: ['w449125066', -half, half + 0.17, ''],
  }
const cuts = new Map(
  Object.keys(verges).map((id) => [id, [...(opposite[id] ? outlines([opposite[id]]) : []), ...crossings]])
)
function carriageway(k: Kit, f: Feature, i: number, s: Section) {
  // Both arms end at the kerb line of Huntingdon Road.
  const from = f.id === east && !i ? 3.8 / s.d : 0,
    to = f.id === west && i === f.points.length - 2 ? 1 - 3.8 / s.d : 1
  strip(k, s, -s.half, s.half, tar, roadLevel, from, to)
  verges[f.id].forEach((grass, n) => {
    if (!grass) return
    const side = n ? 1 : -1
    strip(k, s, side * s.half, side * (s.half + 0.17), concrete, -0.012, from, to)
    grassVerge(k, f, i, side, s, cuts.get(f.id), huntingdon)
  })
  const line = (range: Vec2, r: number, width = 0.1, finish = paint) =>
    span(k, f, i, s, range, [r - width / 2, r + width / 2], finish, markLevel)
  const pair = (range: Vec2, side: number) => {
    for (const inset of [0.32, 0.5]) line(range, side * (s.half - inset), 0.06, yellow)
  }
  if (f.id === 'w370695825') {
    for (const range of [
      [8, 58],
      [77, 170],
      [187, 262],
    ] as Vec2[]) {
      for (const side of [-1, 1]) pair(range, side)
      for (let n = range[0]; n < range[1] - 2; n += 6) line([n, n + 2], 0)
    }
  } else if (f.id === 'w449125066' || f.id === 'w449125067') pair([6, 88], -1)
  else if (f.id === 'w1002088704') {
    pair([2, 18], 1)
    for (let n = 1; n < 18; n += 3) line([n, n + 1.8], 0)
  } else if (f.id === east) pair([26, 78], -1)
}

const ribbon: NonNullable<Place['ribbon']> = (k, f, i, s) => {
  if (f.id === 'w430429945' && i > 3)
    // Beyond Turing Way the path keeps its standard surface.
    return strip(k, s, -s.half, s.half, 'asphalt:#c6c1b7', -0.017)
  if (pairs.includes(f.id)) return shared(k, s)
  // The refuge covers most of this staggered crossing.
  if (f.id === 'w1002088705') return strip(k, s, -1.5, 1.5, blocks, -0.022)
  const path = single[f.id]
  if (!path) return carriageway(k, f, i, s)
  const [w, finish] = path
  if (f.id === 'w501347250' && !i) {
    // The track leaves the right-hand half of the shared path here.
    strip(k, s, [0.03, -w], [2.02, w], track, -0.017)
    for (const [a, b] of [
      [0, -w],
      [2.06, w],
    ])
      strip(k, s, [a - 0.05, b - 0.05], [a + 0.05, b + 0.05], pale, -0.013)
    return
  }
  strip(k, s, -w, w, finish, finish === track ? -0.017 : -0.02)
  trimmedEdging(k, s, w, others(f.id))
}

/** Flat paint in a frame with +X forwards and +Z to the right. */
function mark(k: Kit, { x, z, yaw }: ReturnType<typeof on>, draw: () => void) {
  terrain(k, () => k.at(x, 0, z, yaw, draw))
}
const quad = (k: Kit, x: number, z: number, w: number, d: number, finish = paint) => {
  k.tri([x, markLevel, z], [x, markLevel, z + d], [x + w, markLevel, z + d], finish)
  k.tri([x, markLevel, z], [x + w, markLevel, z + d], [x + w, markLevel, z], finish)
}
/** Lane arrow, 4 m long, turning left (-1) or right (1). */
function turnArrow(k: Kit, s: number, r: number, side: number) {
  mark(k, on(west, s, r), () => {
    quad(k, -2, -0.08, 2.9, 0.16)
    quad(k, 0.72, side < 0 ? -0.55 : 0, 0.18, 0.55)
    const tip: [number, number, number] = [0.81, markLevel, side * 1.15],
      a: [number, number, number] = [0.36, markLevel, side * 0.5],
      b: [number, number, number] = [1.26, markLevel, side * 0.5]
    if (side > 0) k.tri(a, tip, b, paint)
    else k.tri(a, b, tip, paint)
  })
}
/** Painted bicycle, 1.7 m long, upright for a rider heading along +X. */
function cycleSymbol(k: Kit, at: ReturnType<typeof on>, size = 1) {
  mark(k, at, () => {
    // U runs across the lane and V along it.
    const stroke = ([a, b]: Vec2, [c, d]: Vec2, w = 0.07) =>
      k.box(
        ((b + d) / 2) * size,
        markLevel,
        ((a + c) / 2) * size,
        (Math.hypot(c - a, d - b) + w * 0.5) * size,
        0.006,
        w * size,
        paint,
        0,
        Math.atan2(-(c - a), d - b)
      )
    for (const u of [-0.42, 0.42])
      for (let n = 0; n < 8; n++) {
        const p = (m: number): Vec2 => [
          u + 0.27 * Math.cos((m * Math.PI) / 4),
          0.42 * Math.sin((m * Math.PI) / 4) - 0.3,
        ]
        stroke(p(n), p(n + 1))
      }
    const crank: Vec2 = [-0.05, -0.36],
      seat: Vec2 = [-0.17, 0.42],
      head: Vec2 = [0.28, 0.4]
    for (const [a, b] of [
      [[-0.42, -0.3], crank],
      [crank, seat],
      [seat, [-0.42, -0.3]],
      [crank, head],
      [seat, head],
      [head, [0.42, -0.3]],
      [head, [0.24, 0.66]],
      [
        [-0.28, 0.5],
        [-0.06, 0.5],
      ],
    ] as [Vec2, Vec2][])
      stroke(a, b, 0.06)
  })
}

function* junction(k: Kit) {
  for (const [from, to] of [
    ['w1388500401', 'w448966838'],
    ['w448966838', 'w920892977'],
    ['w1002078859', 'w1002078860'],
    ['w1002078860', 'w1388501060'],
    ['w1388501060', 'w430429945'],
  ] as const)
    elbow(k, from, to)
  // The space between the arms is all carriageway.
  const s0 = 0.5,
    ring = [
      ...[s0, 28.6, 64.6, 77.2].map((s) => spot(west, s, 0)),
      ...[3.8, 19.2, 37.7, 80.5].map((s) => spot(east, s, 0)),
    ]
  pave(k, ring, roadLevel, tar)
  // The ribbons of Huntingdon Road leave a crack at each of these two nodes.
  for (const [x, z] of [
    [-1734.1, -2146.7],
    [-1724.7, -2139.4],
  ])
    pave(
      k,
      [
        [x - 3.1, z + 2.1],
        [x - 1.9, z + 3.1],
        [x + 3.1, z - 2.1],
        [x + 1.9, z - 3.1],
      ],
      -0.014,
      'asphalt:#c6c1b7'
    )
  yield
  terrain(k, () => {
    const at = (s: number, r: number) => {
      const [x, z] = spot(west, s, r)
      return [x, markLevel, z] as [number, number, number]
    }
    const band = (a: Vec2, b: Vec2, w: number) => {
      // A stroke between two stations, w metres wide along the road.
      const [p, q, r, s] = [at(a[0], a[1]), at(b[0], b[1]), at(b[0] + w, b[1]), at(a[0] + w, a[1])]
      face(k, p, q, r, paint)
      face(k, p, r, s, paint)
    }
    const edge = (side: (s: number) => number, from: number, to: number) => {
      for (let s = from; s < to; s += 3) {
        const e = Math.min(to, s + 3),
          a = side(s),
          b = side(e)
        face(k, at(s, a - 0.06), at(s, a + 0.06), at(e, b + 0.06), paint)
        face(k, at(s, a - 0.06), at(e, b + 0.06), at(e, b - 0.06), paint)
      }
    }
    edge(lanes, 6, 57)
    edge(inner, 6, 57)
    for (let s = 9; s < 55; s += 2.6) {
      const end = s + (inner(s) - lanes(s)) * 0.55
      if (inner(s) - lanes(s) > 0.5) band([s, lanes(s)], [end, inner(end)], 0.22)
    }
    // Two stop lines with room for cycles between them.
    band([66.2, -2.95], [66.2, 4.6], 0.3)
    band([61.4, -1.5], [61.4, 4.6], 0.2)
    for (let s = 37; s < 60; s += 6) band([s, 1.5], [s, 1.62], 3.4)
    for (const s of [67.7, 70.5]) for (let r = -2.7; r < 4.7; r += 0.55) band([s, r], [s, r + 0.12], 0.12)
    const cross = (s: number, r: number) => {
      const [x, z] = spot(east, s, r)
      return [x, markLevel, z] as [number, number, number]
    }
    for (const s of [17.8, 20.6])
      for (let r = -2.7; r < 2.6; r += 0.55) {
        face(k, cross(s, r), cross(s, r + 0.12), cross(s + 0.12, r + 0.12), paint)
        face(k, cross(s, r), cross(s + 0.12, r + 0.12), cross(s + 0.12, r), paint)
      }
    // Cycle lane on the left of the road, from the end of the track.
    for (let s = 14; s < 61.4; s += 6) {
      const e = Math.min(61.4, s + 6),
        lift = roadLevel + 0.005
      const [p, q, r, t] = [at(s, -2.93), at(s, -1.5), at(e, -1.5), at(e, -2.93)].map(
        ([x, , z]): [number, number, number] => [x, lift, z]
      )
      face(k, p, q, r, track)
      face(k, p, r, t, track)
    }
    for (let s = 16; s < 60; s += 3) face(k, at(s, -1.5), at(s, -1.4), at(s + 1.6, -1.4), paint)
    for (let s = 16; s < 60; s += 3) face(k, at(s, -1.5), at(s + 1.6, -1.4), at(s + 1.6, -1.5), paint)
  })
  for (const [s, r, side] of [
    [55, 0.05, -1],
    [55, 3.05, 1],
    [41, 0.05, -1],
    [44, 3.05, 1],
  ])
    turnArrow(k, s, r, side)
  cycleSymbol(k, on(west, 64, 1.5), 1.25)
  yield
  // Block refuge with a pale kerb, and red tactile slabs at each crossing.
  const island = (
    [
      [57.6, 5.7],
      [59.2, 4.95],
      [75, 4.95],
      [76.2, 5.6],
      [76.2, 7.7],
      [75, 8.4],
      [59.2, 8.2],
      [57.6, 7.5],
    ] as Vec2[]
  ).map(([s, r]) => spot(west, s, r))
  pave(k, island, 0.002, blocks)
  terrain(k, () =>
    island.forEach((a, i) => {
      const b = island[(i + 1) % island.length],
        d = Math.hypot(b[0] - a[0], b[1] - a[1])
      k.box(
        (a[0] + b[0]) / 2,
        0,
        (a[1] + b[1]) / 2,
        d + 0.1,
        0.1,
        0.16,
        concrete,
        0,
        Math.atan2(a[1] - b[1], b[0] - a[0])
      )
    })
  )
  const slab = 'tactile:#a8675d'
  const pad = (id: string, s: number, r: number, R: number) =>
    pave(
      k,
      [spot(id, s - 1.3, r), spot(id, s + 1.3, r), spot(id, s + 1.3, R), spot(id, s - 1.3, R)],
      0.008,
      slab
    )
  pad(west, 69.1, 5.1, 6)
  pad(east, 17.2, 3.4, 4.3)
  yield
  // Paths pass over the raised verge, with slabs at the kerb and a ramp behind.
  terrain(k, () => {
    for (const [id, s, side] of [
      [west, 69.1, -1],
      [east, 19.2, -1],
      ['w449125066', 25.3, -1],
      ['w449125066', 24.5, 1],
      ['w449125067', 68.6, -1],
      ['w449125067', 69, 1],
      ['w370695825', 57.7, -1],
      ['w370695825', 166.5, -1],
      ['w370695825', 166.5, 1],
      ['w370695825', 253.7, -1],
      ['w370695825', 253.7, 1],
    ] as const) {
      const at = (along: number, r: number, y: number): [number, number, number] => {
        const [x, z] = spot(id, along, side * r)
        return [x, y, z]
      }
      const rise = (r: number) => 0.034 + ((r - 2.95) / 1.48) * 0.036
      const bands: [from: number, to: number, finish: string][] = [
        [2.95, 3.12, concrete],
        [3.12, 3.9, slab],
      ]
      // The verge drops near Huntingdon Road, so these paths need their own ramp.
      if (id === west || id === east) bands.push([3.9, 4.43, blocks], [4.43, 5.1, blocks])
      for (const [a, b, finish] of bands) {
        const [y, h] = [rise(a), b > 5 ? -0.018 : rise(b)]
        face(k, at(s - 1.6, a, y), at(s - 1.6, b, h), at(s + 1.6, b, h), finish)
        face(k, at(s - 1.6, a, y), at(s + 1.6, b, h), at(s + 1.6, a, y), finish)
      }
    }
  })
  yield
  // Milne Avenue keeps its raised footways where the shared path crosses it.
  for (const side of [-1, 1])
    overFootway(k, 'w1388501062', side, [
      ['w1388500401', 0, 2.06, track],
      ['w1388500401', -2.06, 0, blocks],
    ])
  // These paths only join the footway of Huntingdon Road.
  overFootway(k, 'w1032682140', 1, [['w430429949', -1.95, 1.95, blocks]], true)
  overFootway(k, 'w1032682144', 1, [['w747028910', -1.45, 1.45, 'asphalt:#aaa197']], true)
}

/** Signals for the two lanes, facing drivers who leave the avenue. */
function signal(k: Kit, s: number, r: number) {
  const { x, z, yaw } = on(west, s, r)
  terrain(k, () =>
    k.at(x, 0, z, yaw - Math.PI / 2, () => {
      k.cyl(0, 1.75, 0, 0.055, 0.055, 3.7, lead, 10)
      k.box(0, 2.98, 0.07, 0.46, 1.14, 0.03, '#e6e4da')
      k.box(0, 2.98, 0.13, 0.34, 1.02, 0.14, '#1d2021')
      for (const [i, tint] of ['#e5483c', '#54422a', '#213f37'].entries()) {
        k.cyl(0, 3.3 - i * 0.32, 0.205, 0.105, 0.105, 0.02, tint, 12, Math.PI / 2)
        k.box(0, 3.42 - i * 0.32, 0.26, 0.24, 0.02, 0.13, '#1d2021')
      }
    })
  )
}
/** Lower post with the push button for people on foot. */
function crossingPost(k: Kit, id: string, s: number, r: number, turn: number) {
  const { x, z, yaw } = on(id, s, r)
  terrain(k, () =>
    k.at(x, 0, z, yaw + turn, () => {
      k.cyl(0, 1.35, 0, 0.055, 0.055, 2.9, lead, 10)
      k.box(0, 1.12, 0.09, 0.17, 0.34, 0.1, '#e0b43a')
      k.box(0, 1.2, 0.145, 0.12, 0.12, 0.01, '#23282a')
    })
  )
}

const plate = { font: 'Arial,sans-serif', weight: 700, border: true, pixelsPerMetre: 170 }
const words = { font: 'Arial,sans-serif', weight: 600, border: false, pixelsPerMetre: 110 }
function signs(k: Kit) {
  const { x, z, yaw } = on(east, 11.4, -5.6)
  // Low street name on dark posts, towards Huntingdon Road.
  terrain(k, () =>
    k.at(x, 0, z, yaw - Math.PI / 2 + 0.3, () => {
      for (const s of [-1, 1]) k.box(s * 0.72, 0.42, 0, 0.09, 1, 0.09, '#24282a')
      k.box(0, 0.68, 0.05, 1.5, 0.26, 0.03, '#24282a')
      k.sign(0, 0.68, 0.068, 1.46, 0.22, 'EDDINGTON AVENUE', '#f2f1ea', '#1b1d1e', 0, plate)
    })
  )
  // White sign before the junction. It faces drivers from Cambridge.
  terrain(k, () =>
    k.at(-1702.4, 0, -2108.1, 0.886, () => {
      for (const s of [-0.72, 0.72]) k.cyl(s, 2.1, -0.05, 0.045, 0.045, 4.3, 'metal:#a4a9aa', 8)
      k.box(0, 3.05, -0.012, 2.1, 2.3, 0.02, 'metal:#a4a9aa')
      k.box(0, 3.05, 0.004, 2.04, 2.24, 0.012, '#1c1f20')
      k.box(0, 3.05, 0.012, 1.98, 2.18, 0.012, '#f1f1ec')
      const text = (u: number, v: number, w: number, line: string, back = '#f1f1ec', ink = '#17191a') =>
        k.sign(u, v, 0.022, w, 0.2, line, back, ink, 0, words)
      text(-0.12, 3.92, 0.62, 'Girton')
      text(-0.12, 3.68, 1.12, 'Huntingdon')
      text(-0.12, 3.43, 0.56, '(A14)', '#23734a', '#f3d86b')
      text(-0.42, 2.94, 0.98, 'Eddington')
      text(-0.12, 2.5, 1.18, 'Local centre &')
      text(-0.12, 2.28, 0.98, 'superstore')
      text(-0.84, 2.4, 0.2, 'P', '#2b66b1', '#ffffff')
      for (const [u, v, w, h] of [
        [0.76, 3.05, 0.08, 1.7],
        [0.1, 2.74, 1.3, 0.07],
      ])
        k.box(u, v, 0.021, w, h, 0.004, '#17191a')
    })
  )
  // Blue discs mark the shared paths at both ends of the crossing.
  for (const [id, s, r] of [
    ['w430429949', 62, 2.5],
    ['w501347257', 116, 2.3],
    ['w448966838', 98, 2.5],
  ] as const) {
    const { x, z, yaw } = on(id, s, r)
    terrain(k, () =>
      k.at(x, 0, z, yaw + (id === 'w430429949' ? -1 : 1) * (Math.PI / 2), () => {
        k.cyl(0, 1.15, 0, 0.038, 0.038, 2.5, lead, 8)
        k.cyl(0, 2.2, 0.045, 0.15, 0.15, 0.012, '#eef1f2', 16, Math.PI / 2)
        k.cyl(0, 2.2, 0.053, 0.137, 0.137, 0.01, '#2264ae', 16, Math.PI / 2)
        for (const u of [-0.045, 0.045]) k.box(u, 2.15, 0.06, 0.05, 0.05, 0.004, '#eef1f2')
        k.box(0, 2.25, 0.06, 0.03, 0.09, 0.004, '#eef1f2')
      })
    )
  }
}

const paved = plan.ways.map((id): [string, number] => [id, id in verges ? 3.4 : 2.3])
/** Long grass in loose clumps along a strip beside a way. */
function* verge(k: Kit, id: string, [from, to]: Vec2, [left, right]: Vec2, every: number) {
  const rand = rng(Math.round(Number(id.slice(1)) % 9973) + from)
  const tints = ['#8c9850', '#a4985c', '#7f8f49', '#b3a566']
  for (let s = from, n = 0; s < to; s += every * (0.5 + rand()), n++) {
    const [u, v] = spot(id, s, left + rand(right - left))
    for (let i = 0; i < 4; i++) {
      const x = u + (rand() - 0.5) * 1.1,
        z = v + (rand() - 0.5) * 1.1
      // The two arms and the lanes between them are less than 13 m wide together.
      if (!clearOf(paved, x, z) || (!clearOf([[west, 9]], x, z) && !clearOf([[east, 9]], x, z))) continue
      tuft(k, x, z, 0.2 + rand(i ? 0.16 : 0.3), 'matte:' + tints[(n + i) % 4])
    }
    if (n % 20 === 19) yield
  }
}

const lamps: [id: string, stations: number[], r: number][] = [
  ['w448966838', [13.6, 41, 72], 2.75],
  ['w501347250', [12, 39], -1.8],
  [west, [18, 47, 73], -5.1],
  ['w1388501060', [104, 78.4, 47, 16], 2.75],
  ['w1002078860', [22], 2.7],
  ['w1002078859', [27, 2], 2.7],
  [east, [40], -6.5],
  [east, [14], -5.2],
  ['w1388500401', [20, 52, 108, 140, 168.2, 198.2], 2.75],
  ['w430429945', [32.2, 68, 100, 132], 2.75],
]

const place: Place = {
  at: [-1822, -2050],
  reach: 190,
  *paint(k) {
    yield* junction(k)
    yield
    signal(k, 66.7, -3.5)
    signal(k, 66.7, 5.35)
    crossingPost(k, west, 70.9, -3.5, 0)
    crossingPost(k, east, 17.2, 3.2, 0)
    crossingPost(k, east, 20.9, -3.5, Math.PI)
    signs(k)
    yield
    for (const [id, stations, r] of lamps)
      for (const s of stations) {
        const { x, z, yaw } = on(id, s, r)
        streetLamp(k, x, z, yaw, 9.5)
      }
    for (const [id, s] of [
      ['w448966838', 60],
      ['w1388501060', 58],
      ['w1002078859', 12],
      ['w501347250', 20],
    ] as const)
      cycleSymbol(k, on(id, s, id === 'w501347250' ? 0 : 1.02), 0.8)
    yield
    for (const [i, line] of rails.entries()) {
      estateRail(k, line)
      youngHedge(k, hedges[i])
      yield
    }
    // A row of short timber posts keeps the field open beside the track.
    for (let s = 3; s < 34; s += 2) {
      const [x, z] = spot('w1002078860', s, -3)
      terrain(k, () => k.box(x, 0.2, z, 0.13, 0.7, 0.13, 'matte:#b3a486', 0, 0.8))
    }
    yield
    yield* verge(k, 'w448966838', [4, 100], [2.6, 5.2], 1.1)
    yield* verge(k, 'w501347257', [6, 84], [3.2, 9], 0.8)
    yield* verge(k, 'w1388501060', [2, 60], [2.6, 5], 1.1)
    yield* verge(k, 'w1002078860', [1, 36], [2.6, 6], 0.9)
    yield* verge(k, 'w1002078859', [2, 38], [2.6, 5.4], 0.9)
    // The dip between the separate lanes holds the longest grass.
    yield* verge(k, 'w449125066', [18, 76], [4.6, 7], 0.6)
  },
  ribbon,
}
export default place
