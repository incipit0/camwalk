import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { clump, reeds, scatter } from '../hauserParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, hedge, pave, sheet, type P3 } from '../placeParts'
import {
  arc,
  boundary,
  count,
  exits,
  gardens,
  hedges,
  lights,
  party,
  path,
  pitch,
  polar,
  pond,
  railing,
} from './plans/fullerWay'

// Nos 1 to 17 The Crescent, off Storey's Way: one curved terrace of town houses round a reed
// pond, by Saunders Boston, 1992.
//
// Measured, Environment Agency 1 m height survey, 11 December 2019: the circle, the ridge at
// 10.9 m and 27.2 m from its middle, both eaves, the hipped ends, the eight stacks and the
// low roofs over the garages.
// Seen: pond side and south end, https://www.cambridge2000.com/cambridge2000/html/0004/P4240803.html
//   (24 April 2000), https://www.geograph.org.uk/photo/5841134 (13 July 2018),
//   https://www.geograph.org.uk/photo/7167369 (8 May 2022) and
//   https://www.geograph.org.uk/photo/8293028 (9 April 2026). Road side,
//   https://www.geograph.org.uk/photo/7167371 (8 May 2022).
// Estimated: sixteen equal fronts, which fit the stacks and leave out one number, the north
// end as a mirror of the south, the doors under the low roofs, and which gardens have a
// hedge or a fence.

const brick = 'stock:#fff3d6',
  stone = 'stone:#f6ebd4',
  tiles = 'slate:#a9a19c',
  timber = 'matte:#3a322c',
  iron = 'metal:#25282a',
  white = '#eeede8',
  glass = 'glass:#45525c'
const paints = ['#2f4a3f', '#23395a', '#6b2c2c', '#e4e1d8', '#3a3d40']

/** Eaves over the balconies, ridge and eaves over the road: distance and height. */
const inner = { r: 21.95, y: 7.75 },
  ridge = { r: 27.2, y: 10.9 },
  outer = { r: 32.3, y: 7.84 }
const low = 21.95,
  back = 23.3,
  front = 31.9
const deck = 3
const half = (r: number) => r * Math.sin((pitch * Math.PI) / 360)
const chord = (r: number) => r * Math.cos((pitch * Math.PI) / 360)

/** A plane which faces the given way. */
function face(k: Kit, corners: P3[], out: P3, finish: string) {
  const [a, b, c] = corners
  const u = b.map((n, i) => n - a[i]),
    v = c.map((n, i) => n - a[i])
  const facing =
    out[0] * (u[1] * v[2] - u[2] * v[1]) +
    out[1] * (u[2] * v[0] - u[0] * v[2]) +
    out[2] * (u[0] * v[1] - u[1] * v[0])
  sheet(k, facing > 0 ? corners : [...corners].reverse(), finish)
}
/** Upright rectangle by its left, right, foot and top. */
const pane = (k: Kit, l: number, r: number, y: number, top: number, z: number, finish: string) =>
  face(
    k,
    [
      [l, y, z],
      [r, y, z],
      [r, top, z],
      [l, top, z],
    ],
    [0, 0, 1],
    finish
  )
/** White joinery with panes in columns of the given widths. */
function joinery(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  widths: number[],
  rows: number
) {
  pane(k, x - w / 2, x + w / 2, y, y + h, z, white)
  const total = widths.reduce((a, b) => a + b)
  let l = x - w / 2 + 0.05
  for (const width of widths) {
    const wide = ((w - 0.05) * width) / total
    for (let j = 0; j < rows; j++) {
      const tall = (h - 0.06) / rows
      pane(k, l, l + wide - 0.05, y + 0.06 + j * tall, y + (j + 1) * tall, z + 0.015, glass)
    }
    l += wide
  }
}
/** Open tube. The capital and the deck close its ends. */
function column(k: Kit, x: number, z: number, foot: number, top: number, r = 0.15) {
  const n = 8
  const at = (i: number, y: number): P3 => {
    const a = (i / n) * 2 * Math.PI
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)]
  }
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * Math.PI
    face(k, [at(i, foot), at(i + 1, foot), at(i + 1, top), at(i, top)], [Math.cos(a), 0, Math.sin(a)], stone)
  }
}
/** Balcony rail with thin bars. */
function rail(k: Kit, l: number, r: number, y: number, z: number) {
  const mid = (l + r) / 2,
    n = Math.round((r - l) / 0.27)
  k.box(mid, y + 0.95, z, r - l, 0.05, 0.05, iron)
  pane(k, l, r, y + 0.1, y + 0.14, z, iron)
  for (let i = 0; i <= n; i++) {
    const x = l + ((r - l) * i) / n
    pane(k, x - 0.012, x + 0.012, y + 0.1, y + 0.94, z, iron)
  }
}

/** One front towards the pond. +X runs with the bearing and +Z points at the pond. */
function pondFront(k: Kit, i: number, ground: number) {
  const w = half(low),
    wide = half(back),
    wall = chord(low) - chord(back),
    t = i % 2 ? -1 : 1,
    centre = i === 7 || i === 8
  // Ground floor below the balcony, with a door to the patio.
  pane(k, -w, w, ground - 0.3, 2.55, 0, brick)
  k.box(0, 2.77, 0.03, 2 * w + 0.02, 0.46, 0.1, stone)
  joinery(k, t * 1.1, ground + 0.05, 1, 2.12, 0.02, [1, 1], 4)
  pane(k, -t * 0.95 - 0.5, -t * 0.95 + 0.5, ground + 0.84, ground + 0.95, 0.03, stone)
  joinery(k, -t * 0.95, ground + 0.95, 0.8, 1.2, 0.02, [1], 2)
  if (i % 2) k.box(-w, 1.25, 0.08, 0.1, 2.5, 0.1, iron)
  sheet(
    k,
    [
      [-w, deck, 0.05],
      [w, deck, 0.05],
      [wide, deck, wall],
      [-wide, deck, wall],
    ],
    stone
  )
  // Living room and bedrooms behind the columns.
  pane(k, -wide, wide, deck, 8.5, wall, centre ? stone : brick)
  if (centre) {
    k.box(0, 5.62, wall / 2 - 0.1, 2 * w, 0.16, -wall - 0.2, timber)
    for (const y of [deck, 5.7]) {
      for (const x of [-1.07, 1.07]) joinery(k, x, y + 0.02, 1.7, 2.1, wall + 0.02, [2, 2, 1], 3)
      rail(k, -w + 0.3, w - 0.3, y, -0.2)
    }
    column(k, 0, -0.32, deck, 7.42)
    k.box(0, 7.5, -0.32, 0.4, 0.16, 0.4, stone)
  } else {
    pane(k, -1.3, 1.3, deck, 5.52, wall + 0.01, stone)
    joinery(k, 0, deck + 0.02, 2, 2.2, wall + 0.03, [1, 2, 2, 1], 4)
    for (const x of [-0.85, 0.85]) {
      pane(k, x - 0.5, x + 0.5, 5.86, 5.97, wall + 0.03, stone)
      joinery(k, x, 5.97, 0.78, 1.2, wall + 0.02, [1], 2)
    }
    rail(k, -w + 0.5, w - 0.5, deck, -0.2)
  }
  // The two in the middle share one column on their party wall.
  for (const s of [-1, 1]) {
    if (i === 7 && s > 0) continue
    column(k, i === 8 && s < 0 ? -w : s * (w - 0.26), -0.32, deck, 7.42)
  }
  k.box(-w, 7.5, wall / 2 - 0.1, i === 8 ? 0.4 : 0.95, 0.2, -wall + 0.1, timber)
  pane(k, -w, w, 7.55, 7.75, 0.03, timber)
  // Dark screens between the balconies.
  if (i && i !== 8)
    for (const s of [-1, 1])
      face(
        k,
        [
          [-w, deck, wall],
          [-w, deck, -0.5],
          [-w, 4, -0.5],
          [-w, 5.3, wall],
        ],
        [s, 0, 0],
        timber
      )
}

/** One front towards the road. +X runs against the bearing and +Z points at the road. */
function roadFront(k: Kit, i: number, ground: number) {
  const w = half(front),
    s = i % 2 ? 1 : -1,
    span = (x: number, y: number): [number, number] => (s > 0 ? [x, y] : [-y, -x])
  pane(k, -w, w, ground - 0.3, 8, 0, brick)
  for (const x of [-1.5, 1.5])
    for (const y of [3.78, 6.2]) {
      pane(k, x - 0.85, x + 0.85, y + 1.2, y + 1.4, 0.015, stone)
      pane(k, x - 0.85, x + 0.85, y - 0.12, y, 0.03, stone)
      joinery(k, x, y, 1.5, 1.2, 0.02, [1, 1], 2)
    }
  k.box(-w, 5.6, 0.07, 0.09, 4.4, 0.09, iron)
  // One low roof over a garage and an open porch.
  const eaves = ground + 2.32,
    high = ground + 3.4,
    out = 3.15,
    reach = half(front + out)
  const slope: P3[] = [
    [-reach, eaves, out],
    [reach, eaves, out],
    [w, high, 0],
    [-w, high, 0],
  ]
  sheet(k, slope, tiles)
  face(
    k,
    slope.map(([x, y, z]): P3 => [x, y - 0.12, z]),
    [0, -1, 0],
    timber
  )
  pane(k, -reach, reach, eaves - 0.14, eaves + 0.03, out + 0.01, timber)
  const [l, r] = span(0.1, reach - 0.08),
    door = s * 1.72
  pane(k, l, r, ground - 0.3, eaves + 0.15, 2.7, brick)
  pane(k, door - 1.26, door + 1.26, ground, ground + 2.16, 2.715, white)
  pane(k, door - 1.17, door + 1.17, ground + 0.03, ground + 2.08, 2.73, '#dcdbd3')
  for (const x of [-0.58, 0, 0.58])
    pane(k, door + x - 0.012, door + x + 0.012, ground + 0.03, ground + 2.08, 2.735, '#b4b3ab')
  face(
    k,
    [
      [s * 0.1, ground - 0.3, 0],
      [s * 0.1, ground - 0.3, 2.7],
      [s * 0.1, eaves + 0.15, 2.7],
      [s * 0.1, high, 0],
    ],
    [-s, 0, 0],
    brick
  )
  pane(k, -s * 0.95 - 0.53, -s * 0.95 + 0.53, ground, ground + 2.15, 0.02, white)
  pane(k, -s * 0.95 - 0.44, -s * 0.95 + 0.44, ground + 0.03, ground + 2.06, 0.035, paints[(i * 3) % 5])
  pane(k, -s * 0.95 - 0.2, -s * 0.95 + 0.2, ground + 1.3, ground + 1.85, 0.05, glass)
  joinery(k, -s * 2.3, ground + 1.05, 0.7, 1.05, 0.02, [1], 1)
  k.box(-s * (reach - 0.3), ground + 1.1, out - 0.2, 0.14, 2.36, 0.14, timber)
}

/** End wall with a gabled bay over a balcony. +X runs from the pond side at the south end. */
function endWall(k: Kit, s: number, ground: number) {
  const long = front - low,
    at = (u: number) => s * (u - long / 2)
  const wall = (u: number, U: number, y: number, top: number, z: number, finish: string) =>
    pane(k, Math.min(at(u), at(U)), Math.max(at(u), at(U)), y, top, z, finish)
  wall(0, long, ground - 0.4, deck, 0, brick)
  wall(back - low, long, deck, 7.95, 0, brick)
  wall(0, 6.4, 2.54, deck, 0.02, stone)
  const [l, r, z] = [1.7, 4.3, 0.6]
  wall(l, r, ground - 0.4, 2.54, z, brick)
  wall(l, r, 2.54, deck, z, stone)
  for (const [u, side] of [
    [l, -1],
    [r, 1],
  ])
    face(
      k,
      [
        [at(u), ground - 0.4, 0],
        [at(u), ground - 0.4, z],
        [at(u), deck, z],
        [at(u), deck, 0],
      ],
      [side * s, 0, 0],
      brick
    )
  k.box(at(3), deck - 0.03, z / 2, r - l, 0.06, z, stone)
  joinery(k, at(3), ground + 0.95, 0.8, 1.15, z + 0.02, [1], 2)
  wall(2.35, 3.65, deck, 5.5, 0.015, stone)
  joinery(k, at(3), deck + 0.02, 1, 2.2, 0.03, [1, 1], 4)
  joinery(k, at(3), 5.95, 0.78, 1.15, 0.02, [1], 2)
  rail(k, Math.min(at(2.1), at(3.9)), Math.max(at(2.1), at(3.9)), deck, z - 0.12)
  for (const u of [1.92, 4.08]) column(k, at(u), z - 0.2, deck, 7.5)
  // Small pediment on the columns.
  const [x, w, y, top, over] = [at(3), 1.55, 7.6, 8.55, z + 0.2]
  k.box(x, y - 0.03, over / 2, 2 * w, 0.18, over, timber)
  face(
    k,
    [
      [x - w, y + 0.05, over - 0.08],
      [x + w, y + 0.05, over - 0.08],
      [x, top, over - 0.08],
    ],
    [0, 0, 1],
    white
  )
  for (const t of [-1, 1])
    face(
      k,
      [
        [x + t * (w + 0.1), y, over],
        [x + t * (w + 0.1), y, -1.4],
        [x, top + 0.06, -1.4],
        [x, top + 0.06, over],
      ],
      [t, 2, 0],
      tiles
    )
}

const at = (r: number, bearing: number, y: number): P3 => {
  const [x, z] = polar(r, bearing)
  return [x, y, z]
}
function roof(k: Kit) {
  const over = 0.7
  for (let i = 0; i < count; i++) {
    const [a, b] = [party(i), party(i + 1)]
    const first = !i,
      last = i === count - 1
    // The ridge stops short of a hipped end with a small gable in its top.
    const p = first ? a + 7.4 : a,
      q = last ? b - 7.4 : b
    const l = first ? a - over : a,
      r = last ? b + over : b
    for (const [eaves, cut] of [
      [inner, 1.6],
      [outer, -1.6],
    ] as const) {
      const corners = [at(eaves.r, l, eaves.y), at(eaves.r, r, eaves.y)]
      if (last) corners.push(at(ridge.r - cut, q, 9.95))
      corners.push(at(ridge.r, q, ridge.y), at(ridge.r, p, ridge.y))
      if (first) corners.push(at(ridge.r - cut, p, 9.95))
      face(k, corners, [0, 1, 0], tiles)
      // Dark boards close the eaves back to the wall.
      const wall = eaves === inner ? back : front - 0.02
      face(
        k,
        [
          at(eaves.r, l, eaves.y - 0.03),
          at(eaves.r, r, eaves.y - 0.03),
          at(wall, r, eaves.y - 0.02),
          at(wall, l, eaves.y - 0.02),
        ],
        [0, -1, 0],
        timber
      )
      const [s, t] = [polar(eaves.r, l), polar(eaves.r, r)]
      k.at((s[0] + t[0]) / 2, 0, (s[1] + t[1]) / 2, yawOf(s, t), () =>
        k.box(0, eaves.y - 0.03, 0, length(s, t) + 0.02, 0.18, 0.12, iron)
      )
    }
    if (first || last) {
      const [e, top, turn] = first ? [l, p, -1] : [r, q, 1]
      const angle = ((e + turn * 90) * Math.PI) / 180
      const out: P3 = [Math.cos(angle), 0, Math.sin(angle)]
      const eaves = [at(inner.r, e, inner.y), at(outer.r, e, outer.y)]
      face(
        k,
        [...eaves, at(ridge.r + 1.6, top, 9.95), at(ridge.r - 1.6, top, 9.95)],
        [out[0], 1, out[2]],
        tiles
      )
      face(
        k,
        [at(ridge.r - 1.6, top, 9.95), at(ridge.r + 1.6, top, 9.95), at(ridge.r, top, ridge.y)],
        out,
        white
      )
      const [s, t] = [polar(inner.r, e), polar(outer.r, e)]
      k.at((s[0] + t[0]) / 2, 0, (s[1] + t[1]) / 2, yawOf(s, t), () =>
        k.box(0, 7.77, 0, length(s, t) + 0.1, 0.18, 0.12, iron)
      )
    }
  }
}
function stacks(k: Kit) {
  for (let i = 1; i < count; i += 2) {
    const [x, z] = polar(27, party(i))
    k.at(x, 0, z, (-party(i) * Math.PI) / 180, () => {
      k.box(0, 11.2, 0, 1.25, 2, 0.62, brick)
      k.box(0, 12.14, 0, 1.36, 0.14, 0.73, brick)
      for (const u of [-0.42, -0.14, 0.14, 0.42]) k.cyl(u, 12.4, 0, 0.08, 0.1, 0.4, '#a9694c', 5)
    })
  }
}

/** Wedge between two bearings, laid in strips which follow the ground. */
function* ring(k: Kit, r: number, to: number | ((b: number) => number), a: number, b: number, finish: string) {
  const near = arc(r, a, b, 5),
    far = arc(to, a, b, 5)
  for (let i = 1; i < near.length; i++) {
    terrain(k, () => k.convexGround([near[i], far[i], far[i - 1], near[i - 1]], 0.012, finish))
    yield
  }
}
/** Two-sided flat bar between two points of a railing. */
function bar(k: Kit, x: number, y: number, X: number, Y: number) {
  const wide = 0.012,
    d = Math.hypot(X - x, Y - y),
    [u, v] = [(-(Y - y) / d) * wide, ((X - x) / d) * wide]
  for (const s of [-1, 1])
    face(
      k,
      [
        [x - u, y - v, s * 0.004],
        [X - u, Y - v, s * 0.004],
        [X + u, Y + v, s * 0.004],
        [x + u, y + v, s * 0.004],
      ],
      [0, 0, s],
      iron
    )
}

const paving = 'pavers:#b59a86',
  tarmac = 'asphalt:#a9a69f'

export default {
  homes: {
    w148315488(k, site) {
      const level = foundationLevel(site)
      for (let i = 0; i < count; i++) {
        const [a, b] = [party(i), party(i + 1)],
          mid = (a + b) / 2
        const [p, q] = [polar(chord(low), mid), polar(chord(front), mid)]
        k.at(p[0], 0, p[1], yawOf(polar(low, a), polar(low, b)), () =>
          pondFront(k, i, k.ground(0, 0.6) - level)
        )
        k.at(q[0], 0, q[1], yawOf(polar(front, b), polar(front, a)), () =>
          roadFront(k, i, k.ground(0, 3.6) - level)
        )
      }
      for (const [bearing, s] of [
        [party(0), -1],
        [party(count), 1],
      ]) {
        const ends = [polar(low, bearing), polar(front, bearing)]
        if (s < 0) ends.reverse()
        const [x, z] = polar((low + front) / 2, bearing)
        k.at(x, 0, z, yawOf(ends[0], ends[1]), () => endWall(k, s, k.ground(0, 1) - level))
      }
      roof(k)
      stacks(k)
    },
  },
  *paint(k) {
    yield* ring(k, path.from, path.to, path.start, path.end, tarmac)
    for (const outline of exits) {
      pave(k, outline, 0.012, tarmac)
      yield
    }
    // Patios behind low rails and clipped hedges.
    yield* ring(k, 20.45, low, party(0), party(count), 'flags:#cfc6b5')
    for (let i = 0; i < count; i++) {
      const [a, b] = [party(i), party(i + 1)]
      const [p, q] = [polar(20.4, a), polar(20.4, b)]
      hedge(k, [polar(20.7, a), polar(21.75, a)], 1.15, 0.5, '#4d6b3a')
      if (i % 3 !== 1) {
        const t = i % 2 ? [a, a + pitch * 0.5] : [b - pitch * 0.5, b]
        hedge(k, [polar(20.75, t[0]), polar(20.75, t[1])], 1 + (i % 4) * 0.09, 0.5, '#4d6b3a')
      }
      yield
      along(k, [p, q], 9, (size) => {
        k.box(0, 0.9, 0, size, 0.04, 0.04, iron)
        k.box(-size / 2, 0.45, 0, 0.06, 1, 0.06, iron)
        for (let x = -size / 2 + 0.2; x < size / 2; x += 0.2) bar(k, x, 0.05, x, 0.88)
      })
      yield
    }
    // Reeds fill all of the pond but some open water in the north.
    const r = rng(1992)
    for (const [n, spot] of scatter(pond, 330, r).entries()) {
      const [x, z] = spot
      if (Math.hypot(x + 893.5, z + 946) < 3.6) continue
      clump(k, spot, { ...reeds, height: 1.75, width: 1.3, count: 9, blade: 0.018 }, r)
      if (n % 12 === 11) yield
    }
    // Railing of hoops towards Storey's Way.
    const [from, to] = railing,
      bays = Math.round(length(from, to) / 2.7)
    for (let i = 0; i < bays; i++) {
      const point = (t: number): Vec2 => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
      along(k, [point(i / bays), point((i + 1) / bays)], 9, (size) => {
        k.box(-size / 2, 0.48, 0, 0.07, 1.06, 0.07, iron)
        if (i === bays - 1) k.box(size / 2, 0.48, 0, 0.07, 1.06, 0.07, iron)
        for (const y of [0.12, 0.8]) k.box(0, y, 0, size, 0.03, 0.02, iron)
        const n = 7,
          step = size / n
        for (let j = 0; j < n; j++) {
          const [x, X] = [(j + 0.25) * step - size / 2, (j + 0.75) * step - size / 2]
          bar(k, x, 0.04, x, 0.9)
          bar(k, X, 0.04, X, 0.9)
          const turn = (X - x) * 0.28
          bar(k, x, 0.9, x + turn, 0.99)
          bar(k, x + turn, 0.99, X - turn, 0.99)
          bar(k, X - turn, 0.99, X, 0.9)
        }
      })
      yield
    }
    // Drives in pairs before the garages, then the gardens between them.
    for (let i = 1; i < count; i += 2)
      yield* ring(k, front + 0.4, (b) => boundary(b) + 0.5, party(i) - 5.4, party(i) + 5.4, paving)
    for (const { line, high, fence, bearing } of gardens) {
      if (fence) boardFence(k, line, 1.1, '#6f6353')
      else hedge(k, line, high, 0.6, bearing > 60 ? '#7d7a45' : '#5f7d3f')
      yield
    }
    for (const [line, high] of hedges) {
      hedge(k, line, high, 0.7, '#86783f')
      yield
    }
    for (const [x, z] of lights) {
      terrain(k, () => {
        k.cyl(x, 0.42, z, 0.06, 0.06, 0.9, '#4a4f50', 8)
        k.cyl(x, 0.92, z, 0.062, 0.062, 0.12, '#e6e2d2', 8)
      })
      yield
    }
    for (const [i, side, paint] of [
      [3, 1, 1],
      [7, -1, 5],
      [11, 1, 4],
      [13, -1, 0],
    ]) {
      const bearing = party(i) + side * 2.9
      parkedCar(k, {
        centre: polar(36.95, bearing),
        yaw: ((90 - bearing) * Math.PI) / 180,
        scale: 0.92,
        height: 1,
        paint,
      })
      yield
    }
  },
} satisfies Place
