import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { walkHeight } from '../../walkHeight'
import { geldartHomes } from '../geldartHomes'
import { black, steel, swanLamp, wheeled } from '../geldartParts'
import type { Place } from '../placePainters'
import { along, boardFence, cycleStand, gardenWall, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { roadSection } from '../roadSection'
import { romseyR } from '../romseyR'
import { spot } from '../eddingtonGround'
import { strip } from '../ruralParts'
import {
  beds,
  benches,
  beyond,
  bins,
  facing,
  gardens,
  geldart,
  island,
  lamps,
  letter,
  mill,
  pair,
  plaza,
  porch,
  pub,
  stands,
  wallLine,
  yard,
} from './plans/geldartTerrace'

// North side of Mill Road from the Earl of Beaconsfield to Cavendish Road, with
// the plaza of the Romsey R and the paint of the crossroads.
// Outlines and ways: OpenStreetMap. Eaves and ridges: Environment Agency lidar, December 2019.
// Terrace, bays, garden walls and bins: N Chadwick, 16 July 2023,
//   https://www.geograph.org.uk/photo/7836112, and John Sutton, 19 January 2026, /photo/8236542
// 135 to 143: N Chadwick, 5 October 2013, /photo/3776270, and John Sutton, 18 July 2019, /photo/6214281
// Name at 139: Food Standards Agency rating, 25 January 2026.
// Plaza: John Sutton, 28 January 2019, /photo/6035496. The two birches have gone since:
//   Cambridge City Council, Public realm improvements in Romsey's Cavendish Corner, 31 January 2023
// 157 and Cavendish Road: N Chadwick, 25 June 2021 and 3 October 2020, /photo/7142969 and /photo/6927606
// Road paint, island and signs: Hugh Venables, 17 January and 28 August 2025, /photo/7960366 and /photo/8157695
// Estimated: colours of doors, rear walls and wings, planting, positions of the
// young trees and stands, and most of the northern half of the Cavendish Road terrace.
const flag = 'pavement:#beb7ab',
  yellow = 'marking:#d8b750',
  white = 'marking:#e4e3da',
  bus = 'marking:#8a524d',
  /** Paint lies 6 mm over the standard carriageway, and lettering a little higher. */
  mark = -0.003,
  letters = 0.003

const roads = new Map(region.roads.map((f) => [f.id, f]))
/** Paint between two distances along one segment of a mapped way. */
function lane(k: Kit, id: string, i: number, [from, to]: Vec2, [l, r]: Vec2, finish: string, y = mark) {
  const f = roads.get(id)!,
    s = roadSection(f, i)
  strip(k, s, l, r, finish, y, Math.max(0, from / s.d), Math.min(1, to / s.d))
}
/** Convex paint that faces the sky whichever way its corners run. */
function decal(k: Kit, ring: Vec2[], finish = white, y = mark) {
  const turn = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return sum + x * v - u * z
  }, 0)
  k.convexGround(turn < 0 ? ring : [...ring].reverse(), y, finish)
}
/** A painted line of the given width between two points. */
function line(k: Kit, a: Vec2, b: Vec2, wide: number, y = mark) {
  const at = beyond(a, b),
    d = length(a, b)
  decal(k, [at(0, -wide / 2), at(0, wide / 2), at(d, wide / 2), at(d, -wide / 2)], white, y)
}

// Strokes of road lettering in a box one unit wide and high.
const strokes: Record<string, number[]> = {
  O: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0],
  T: [0.5, 0, 0.5, 1, 0, 1, 1, 1],
  H: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0.5, 1, 0.5],
  E: [0, 0, 0, 1, 0, 1, 1, 1, 0, 0.5, 0.8, 0.5, 0, 0, 1, 0],
  R: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5, 0.45, 0.5, 1, 0],
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.2, 0.36, 0.8, 0.36],
  F: [0, 0, 0, 1, 0, 1, 1, 1, 0, 0.5, 0.8, 0.5],
  I: [0.5, 0, 0.5, 1],
  C: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0],
  B: [0, 0, 0, 1, 0, 1, 0.9, 1, 0.9, 1, 0.9, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  U: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0],
  S: [1, 1, 0, 1, 0, 1, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  G: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0.5, 1, 0.5, 0.6, 0.5],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  D: [0, 0, 0, 1, 0, 1, 1, 0.8, 1, 0.8, 1, 0.2, 1, 0.2, 0, 0],
}
/** A word on the road. `at` takes metres to the right of its middle and up from its foot. */
function word(text: string, wide: number, high: number, paint: (a: Vec2, b: Vec2) => void) {
  const step = wide / text.length
  ;[...text].forEach((c, i) => {
    const x = (i - text.length / 2) * step + step * 0.14,
      s = strokes[c]
    for (let j = 0; j < s.length; j += 4)
      paint([x + s[j] * step * 0.72, s[j + 1] * high], [x + s[j + 2] * step * 0.72, s[j + 3] * high])
  })
}
/** Position for drivers heading west: metres to their right and ahead of a point on Mill Road. */
const westbound =
  (s: number, r: number) =>
  ([x, y]: Vec2): Vec2 =>
    mill(s - y, r - x)

/** Paint, island and signs at the crossroads. */
function* crossroads(k: Kit) {
  terrain(k, () => {
    // Red lane that turns off before the bus gate
    lane(k, 'w1337178172', 0, [4.4, 13.11], [0.14, 2.78], bus)
    lane(k, 'w1337178173', 2, [0.75, 5], [-2.78, -0.14], bus)
    for (const [text, s] of [
      ['TRAFFIC', 14.6],
      ['OTHER', 11.9],
    ] as const) {
      const at = westbound(s, 1.45)
      word(text, 2.35, 1.75, (a, b) => line(k, at(a), at(b), 0.11, letters))
    }
    // Arrow to the left
    const at = westbound(8.6, 1.35)
    for (const [a, b] of [
      [
        [0.35, 0],
        [0.35, 1.6],
      ],
      [
        [0.35, 1.6],
        [-0.35, 1.6],
      ],
    ] as [Vec2, Vec2][])
      line(k, at(a), at(b), 0.16, letters)
    decal(k, [at([-0.3, 1.2]), at([-0.3, 2]), at([-0.95, 1.6])], white, letters)
  })
  yield
  terrain(k, () => {
    // Double yellow lines on both sides, clear of the two mouths
    for (const o of [2.52, 2.69]) {
      lane(k, 'w1337178172', 0, [6.4, 13.11], [o, o + 0.08], yellow)
      lane(k, 'w1337178172', 0, [6.8, 13.11], [-o - 0.08, -o], yellow)
      lane(k, 'w143755556', 0, [0, 26.4], [o, o + 0.08], yellow)
      lane(k, 'w143755556', 0, [0, 31.44], [-o - 0.08, -o], yellow)
      lane(k, 'w143755556', 1, [0, 7], [-o - 0.08, -o], yellow)
      for (let i = 0; i < 3; i++) lane(k, 'w1337178173', i, [0, 9], [-o - 0.08, -o], yellow)
    }
    // White lines close round the island and part the cycle lane from the road
    const [l, r] = [mill(20.2, -1.55), mill(22.6, -1.55)]
    for (const [a, b] of [
      [mill(13.8, -1.5), beyond(l, r)(0, -0.5)],
      [mill(13.8, -1.5), beyond(l, r)(0, 0.5)],
      [beyond(l, r)(2.4, -0.5), mill(28.6, -1.4)],
      [beyond(l, r)(2.4, 0.5), mill(28.6, -1.4)],
    ])
      line(k, a, b, 0.12)
    // Hatching between them on the way in
    const tip = mill(13.8, -1.5),
      [near, far] = [beyond(l, r)(0, 0.5), beyond(l, r)(0, -0.5)]
    const part = ([x, z]: Vec2, t: number): Vec2 => [tip[0] + (x - tip[0]) * t, tip[1] + (z - tip[1]) * t]
    for (const t of [0.5, 0.72, 0.94]) line(k, part(near, t), part(far, t - 0.1), 0.12)
    const end = beyond(mill(26.6, -2.32), mill(28, -2.3))
    word('END', 0.8, 1.2, (a, b) => line(k, end(a[1], a[0]), end(b[1], b[0]), 0.08))
  })
  yield
  // Kerbed island with two yellow bollards and a plate for buses and cycles
  rigid(k, walkHeight(...island), () =>
    k.at(island[0], 0, island[1], -0.43, () => {
      k.box(0, 0.03, 0, 2, 0.16, 0.9, 'stone:#b2ada3')
      k.box(0, 0.112, 0, 1.8, 0.012, 0.7, 'pavement:#a9a398')
      for (const x of [-0.7, 0.55]) {
        k.box(x, 0.56, 0, 0.16, 0.9, 0.3, '#e0ab1e')
        k.box(x, 1.03, 0, 0.18, 0.08, 0.32, '#26282a')
        for (const s of [-1, 1])
          k.cyl(x + s * 0.085, 0.76, 0, 0.11, 0.11, 0.012, '#f0efe8', 12, 0, 0, Math.PI / 2)
      }
      k.cyl(0, 1.6, 0, 0.045, 0.045, 3.1, steel, 8)
      k.at(0.05, 2.72, 0, Math.PI / 2, () => busPlate(k, 0.7, 0.86))
    })
  )
  yield
  // The same plate with a camera sign where the bridge begins
  const [x, z]: Vec2 = [1671, 630.2]
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 1.14, () => {
      for (const u of [-0.38, 0.38]) k.cyl(u, 1.6, -0.06, 0.038, 0.038, 3.3, steel, 7)
      k.at(0, 2.75, 0, 0, () => busPlate(k, 0.95, 1.3))
      k.box(0, 1.85, 0.01, 0.62, 0.42, 0.03, '#e9e9e4')
      k.box(-0.04, 1.85, 0.03, 0.3, 0.17, 0.012, '#1b1d1f')
      k.box(0.17, 1.85, 0.03, 0.08, 0.1, 0.012, '#1b1d1f')
    })
  )
  yield
  busGate(k)
}
/** Blue disc for buses and cycles over a white plate, on a grey board. */
function busPlate(k: Kit, w: number, h: number) {
  const r = Math.min(w * 0.36, h * 0.27),
    y = h / 2 - r - 0.08
  k.box(0, 0, -0.02, w, h, 0.03, 'metal:#83888a')
  k.cyl(0, y, 0.005, r + 0.02, r + 0.02, 0.012, '#f0efe8', 20, Math.PI / 2)
  k.cyl(0, y, 0.012, r, r, 0.014, '#1f5fae', 20, Math.PI / 2)
  k.box(0, y + r * 0.38, 0.022, r * 1.1, r * 0.4, 0.008, '#f0efe8')
  k.box(0, y + r * 0.42, 0.027, r * 0.9, r * 0.18, 0.006, '#1f5fae')
  for (const s of [-1, 1]) {
    k.cyl(s * r * 0.36, y - r * 0.36, 0.022, r * 0.22, r * 0.22, 0.008, '#f0efe8', 10, Math.PI / 2)
    k.cyl(s * r * 0.36, y - r * 0.36, 0.026, r * 0.14, r * 0.14, 0.008, '#1f5fae', 10, Math.PI / 2)
  }
  k.box(0, y - r * 0.24, 0.024, r * 0.6, r * 0.07, 0.008, '#f0efe8')
  const foot = -h / 2 + (h - 2 * r - 0.16) / 2
  for (const [text, up] of [
    ['and authorised', 0.065],
    ['vehicles', -0.065],
  ] as const)
    k.sign(0, foot + up * h, 0.004, w * 0.84, h * 0.13, text, '#f0efe8', '#1b1d1f', 0, {
      font: 'Arial,sans-serif',
      height: 0.8,
      border: false,
    })
}
/** Red patch with its words at the foot of the bridge. It follows the deck. */
function busGate(k: Kit) {
  const at = (s: number, r: number, up: number): P3 => {
    const [x, z] = spot('w819481581', s, r)
    return [x, walkHeight(x, z) + up, z]
  }
  const quad = (a: P3, b: P3, c: P3, d: P3, finish: string) => {
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
  absolute(k, () => {
    for (let s = 36; s < 42; s++)
      for (const r of [-2.8, 0])
        quad(at(s, r, 0.008), at(s, r + 2.8, 0.008), at(s + 1, r + 2.8, 0.008), at(s + 1, r, 0.008), bus)
    for (const [text, foot] of [
      ['GATE', 41.6],
      ['BUS', 39.1],
    ] as const)
      word(text, 2.1, 1.7, ([x, y], [u, v]) => {
        const d = Math.hypot(u - x, v - y),
          [p, q] = [((v - y) / d) * 0.055, ((u - x) / d) * 0.055]
        const point = (x: number, y: number) => at(foot - y, 1.4 - x, 0.014)
        quad(point(x - p, y + q), point(x + p, y - q), point(u + p, v - q), point(u - p, v + q), white)
      })
  })
}

/** Raised table of small blocks across Cavendish Road, with its warning triangles. */
function table(k: Kit) {
  terrain(k, () => {
    lane(k, 'w143755555', 1, [11.4, 15.6], [-2.9, 2.9], 'pavers:#e6dcd2')
    const at = beyond([1749.4, 652.6], [1754.4, 635.3])
    for (const r of [-2.2, -1.15]) decal(k, [at(9.4, r), at(11.3, r + 0.38), at(9.4, r + 0.76)])
    for (const r of [2.2, 1.15]) decal(k, [at(17.6, r), at(15.7, r - 0.38), at(17.6, r - 0.76)])
    for (const o of [2.52, 2.69])
      for (const s of [-1, 1])
        lane(k, 'w143755555', 1, [1, 11.3], s > 0 ? [o, o + 0.08] : [-o - 0.08, -o], yellow)
  })
}

/** Paving from the public footway to the walls. */
function* forecourts(k: Kit) {
  // Back of the footway from east to west, with a corner at each bend of the road
  const bends = [60.79, 29.35, 24.67, 18.09, 13.11]
  const back = (from: number, to: number) =>
    [to, ...bends.filter((s) => s > from && s < to), from].map((s) => mill(s, -4.79))
  const west: Vec2 = mill(4.5, -4.79),
    side = beyond(west, [west[0] + 0.432, west[1] - 0.902])
  pave(k, [[1685.9, 620.5], pub(0, 0), pub(5.82, 0), ...back(4.5, 12.73)], -0.005, 'pavement:#b5a79c')
  pave(k, [[1691.3, 609.3], [1685.9, 620.5], west, side(17.4, 0)], -0.005, 'asphalt:#8f8c88')
  yield
  pave(k, [pair(0, 0), pair(9.3, 0), [1699.8, 631.2], ...back(12.73, 22)], -0.005, flag)
  pave(k, [[1699.8, 631.2], [1703.9, 633.2], ...back(22, 27.7)], -0.005, flag)
  pave(k, [[1703.9, 633.2], porch(0, 0), porch(9.84, 0), geldart(0, 0), ...back(27.7, 37.4)], -0.005, flag)
  yield
  pave(k, [geldart(0, 0), geldart(28.71, 0), ...back(37.4, 65.1)], -0.005, flag)
  yield
  // Cavendish Road, where the doors open on to the footway
  const cavendish = beyond([1754.4, 635.3], [1791.2, 492.1])
  pave(k, [cavendish(10.4, -5.45), [1764, 575.6], cavendish(60.2, -4.35), cavendish(10.4, -4.35)], -0.005, flag)
  yield
  // Yard behind the pub
  pave(k, [yard(2.2, 0.1), yard(10.2, 0.1), [1701.6, 602.9], [1697.8, 610]], -0.02, 'pavers:#d9c8bc')
}

const rust = 'brick:#a9989a',
  dark = 'stock:#8d8478',
  cream = 'paintedStock:#dcd2b4'
const finishes: Record<string, string> = {
  pub: 'stock:#a3917f',
  'dark-1': dark,
  'dark-2': dark,
  'cream-1': cream,
  'cream-2': cream,
  'cream-3': cream,
  'terrace-0': rust,
  'terrace-1': 'stock:#f1dcb4',
  'terrace-2': cream,
  'terrace-3': 'stock:#e6d0a8',
  'terrace-4': rust,
  'terrace-5': 'stock:#f1dcb4',
}
function* frontGardens(k: Kit) {
  for (const g of gardens) {
    const [name, , , height, depth] = g,
      walk = wallLine(g),
      finish = finishes[name],
      coping = finish === cream ? cream : 'stone:#b3a698'
    gardenWall(k, walk, height, finish, coping, depth)
    // Square brick piers at both sides of each way in
    const ends = name.startsWith('terrace') || name === 'pub' ? [walk[0], walk[walk.length - 1]] : []
    for (const [x, z] of ends)
      if (name === 'pub' || length([x, z], geldart(0, 0)) > 0.4)
        terrain(k, () =>
          k.at(x, 0, z, -0.46, () =>
            k.box(0, height / 2, 0, 0.36, height + 0.34, 0.36, name === 'pub' ? finish : rust)
          )
        )
    yield
  }
  terrain(k, () => {
    // Iron gates of 141 and 143, standing open
    for (const s of [2.05, 5.5])
      k.at(...([porch(s, 1.9)[0], 0, porch(s, 1.9)[1]] as P3), -0.464 + Math.PI / 2 - 0.2, () => {
        for (const y of [0.12, 0.82]) k.box(0.45, y, 0, 0.9, 0.03, 0.025, black)
        for (let i = 0; i < 8; i++) k.box(0.04 + i * 0.117, 0.47, 0, 0.018, 0.74, 0.018, black)
      })
    // Timber gate of the passage before the terrace
    const [a, b] = [porch(9.84, 0), geldart(0, 0)]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 0.95, -0.05, length(a, b), 1.94, 0.05, 'matte:#6b5a45')
      for (const y of [0.35, 1.6]) k.box(0, y, -0.01, length(a, b) - 0.1, 0.12, 0.04, 'matte:#5e4f3d')
    })
    for (const [s, out, tint] of bins) {
      const [x, z] = geldart(s, out)
      wheeled(k, x, z, tint, -0.462 + (s % 1) * 0.12)
    }
  })
  yield
  // Shrubs beside the pub, and a few pots
  for (const [s, out, size] of [
    [2.3, 1.05, 2.3],
    [3.6, 1.15, 1.9],
    [7.6, 1, 0.9],
  ]) {
    const [x, z] = pair(s, out)
    shrub(k, x, z, size, size > 1 ? '#5b7a48' : '#6f8a4c')
  }
}

/** Resin surface, beds, benches and the letter. */
function* romseyCorner(k: Kit) {
  const resin = 'aggregate:#c4a67f'
  const edge = beyond([1745.1, 651.4], [1750.1, 634.1])
  pave(
    k,
    [
      [1740.1, 649.1],
      mill(65.1, -4.79),
      // Where the backs of both footways meet
      [1744.39, 654.22],
      edge(17.6, 0.1),
      [1746.3, 633.2],
      [1746.4, 637],
      [1743.5, 642.5],
    ],
    -0.005,
    resin
  )
  yield
  const [low, rear, silver] = beds
  for (const bed of beds) {
    pave(k, bed, 0.004, 'aggregate:#6b5a48')
    along(k, [...bed, bed[0]], 3, (size) => k.box(0, 0.02, 0, size + 0.1, 0.2, 0.1, 'portland:#c9c5b9'))
    yield
  }
  const inside = ([a, b, c, d]: Vec2[], u: number, v: number): Vec2 =>
    [0, 1].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v) as Vec2
  for (let i = 0; i < 9; i++) {
    const [x, z] = inside(low, 0.3 + (i % 2) * 0.42, (i + 0.5) / 9)
    if (Math.hypot(x - lamps.grey[0], z - lamps.grey[1]) > 0.35)
      shrub(k, x, z, 0.42 + (i % 3) * 0.08, ['#6d7f4a', '#7f8a58', '#5f7445'][i % 3])
    if (i % 3 === 2) yield
  }
  for (let i = 0; i < 6; i++) {
    const [x, z] = inside(rear, 0.5, (i + 0.5) / 6)
    shrub(k, x, z, 0.5 + (i % 2) * 0.25, i % 2 ? '#56703f' : '#74854f')
  }
  yield
  for (let i = 0; i < 12; i++) {
    const [x, z] = inside(silver, 0.16 + (i % 3) * 0.34, (Math.floor(i / 3) + 0.5) / 4)
    rigid(k, k.ground(x, z), () =>
      clump(k, [x, 0, z], 0.75 + (i % 4) * 0.07, 0.75, '#aebcb0', { seed: i, cards: 16 })
    )
  }
  // Evergreens at the foot of the gable
  for (const [s, out, size] of [
    [0.7, 0.55, 1.2],
    [1.95, 0.5, 1],
    [4.5, 0.35, 0.6],
    [6.5, 0.5, 0.95],
  ]) {
    const [x, z] = plaza(s, out)
    shrub(k, x, z, size, '#4b6540')
  }
  yield
  const [x, z] = letter
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, facing, () => romseyR(k)))
  terrain(k, () => k.at(x, 0, z, facing, () => k.cyl(0.2, 0.004, 1.02, 0.11, 0.11, 0.012, 'metal:#5d6163', 12)))
  yield
  for (const [[x, z], yaw] of benches)
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, yaw, () => {
        const oak = 'matte:#84664c'
        for (const v of [-0.15, 0, 0.15]) k.box(0, 0.42, v, 1.8, 0.07, 0.14, oak)
        k.box(0, 0.35, 0, 1.6, 0.08, 0.3, 'matte:#6a523d')
        for (const u of [-0.75, -0.25, 0.25, 0.75]) k.box(u, 0.15, 0, 0.12, 0.34, 0.36, oak)
      })
    )
  terrain(k, () => {
    for (const [x, z] of stands) k.at(x, 0, z, facing, () => cycleStand(k, 0, 0))
    for (const s of [0.35, 1.15]) {
      const [x, z] = beyond([1749.3, 635.9], [1749.7, 634.7])(s, 0)
      k.at(x, 0, z, 1.26, () => cycleStand(k, 0, 0))
    }
    // Old yard wall in patched brick
    along(
      k,
      [
        [1746.4, 637],
        [1743.5, 642.5],
      ],
      1.24,
      (size, i) => {
        const patchy = ['stock:#efd9b0', 'stock:#e2b494', 'stock:#d9c39c', 'stock:#e8cfa6', 'brick:#b8a298']
        k.box(0, 0.8, 0, size + 0.005, 2.1, 0.3, patchy[i % 5])
        k.box(0, 1.88, 0, size + 0.005, 0.09, 0.36, 'stone:#a89d8c')
      }
    )
    // Zone and lorry signs behind the kerb
    k.at(1744.2, 0, 650.9, 2.35, () => {
      k.cyl(0, 1.45, 0, 0.04, 0.04, 3, steel, 8)
      k.box(0, 2.6, 0.05, 0.56, 0.74, 0.02, '#ecebe4')
      k.cyl(0, 2.7, 0.064, 0.24, 0.24, 0.01, '#b3262b', 18, Math.PI / 2)
      k.cyl(0, 2.7, 0.07, 0.19, 0.19, 0.01, '#ecebe4', 18, Math.PI / 2)
      k.sign(0, 2.7, 0.077, 0.26, 0.2, '20', 'transparent', '#1b1d1f', 0, {
        font: 'Arial,sans-serif',
        height: 0.9,
        border: false,
      })
      k.sign(0, 2.34, 0.062, 0.46, 0.12, 'ZONE', '#ecebe4', '#1b1d1f', 0, {
        font: 'Arial,sans-serif',
        height: 0.85,
        border: false,
      })
    })
  })
  boardFence(
    k,
    [
      [1746.4, 636.8],
      [1746.3, 633.3],
    ],
    1.8,
    '#5b5146'
  )
  boardFence(
    k,
    [
      [1697.8, 610],
      [1701.4, 603.2],
    ],
    1.8
  )
  yield
  lampColumn(k, ...lamps.grey, 1.28)
  swanLamp(k, lamps.black, -0.433)
  terrain(k, () =>
    k.at(...([lamps.black[0], 0, lamps.black[1]] as P3), Math.PI / 2 - 0.43, () => {
      k.cyl(0, 2.9, 0.09, 0.19, 0.19, 0.012, '#b3262b', 16, Math.PI / 2)
      k.cyl(0, 2.9, 0.097, 0.145, 0.145, 0.012, '#ecebe4', 16, Math.PI / 2)
    })
  )
}

const place: Place = {
  homes: geldartHomes,
  *paint(k) {
    yield* forecourts(k)
    yield
    yield* crossroads(k)
    yield
    table(k)
    yield
    yield* frontGardens(k)
    yield
    yield* romseyCorner(k)
  },
}
export default place
