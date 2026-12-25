import type { Feature, Vec2 } from '../../geo'
import { rng } from '../../art/pixel'
import { region } from '../../geo/region'
import { elevation, masonry, opening, type Point } from '../blocks/botolphMasonry'
import { terrain, type Kit } from '../kit'
import { spray } from '../XuGarden'
import { leaf } from './mawsonJoinery'
import { roadSection } from './roadSection'

// The mapped fronts stand only four to five metres apart at the north end
// of Mawson Road and about six in Felton Street, so the usual 5.9 m road
// covers both pavements. Lay the narrow ones back over it, level with the
// lip of the ordinary kerb. The widths are fitted to the map, not measured.
// Views of 11 May 2020 and 25 December 2020:
// https://capturingcambridge.org/petersfield/mawson-road/2-mawson-road/
// https://capturingcambridge.org/petersfield/felton-street/
// https://www.geograph.org.uk/photo/6713703
const flags = 'pavement:#cbc5b9',
  kerbstone = 'stone:#b2ada3',
  riser = 'stone:#807a6f',
  yellow = 'marking:#b89f5c',
  white = 'marking:#d9d7c7'
const lip = 0.03,
  course = 0.15

type Sample = { point: (t: number, r: number, h: number) => Point; d: number }
/** Metres along the way, then the kerb and the back of the paving from its axis. */
export type Row = [along: number, kerb: number, back: number, height?: number]

const way = (id: string, index = 0): Sample => {
  const { point, d } = roadSection(region.roads.find((f) => f.id === id)!, index)
  return { point, d }
}

// Mawson Road, looking north to Mill Road. Beside Nos. 9 and 11 the kerb
// stays in line with Nos. 1 to 7, which leaves room for the gardens seen on
// 9 April 2026 in https://www.geograph.org.uk/photo/8292934. No. 70 oversails the mapped
// street, which leaves less than half a metre of paving below its flank.
export const mawsonEast: Row[] = [
  [0.6, 2.95, 3.4],
  [4.6, 2.12, 3.2],
  [10.4, 1.92, 2.76],
  [28.6, 1.42, 2.2],
  [30.4, 1.46, 2.45],
  [33.2, 1.42, 2.74],
  [36.7, 1.18, 3.06],
  [37.7, 1.1, 1.56],
  [48.93, 1.05, 1.54],
]
export const mawsonWest: Row[] = [
  [4.2, 1.95, 2.3, -0.02],
  [5.4, 1.5, 2.2],
  [37.1, 1.66, 2.4],
  [39.1, 1.68, 2.4],
  [45.1, 1.76, 2.56],
  [48.93, 2.95, 3.14],
]
// The last few metres beside No. 70, up to the turn into Mill Road.
export const cornerEast: Row[] = [
  [0, 1.05, 1.54],
  [7.6, 1, 1.5],
  [8.4, 0.98, 1.48],
]
// Felton Street, looking from Mawson Road towards Tenison Road.
export const feltonNorth: Row[] = [
  [4.4, 2.5, 2.95, -0.02],
  [5.8, 1.95, 2.95],
  [21.6, 1.72, 2.64],
  [24.2, 1.75, 3.14],
  [30.4, 1.75, 3.06],
  [31.6, 1.5, 2.42],
  [38, 1.75, 2.8],
  [49.7, 1.12, 1.85],
  [57.6, 2.1, 3.06],
  [59.6, 2.6, 3.1],
  [61, 2.95, 3.12, -0.02],
]
export const feltonSouth: Row[] = [
  [4.4, 2.75, 3.12, -0.02],
  [5.8, 2.35, 3.14],
  [32, 2.3, 3.14],
  [38.8, 1.74, 2.56],
  [44, 2.05, 2.98],
  [52, 2.5, 3.14],
  [60.1, 1.6, 2.38],
  [61.6, 1.9, 2.4, -0.02],
]

// Three or four rows can share one long course of paving.
function split(rows: Row[], pitch = 2.4) {
  return rows.slice(1).flatMap((b, i) => {
    const a = rows[i],
      n = Math.max(1, Math.round((b[0] - a[0]) / pitch))
    const at = (t: number): Row => [
      a[0] + t * (b[0] - a[0]),
      a[1] + t * (b[1] - a[1]),
      a[2] + t * (b[2] - a[2]),
      (a[3] ?? lip) + t * ((b[3] ?? lip) - (a[3] ?? lip)),
    ]
    return Array.from({ length: n }, (_, j) => [at(j / n), at((j + 1) / n)] as const)
  })
}

function strip(
  k: Kit,
  { point, d }: Sample,
  side: number,
  finish: string,
  rows: [number, number, number][],
  y: number
) {
  for (let i = 1; i < rows.length; i++) {
    const [s, a, b] = rows[i - 1],
      [t, e, f] = rows[i]
    const ring = [
      point(s / d, side * a, y),
      point(s / d, side * b, y),
      point(t / d, side * f, y),
      point(t / d, side * e, y),
    ]
    if (side < 0) ring.reverse()
    k.tri(ring[0], ring[1], ring[2], finish)
    k.tri(ring[0], ring[2], ring[3], finish)
  }
}

function footway(k: Kit, road: Sample, side: number, rows: Row[]) {
  const { point, d } = road
  for (const [a, b] of split(rows)) {
    const at = ([s, , b, h]: Row, r: number, y = h! + (r === b ? 0.012 : 0)) => point(s / d, side * r, y)
    const quad = (r: [number, number], q: [number, number], finish: string, uv?: [number, number][]) => {
      const ring = [at(a, r[0]), at(a, q[0]), at(b, q[1]), at(b, r[1])]
      const order = side < 0 ? [3, 2, 1, 0] : [0, 1, 2, 3]
      for (const [i, j, l] of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const set = [order[i], order[j], order[l]]
        k.tri(ring[set[0]], ring[set[1]], ring[set[2]], finish, uv && set.map((n) => uv[n]))
      }
    }
    const cap = (r: Row) => Math.min(r[2], r[1] + course)
    quad([a[1], b[1]], [cap(a), cap(b)], kerbstone)
    // Courses of slabs follow the street at the pitch of the wider flags.
    const v = (r: Row) => r[2] - cap(r) - 0.021
    quad([cap(a), cap(b)], [a[2], b[2]], flags, [
      [a[0], -0.021],
      [a[0], v(a)],
      [b[0], v(b)],
      [b[0], -0.021],
    ])
    const front = [at(a, a[1], -0.037), at(a, a[1]), at(b, b[1]), at(b, b[1], -0.037)] as const
    if (side < 0) k.groundWall(front[3], front[2], front[1], front[0], riser)
    else k.groundWall(...front, riser)
  }
}

// The carriageway of Mawson Road is mapped right up to the axis of Mill Road
// and covers the pavement in front of No. 70. Turn the kerb through the
// corner, as in the view of 6 August 2021, and lay the flags behind it.
// The radius is an estimate. https://www.geograph.org.uk/photo/6924227
const mill = way('w1530338643', 10)
function cornerKerb(corner: Sample) {
  const at = (s: number, r: number, h: number) => corner.point(s / corner.d, r, h)
  // The two kerb lines would meet here if the corner were square.
  const front = (a: number, r: number, h: number) => mill.point(a / mill.d, r, h)
  const [A, I, E] = [at(9.3, 0.96, 0.03), front(1.26, 2.95, 0.015), front(3.25, 2.95, 0.002)]
  const turn = Array.from({ length: 9 }, (_, i): Point => {
    const t = i / 8
    return [0, 1, 2].map((j) => (1 - t) ** 2 * A[j] + 2 * t * (1 - t) * I[j] + t * t * E[j]) as Point
  })
  return { kerb: [at(8.4, 0.98, lip), ...turn, front(3.7, 2.95, -0.033)], at, front }
}

/** Distances along and across the way of a point on the map. */
function stationOf({ point, d }: Sample, [x, , z]: Point): Vec2 {
  const a = point(0, 0, 0),
    b = point(1, 0, 0)
  const u = (b[0] - a[0]) / d,
    v = (b[2] - a[2]) / d
  return [(x - a[0]) * u + (z - a[2]) * v, (z - a[2]) * u - (x - a[0]) * v]
}

function cornerPaving(k: Kit, corner: Sample) {
  const { kerb, at, front } = cornerKerb(corner)
  // Wall line of the shop: its flank, the corner itself, then the front.
  const wall = [
    at(8.4, 1.48, lip + 0.012),
    at(8.72, 1.46, lip),
    ...Array.from({ length: 9 }, (_, i) => front(2 + (i / 8) * 1.45, 5.5, 0.02 - i * 0.0018)),
  ]
  wall[wall.length - 1] = front(3.7, 5.5, -0.036)
  const quad = (a: Point, b: Point, c: Point, d: Point, finish: string) => {
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
  const inset = kerb.map((p, i): Point => {
    const q = wall[i],
      l = Math.hypot(q[0] - p[0], q[2] - p[2])
    return [0, 1, 2].map((j) => p[j] + ((q[j] - p[j]) * course) / l) as Point
  })
  for (let i = 1; i < kerb.length; i++) {
    quad(kerb[i - 1], inset[i - 1], inset[i], kerb[i], kerbstone)
    quad(inset[i - 1], wall[i - 1], wall[i], inset[i], flags)
    const foot = (p: Point): Point => [p[0], -0.037, p[2]]
    k.groundWall(foot(kerb[i - 1]), kerb[i - 1], kerb[i], foot(kerb[i]), riser)
  }
  // Double yellow lines keep to the kerb as far as the flags of Mill Road.
  const lines = [0.13, 0.27].map((gap) =>
    kerb.slice(0, -1).map((p, i, line): [Point, Point] => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)]
      const l = Math.hypot(b[0] - a[0], b[2] - a[2])
      const out: Vec2 = [(b[2] - a[2]) / l, -(b[0] - a[0]) / l]
      const shift = (d: number): Point => [p[0] + out[0] * d, 0.003, p[2] + out[1] * d]
      return [shift(gap), shift(gap + 0.045)]
    })
  )
  for (const line of lines)
    for (let i = 1; i < line.length; i++) quad(line[i - 1][1], line[i - 1][0], line[i][0], line[i][1], yellow)
}

function doubleYellow(k: Kit, road: Sample, side: number, rows: Row[], from: number, to: number) {
  for (const inset of [0.13, 0.27]) {
    const line: [number, number, number][] = []
    for (const [a, b] of split(rows)) {
      const low = Math.max(from, a[0]),
        high = Math.min(to, b[0])
      if (high - low < 0.01) continue
      for (const s of line.length ? [high] : [low, high]) {
        const r = a[1] + ((s - a[0]) / (b[0] - a[0])) * (b[1] - a[1]) - inset
        line.push([s, r - 0.045, r])
      }
    }
    strip(k, road, side, yellow, line, 0.003)
  }
}

// A road marking in a unit square, read by someone travelling along the
// way (or back down it) and stretched in that direction like the real one.
function stencil(k: Kit, { point, d }: Sample, s: number, r: number, wide: number, long: number, back = false) {
  const way = back ? -1 : 1
  const at = ([u, v]: Vec2) => point((s + way * v * long) / d, r + way * u * wide, 0.004)
  return (line: Vec2[], pen: number) => {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [e, f] = line[i]
      const l = Math.hypot(e - a, f - b),
        x = ((e - a) / l) * (pen / 2),
        y = ((f - b) / l) * (pen / 2)
      const ring = [
        at([a - x - y, b - y + x]),
        at([e + x - y, f + y + x]),
        at([e + x + y, f + y - x]),
        at([a - x + y, b - y - x]),
      ]
      k.tri(ring[0], ring[1], ring[2], white)
      k.tri(ring[0], ring[2], ring[3], white)
    }
  }
}
const oval = (x: number, y: number, a: number, b: number, n: number, from = 0, to = 2 * Math.PI): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / n
    return [x + a * Math.sin(t), y + b * Math.cos(t)]
  })

function twenty(k: Kit, road: Sample, s: number, r: number, back = false) {
  const draw = stencil(k, road, s, r, 1, 1.9, back)
  draw(oval(0, 0, 0.92, 0.9, 28), 0.13)
  draw([...oval(-0.32, 0.22, 0.2, 0.2, 8, -1.45, 2.2), [-0.52, -0.42], [-0.1, -0.42]], 0.1)
  draw(oval(0.34, 0, 0.21, 0.42, 16), 0.1)
}

function cycle(k: Kit, road: Sample, s: number, r: number) {
  const draw = stencil(k, road, s, r, 0.42, 0.95, true)
  for (const x of [-0.56, 0.56]) draw(oval(x, -0.2, 0.36, 0.36, 12), 0.09)
  draw(
    [
      [-0.56, -0.2],
      [-0.26, 0.28],
      [0.34, 0.28],
      [0, -0.2],
      [-0.56, -0.2],
    ],
    0.08
  )
  draw(
    [
      [0, -0.2],
      [-0.32, 0.42],
    ],
    0.08
  )
  draw(
    [
      [-0.46, 0.42],
      [-0.16, 0.42],
    ],
    0.1
  )
  draw(
    [
      [0.56, -0.2],
      [0.3, 0.46],
      [0.52, 0.46],
    ],
    0.08
  )
}

// The sign on the corner of No. 70, facing Mill Road.
function noEntry(k: Kit, { point, d }: Sample, s: number, r: number) {
  const [x, , z] = point(s / d, r, 0),
    [u, , v] = point(1, r, 0)
  const pole = '#85888a'
  k.at(x, 0, z, Math.atan2(u - x, v - z), () => {
    k.cyl(0, 1.35, 0, 0.038, 0.038, 2.8, pole, 10)
    k.cyl(0, 2.42, 0.05, 0.3, 0.3, 0.02, '#8b8e8f', 28, Math.PI / 2)
    k.cyl(0, 2.42, 0.057, 0.292, 0.292, 0.02, '#eceae4', 28, Math.PI / 2)
    k.cyl(0, 2.42, 0.063, 0.276, 0.276, 0.02, '#b3262b', 28, Math.PI / 2)
    k.box(0, 2.42, 0.075, 0.42, 0.095, 0.008, '#eceae4')
    k.box(0, 1.93, 0.05, 0.4, 0.27, 0.02, '#eceae4')
    for (const [y, text] of [
      [1.985, 'Except'],
      [1.875, 'cycles'],
    ] as const)
      k.sign(0, y, 0.062, 0.36, 0.1, text, 'transparent', '#1c1d1e', 0, {
        height: 0.86,
        border: false,
        weight: 600,
      })
  })
}

// Square timber posts with a chamfered top stop cars turning over the corner.
function posts(k: Kit, places: Vec2[], tint = '#7b6f60') {
  for (const [x, z] of places) {
    for (const y of [0.8, 0.86]) k.box(x, y, z, 0.155, 0.03, 0.155, '#a5382f', 0, 0.46)
    k.box(x, 0.46, z, 0.15, 1.0, 0.15, tint, 0, 0.46)
    k.box(x, 0.98, z, 0.105, 0.05, 0.105, tint, 0, 0.46)
  }
}

// Low brick wall in front of No. 9, with an iron gate beside No. 7.
function cottageGarden(k: Kit, { point, d }: Sample) {
  const back = (s: number) => 3.2 - ((s - 4.6) / 5.8) * 0.44 + 0.13
  const at = (s: number) => point(s / d, back(s), 0)
  const between = (from: number, to: number, paint: (w: number) => void) => {
    const [a, b] = [at(from), at(to)]
    k.at((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, Math.atan2(a[2] - b[2], b[0] - a[0]), () =>
      paint(Math.hypot(b[0] - a[0], b[2] - a[2]))
    )
  }
  between(5.1, 9.2, (w) => {
    k.box(0, 0.38, 0, w, 0.96, 0.215, 'stock:#efe2c4')
    k.box(0, 0.89, 0, w + 0.03, 0.07, 0.28, 'stock:#b3a78f')
    // Laurels behind the wall.
    for (let i = 0; i < 15; i++) {
      const x = (i / 14 - 0.5) * (w - 0.9)
      k.ball(
        x,
        0.86 + 0.09 * Math.sin(i * 2.4),
        0.36,
        0.17,
        0.2,
        0.15,
        i % 3 ? 'grass:#6f8a54' : 'grass:#86a066'
      )
    }
  })
  // Slim gate with a scrolled top between two iron posts.
  between(9.26, 10.12, (w) => {
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.03), 0.55, 0, 0.06, 1.14, 0.06, '#202224')
    for (const y of [0.16, 0.78, 0.98]) k.box(0, y, 0, w - 0.1, 0.03, 0.025, '#202224')
    for (let i = 0; i < 6; i++)
      k.box(((i + 0.5) / 6 - 0.5) * (w - 0.14), 0.47, 0, 0.016, 0.64, 0.016, '#202224')
    for (const s of [-1, 1]) k.cyl(s * 0.16, 0.88, 0, 0.075, 0.075, 0.016, '#202224', 12, Math.PI / 2)
  })
}

/** Pavements, the red contraflow lane and kerb lines at the north end. */
export function mawsonStreet(k: Kit) {
  if (k.scope === 'building') return
  const north = way('w143954796'),
    corner = way('w143954795')
  terrain(k, () => {
    footway(k, north, -1, mawsonWest)
    footway(k, north, 1, mawsonEast)
    footway(k, corner, 1, cornerEast)
    cornerPaving(k, corner)
    cottageGarden(k, north)
    // Cyclists enter from Mill Road against the one-way traffic. The lane
    // stops a little beyond the chapel, by the first cottages. Its outer
    // edge follows the kerb, with a solid line towards the cars.
    const lane = (rows: Row[], from: number, inner: (s: number) => number) =>
      rows.filter(([s]) => s >= from).map(([s, kerb]): [number, number, number] => [s, inner(s), kerb - 0.02])
    const edge = (s: number) => (s < 37.7 ? 0.42 - ((s - 30.4) / 7.3) * 0.34 : 0.08)
    const red = 'asphalt:#cd8672'
    // The mouth widens with the turn of the kerb.
    const turn = cornerKerb(corner)
      .kerb.map((p): Row => [...stationOf(corner, p), 0])
      .filter(([s], i, line) => i && s < 11.1 && s > line[i - 1][0])
    const body = lane(mawsonEast, 30.4, edge),
      mouth = lane([...cornerEast, ...turn], 0, () => 0.08)
    strip(k, north, 1, red, body, -0.003)
    strip(k, corner, 1, red, mouth, -0.003)
    const line = (rows: [number, number, number][]) =>
      rows.map(([s, r]): [number, number, number] => [s, r - 0.1, r])
    // The line crosses the axis, so paint it as one narrow band.
    strip(k, north, 1, white, line(body), 0.002)
    strip(k, corner, 1, white, line(mouth), 0.002)
    cycle(k, corner, 7.4, 0.42)
    noEntry(k, corner, 8.45, 1.12)
    doubleYellow(k, north, -1, mawsonWest, 5.4, 46.4)
    doubleYellow(k, north, 1, mawsonEast, 9.2, 48.93)
    doubleYellow(k, corner, 1, cornerEast, 0, 8.4)
  })
}

/** Felton Street, with the two garden walls between the mapped buildings. */
export function feltonStreet(k: Kit, site: Feature) {
  if (k.scope === 'building') return
  const road = way('w4235420')
  terrain(k, () => {
    footway(k, road, -1, feltonNorth)
    footway(k, road, 1, feltonSouth)
    for (const [side, rows] of [
      [-1, feltonNorth],
      [1, feltonSouth],
    ] as const)
      doubleYellow(k, road, side, rows, 5.4, 58.6)
    twenty(k, road, 12.5, 0.2)
    twenty(k, road, 55.5, 0.12, true)
    // Posts on both corners with Mawson Road. Their number is an estimate.
    posts(k, [
      [1219.7, 506.6],
      [1218.8, 508.3],
      [1220.45, 509.1],
      [1216.6, 512.8],
      [1215.7, 514.6],
    ])
  })
  southWall(k, site)
  northWall(k, site)
}

// A flint garden wall and a garage beyond David Joy Architects, seen from
// Mawson Road in 2020. The timber studio beside the office is not mapped,
// so plain brickwork closes that part of the gap. Lengths are estimates.
function southWall(k: Kit, site: Feature) {
  elevation(k, site, [1256.86, 540.02], [1246.45, 532.12], (w, base, grade) => {
    const buff = 'stock:#d9ccaa',
      cap = 'stock:#a8987a'
    const run = (l: number, r: number, h: number, tint: string, coping = cap) => {
      k.box((l + r) / 2, (h + base) / 2, -0.13, r - l, h - base, 0.24, tint)
      k.box((l + r) / 2, h + 0.03, -0.13, r - l + 0.02, 0.07, 0.29, coping)
    }
    const left = -w / 2
    run(left, left + 3.3, 1.92, 'flint:#d5cdbc')
    k.box(left + 3.38, (1.95 + base) / 2, -0.11, 0.16, 1.95 - base, 0.27, '#d6cfbf')
    run(left + 3.46, left + 6.3, 1.92, 'flint:#d5cdbc')
    // Garage with one flush painted door below a deep white fascia.
    const g = left + 7.75,
      floor = grade(g)
    for (const x of [g - 1.3, g + 1.3]) k.box(x, (2.42 + base) / 2, -0.13, 0.34, 2.42 - base, 0.28, buff)
    k.box(g, (2.1 + floor) / 2, -0.2, 2.27, 2.1 - floor, 0.06, '#dedbd0')
    for (let i = 1; i < 9; i++)
      k.box(g - 1.13 + i * 0.252, (2.1 + floor) / 2, -0.166, 0.014, 2.06 - floor, 0.006, '#b7b4aa')
    k.box(g, 1.02, -0.15, 0.16, 0.04, 0.04, 'metal:#77766f')
    k.box(g, 2.3, -0.12, 2.94, 0.4, 0.32, '#e6e3d9')
    k.box(g, 2.53, -0.45, 3.06, 0.07, 1, '#6d6b67')
    run(g + 1.47, w / 2, 2.06, 'stock:#c3b592')
    shrub(k, left + 5.1, 2.0, -0.55, 2.6, 41)
  })
}

// The white rear range of No. 40 and the wall that joins it to the workshop,
// with the evergreen that hangs over its gate in the view from the west. The
// range is not on the map. Its length and height are scaled from the 2015 view
// at https://www.geograph.org.uk/photo/4370252 and its depth is an estimate.
function northWall(k: Kit, site: Feature) {
  elevation(k, site, [1248.68, 527.52], [1257.75, 534.42], (w, base, grade) => {
    const paint = 'paintedStock:#eeeae0'
    const left = -w / 2,
      gate = left + 0.95
    const run = (l: number, r: number, h: number) => {
      k.box((l + r) / 2, (h + base) / 2, -0.13, r - l, h - base, 0.24, paint)
      k.box((l + r) / 2, h + 0.03, -0.13, r - l + 0.02, 0.07, 0.29, '#d8d4c8')
    }
    run(left, gate - 0.46, 2.1)
    leaf(k, gate, grade(gate) + 0.03, -0.1, 0.92, 2.02 - grade(gate), '#e9e6dc', 'board')
    k.box(gate, 2.13, -0.13, 1, 0.1, 0.29, '#d8d4c8')
    const l = w / 2 - 6,
      r = w / 2 + 0.04
    run(gate + 0.46, l, 2.1)
    k.at(0, 0, 0.012, 0, () => rearRange(k, l, r, base, paint))
    shrub(k, gate + 1, 2.25, -0.5, 2.3, 17)
  })
}

/** Lean-to behind No. 40, falling away from a high wall on the street. */
function rearRange(k: Kit, l: number, r: number, base: number, paint: string) {
  const deep = 3.1,
    high = 5.4,
    low = 4.2,
    light = opening(r - 1.3, 0.72, 1.25, 2.2, 0.08)
  k.at((l + r) / 2, 0, 0, 0, () => {
    const o = { ...light, x: light.x - (l + r) / 2 }
    masonry(k, r - l, base, high, paint, [o], '#dcd8cc')
    k.box(o.x, 1.72, -0.07, o.w, 0.96, 0.03, 'glass:#4b5357')
    for (const s of [-1, 1]) {
      k.box(o.x + s * (o.w / 2 - 0.04), 1.72, -0.04, 0.08, 0.95, 0.05, '#efece2')
      k.box(o.x, 1.725 + s * 0.435, -0.04, o.w, 0.08, 0.05, '#efece2')
    }
    k.box(o.x, 1.22, 0.03, o.w + 0.08, 0.06, 0.14, '#33322f')
    k.box(0, high + 0.03, -0.1, r - l + 0.06, 0.08, 0.3, '#c9c4b6')
  })
  // West end, back wall and slates.
  k.tri([l, base, -deep], [l, base, 0], [l, high, 0], paint)
  k.tri([l, base, -deep], [l, high, 0], [l, low, -deep], paint)
  k.at((l + r) / 2, 0, -deep, Math.PI, () => masonry(k, r - l, base, low, 'stock:#cbbfa2'))
  const slate = 'slate:#8f8b90'
  k.tri([r, low - 0.03, -deep - 0.12], [l, low - 0.03, -deep - 0.12], [l, high - 0.05, -0.2], slate)
  k.tri([r, low - 0.03, -deep - 0.12], [l, high - 0.05, -0.2], [r, high - 0.05, -0.2], slate)
  // Stack with two pots over the scullery hearth.
  const x = l + 1.5,
    z = -1.1
  k.box(x, 5.75, z, 0.95, 2, 0.5, 'stock:#a99f8c')
  for (const [y, grow] of [
    [6.5, 0.1],
    [6.68, 0.18],
  ])
    k.box(x, y, z, 0.95 + grow, 0.1, 0.5 + grow, 'stock:#a99f8c')
  for (const s of [-1, 1]) k.cyl(x + s * 0.24, 7.0, z, 0.1, 0.13, 0.55, '#b98a63', 10)
}

const leaves = ['#7f9c58', '#6f8c4c', '#8fab66', '#64803f']
function shrub(k: Kit, x: number, y: number, z: number, w: number, seed: number) {
  const random = rng(seed),
    n = Math.round(w / 0.5)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * w,
      top = y + 0.32 * Math.sin((Math.PI * (i + 0.6)) / (n + 0.2)) + random(0.12)
    k.ball(u, top, z, 0.42, 0.4, 0.36, 'grass:#6d8747')
    for (const [dx, dy, dz] of [
      [-0.18, 0.2, 0.22],
      [0.14, 0.28, 0.05],
      [0.1, -0.06, 0.34],
      [-0.12, -0.24, 0.36],
    ])
      spray(k, random, [u + dx, top + dy, z + dz], 0.3, leaves, 7)
  }
}

// Yards behind the Mill Road shops and the foot of the chapel wall. The
// alley (w25729786) is flagged on the map. Hard yards beside it are an
// estimate, since no photograph shows the backs of these shops.
export function alleyYards(k: Kit) {
  if (k.scope === 'building') return
  const west = way('w25729786'),
    east = way('w25729786', 1)
  terrain(k, () => {
    const yard = 'asphalt:#a39d94',
      paving = 'pavement:#dbd6cb'
    strip(
      k,
      west,
      -1,
      yard,
      [
        [5.6, 0.6, 3],
        [8, 0.6, 8],
        [west.d, 0.6, 8],
      ],
      -0.044
    )
    strip(
      k,
      east,
      -1,
      yard,
      [
        [0, 0.6, 8],
        [4.8, 0.6, 12],
        [28.72, 0.3, 12],
      ],
      -0.044
    )
    strip(
      k,
      west,
      1,
      paving,
      [
        [3.4, 0.4, 1],
        [west.d, 0.5, 2.1],
      ],
      -0.026
    )
    strip(
      k,
      east,
      1,
      paving,
      [
        [0, 0.5, 2.1],
        [26.7, 0.5, 2.1],
        [29.1, 0.5, 2.3],
        [36.8, 0.4, 1.2],
      ],
      -0.026
    )
  })
}

/** Timber posts at the kerb by the Citadel and Sally Ann’s, May 2020 and July 2023. */
export function citadelPosts(k: Kit) {
  if (k.scope === 'building') return
  terrain(k, () =>
    posts(k, [
      [1311.7, 459.1],
      [1308.75, 465.95],
      [1303.1, 479.1],
    ])
  )
}
