import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'

// Pantiled roof of the World Conservation Monitoring Centre. S runs south
// along the west wall from its north corner and T runs east towards the
// court. Pitches, ridges and hips come from 1 m lidar. The outline follows
// the mapped walls. Rooflights and the glazed panel are measured from the
// court photograph of 26 October 2000.
export const at = (s: number, t: number, y: number): P3 => [-s, y, t]
type Slope = (u: number, v: number, lift: number) => P3
type Bound = (u: number) => number

const tiles = ['#f29a68', '#e88e5e', '#fba574', '#dd8356'].map((tint) => 'slate:' + tint)
const clay = 'slate:#e0855c',
  board = 'matte:#43332c',
  gutter = 'metal:#2e302d',
  flashing = 'metal:#c9cdcd'
const pitch = 0.77,
  top = 10.6,
  crest = 6.7,
  north = 4.7,
  south = 35.6

/** Height of the four main slopes, all of one pitch. */
export const mainRoof = (s: number, t: number) =>
  top - pitch * Math.max(0, Math.abs(t - crest), north - s, s - south)

// The wing has a steeper north slope, a hip over its first-floor bay and
// lower tiled aisles on both sides.
const wing = { crest: 31.2, top: 7.5, end: 21.4, eaves: 23.8 }
export const wingRoof = (s: number) =>
  wing.top - (s < wing.crest ? 0.78 * (wing.crest - s) : 0.7 * (s - wing.crest))

const east: Slope = (s, t, lift) => at(s, t, top - pitch * (t - crest) + lift)
const west: Slope = (s, t, lift) => at(s, t, top - pitch * (crest - t) + lift)
const northern: Slope = (t, s, lift) => at(s, t, top - pitch * (north - s) + lift)
const southern: Slope = (t, s, lift) => at(s, t, top - pitch * (s - south) + lift)
const across: Slope = (t, s, lift) => at(s, t, wingRoof(s) + lift)

/** Turn a planar face towards a direction before drawing it. */
export function facing(k: Kit, ring: P3[], finish: string, toward: P3) {
  const n = [0, 0, 0]
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    for (let j = 0; j < 3; j++) n[j] += p[(j + 1) % 3] * q[(j + 2) % 3] - p[(j + 2) % 3] * q[(j + 1) % 3]
  })
  sheet(k, n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0 ? ring.slice().reverse() : ring, finish)
}

// Alternate low and high lines give the roof its rolls. Each roll is about
// 36 cm wide, a little over the real size, so that it does not shimmer. Rows
// stay shorter than the slate scan, which shows a line where it repeats.
function pantiles(k: Kit, slope: Slope, stops: number[], hi: Bound, lo: Bound) {
  let n = 0
  stops.slice(1).forEach((end, i) => {
    const start = stops[i],
      cells = 2 * Math.max(1, Math.round((end - start) / 0.36))
    for (let j = 0; j < cells; j++, n++) {
      // Stay just inside each stop. A bound may change there.
      const u = [j, j + 1].map((c) => start + (end - start) * Math.min(1 - 1e-6, Math.max(1e-6, c / cells)))
      const reach = Math.max(...u.map((x) => Math.abs(lo(x) - hi(x)))),
        rows = Math.max(1, Math.ceil(reach / 2.2)),
        way = Math.sign(lo((start + end) / 2) - hi((start + end) / 2))
      for (let row = 0; row < rows; row++) {
        const point = (side: number, r: number) => {
          const v = hi(u[side]) + ((lo(u[side]) - hi(u[side])) * r) / rows
          const p = slope(u[side], v, (j + side) % 2 ? 0.035 : 0)
          return { p, uv: [u[side], 2.9 - ((v - hi(u[side])) * way - (row * reach) / rows) * 1.26] as Vec2 }
        }
        const [a, b, c, d] = [point(0, row), point(0, row + 1), point(1, row + 1), point(1, row)]
        const finish = tiles[((n >> 1) * 7 + row * 5 + ((n >> 2) % 3)) % tiles.length]
        for (const face of [
          [a, b, c],
          [a, c, d],
        ]) {
          const [p, q, r] = face.map((v) => v.p)
          const e = [q[0] - p[0], q[2] - p[2]],
            f = [r[0] - p[0], r[2] - p[2]]
          const area = e[1] * f[0] - e[0] * f[1]
          if (Math.abs(area) < 1e-5) continue
          const [x, y, z] = area > 0 ? face : [face[0], face[2], face[1]]
          k.tri(x.p, y.p, z.p, finish, [x.uv, y.uv, z.uv])
        }
      }
    }
  })
}

/** Board and soffit under one edge, from the tiles back to the wall. */
function edge(k: Kit, p: P3, q: P3, out: Vec2, over: number, drain = false) {
  const down = ([x, y, z]: P3, back = 0): P3 => [x - out[0] * back, y - 0.17, z - out[1] * back]
  facing(k, [p, q, down(q), down(p)], board, [out[0], 0, out[1]])
  facing(k, [down(p), down(q), down(q, over), down(p, over)], board, [0, -1, 0])
  if (!drain) return
  const [x, z] = [out[0] * 0.05, out[1] * 0.05]
  k.rod(p[0] + x, p[1] - 0.05, p[2] + z, q[0] + x, q[1] - 0.05, q[2] + z, 0.065, gutter, 6)
}

function ridge(k: Kit, a: P3, b: P3) {
  k.rod(a[0], a[1] + 0.02, a[2], b[0], b[1] + 0.02, b[2], 0.12, clay, 6)
}

function rooflight(k: Kit, x: number, y: number, z: number, w = 1.2, d = 1.7) {
  const tilt = Math.atan(pitch)
  k.box(x, y + 0.05, z, w, 0.14, d, 'metal:#4a4640', tilt)
  k.box(x, y + 0.1, z, w - 0.16, 0.08, d - 0.18, 'enamel:#3b4c5e', tilt)
}

function finial(k: Kit, s: number, t: number, y: number) {
  const [x, , z] = at(s, t, 0)
  k.cyl(x, y + 0.25, z, 0.05, 0.11, 0.4, clay, 8)
  k.rod(x, y + 0.4, z, x, y + 1.05, z, 0.02, gutter, 5)
  k.box(x, y + 0.9, z, 0.26, 0.04, 0.04, gutter)
}

function mainSlopes(k: Kit) {
  const hip = (u: number) => crest + Math.max(0, north - u, u - south)
  pantiles(k, east, [-5.7, north, 8], hip, () => 17.1)
  pantiles(k, east, [8, south, 42.65], hip, () => 13.75)
  pantiles(
    k,
    west,
    [-0.35, north, south, 42.65],
    (s) => 2 * crest - hip(s),
    () => -0.35
  )
  const head = (t: number) => north - Math.abs(t - crest)
  pantiles(k, northern, [1.25, 6.4], head, () => -3.45)
  pantiles(k, northern, [6.4, crest, 17.1], head, () => -5.7)
  const foot = (t: number) => south + Math.abs(t - crest)
  pantiles(k, southern, [-0.35, 0.4, crest, 13, 13.75], foot, (t) => (t < 0.4 || t > 13 ? 42.65 : 45.8))

  const p = (s: number, t: number) => at(s, t, mainRoof(s, t))
  // Eaves in turn: the low east side, court, south end, west and north.
  edge(k, p(-5.7, 17.1), p(8, 17.1), [0, 1], 0.2, true)
  edge(k, p(8, 13.75), p(8, 17.1), [-1, 0], 0.3)
  edge(k, p(8, 13.75), p(28.2, 13.75), [0, 1], 0.4, true)
  edge(k, p(34.5, 13.75), p(42.65, 13.75), [0, 1], 0.4, true)
  edge(k, p(42.65, 13), p(42.65, 13.75), [-1, 0], 0.5, true)
  edge(k, p(42.65, 13), p(45.8, 13), [0, 1], 0.35)
  edge(k, p(45.8, 0.4), p(45.8, 13), [-1, 0], 0.4, true)
  edge(k, p(42.65, 0.4), p(45.8, 0.4), [0, -1], 0.35)
  edge(k, p(42.65, -0.35), p(42.65, 0.4), [-1, 0], 0.4, true)
  edge(k, p(-0.35, -0.35), p(42.65, -0.35), [0, -1], 0.4, true)
  edge(k, p(-0.35, -0.35), p(-0.35, 1.65), [1, 0], 0.4)
  edge(k, p(-0.75, 1.25), p(-3.45, 1.25), [0, -1], 0.4)
  edge(k, p(-3.45, 1.25), p(-3.45, 6.4), [1, 0], 0.4, true)
  edge(k, p(-3.45, 6.4), p(-5.7, 6.4), [0, -1], 0.4)
  edge(k, p(-5.7, 6.4), p(-5.7, 17.1), [1, 0], 0.65, true)
  const [a, b] = [p(north, crest), p(south, crest)]
  ridge(k, a, b)
  ridge(k, a, p(-5.7, 17.1))
  ridge(k, a, p(-0.75, 1.25))
  ridge(k, b, p(42.65, -0.35))
  ridge(k, b, p(42.65, 13.75))
  finial(k, north, crest, top)
  finial(k, south, crest, top)
  k.cyl(-34.2, top + 0.3, crest, 0.16, 0.2, 0.4, flashing, 10)
}

function wingSlopes(k: Kit) {
  const { crest: c, end, eaves } = wing
  // The valley follows equal heights on this slope and the main one.
  const valley = (t: number) => {
    const fall = wing.top - (top - pitch * (t - crest))
    return [c - fall / 0.78, c + fall / 0.7]
  }
  const start = crest + (top - wing.top) / pitch
  const hip = (side: number) => (t: number) => c + side * Math.max(0, (t - end) / (eaves - end))
  pantiles(k, across, [start, 13.7, end, eaves], hip(-2.9), (t) => (t < 13.7 ? valley(t)[0] : 28.3))
  pantiles(k, across, [start, 13.7, end, eaves], hip(3.2), (t) => (t < 13.7 ? valley(t)[1] : 34.4))
  pantiles(
    k,
    across,
    [13.42, 20.25, eaves],
    (t) => Math.min(28.3, 48.55 - t),
    () => 24.75
  )
  pantiles(
    k,
    across,
    [13.42, 16.65],
    () => 34.4,
    () => 35.85
  )
  pantiles(
    k,
    across,
    [16.65, 19.3, eaves],
    (t) => Math.max(34.4, 15.1 + t),
    () => 38.9
  )
  const front: Slope = (s, t, lift) => at(s, t, wing.top - 0.933 * (t - end) + lift)
  pantiles(
    k,
    front,
    [28.3, c, 34.4],
    (s) => end + 2.4 * (s < c ? (c - s) / 2.9 : (s - c) / 3.2),
    () => eaves
  )
  const aisle =
    (foot: number, rise: number): Slope =>
    (s, t, lift) =>
      at(s, t, wingRoof(foot) + rise * (eaves - t) + lift)
  pantiles(
    k,
    aisle(24.75, 0.78),
    [24.75, 28.3, 28.7],
    (s) => Math.max(20.25, 48.55 - s),
    () => eaves
  )
  pantiles(
    k,
    aisle(38.9, 0.7),
    [33.9, 34.4, 38.9],
    (s) => Math.max(19.3, s - 15.1),
    () => eaves
  )

  const p = (s: number, t: number) => at(s, t, wingRoof(s))
  edge(k, p(24.75, 13.42), p(24.75, eaves), [1, 0], 0.4, true)
  edge(k, p(24.75, eaves), at(28.7, eaves, wingRoof(24.75)), [0, 1], 0.35, true)
  edge(k, p(28.3, 20.25), p(28.3, eaves), [1, 0], 0.45, true)
  edge(k, p(28.3, eaves), p(34.4, eaves), [0, 1], 0.35, true)
  edge(k, p(34.4, 19.3), p(34.4, eaves), [-1, 0], 0.55, true)
  edge(k, at(33.9, eaves, wingRoof(38.9)), p(38.9, eaves), [0, 1], 0.35, true)
  edge(k, p(38.9, 16.65), p(38.9, eaves), [-1, 0], 0.4, true)
  edge(k, p(35.85, 16.65), p(38.9, 16.65), [0, -1], 0.35)
  edge(k, p(35.85, 13.42), p(35.85, 16.65), [-1, 0], 0.4, true)
  ridge(k, p(c, start), p(c, end))
  for (const [s, t, S] of [
    [28.3, 20.25, 24.75],
    [34.4, 19.3, 38.9],
  ]) {
    ridge(k, p(c, end), p(s, eaves))
    ridge(k, p(s, t), p(S, eaves))
  }
  // Weathervane above the hip.
  const [x, y, z] = p(c, end)
  k.rod(x, y, z, x, y + 1.75, z, 0.025, gutter, 5)
  k.box(x, y + 0.95, z, 0.75, 0.03, 0.03, gutter)
  k.box(x, y + 0.95, z, 0.03, 0.03, 0.75, gutter)
  k.box(x + 0.05, y + 1.45, z, 0.6, 0.16, 0.02, gutter)
  // Glass fills the valley, with a second pane lower down the slope.
  const lifted = (s: number, t: number) => at(s, t, wingRoof(s) + 0.09)
  facing(
    k,
    [lifted(30.9, 11.6), lifted(30.9, 13.6), lifted(29, 13.6), lifted(29.4, 12.9)],
    'enamel:#2b3a4c',
    [0, 1, 0]
  )
  facing(
    k,
    [lifted(28.2, 14.2), lifted(28.2, 16.1), lifted(26.8, 16.1), lifted(26.8, 14.2)],
    'enamel:#38444e',
    [0, 1, 0]
  )

  // The low store at the south has its own small roof.
  const store = 21.9,
    low: Slope = (s, t, lift) => at(s, t, 3.2 - 0.5 * Math.abs(t - store) + lift)
  const span = (s: number) => (s < 38.9 ? (s - 37.4) * 1.37 : 2.05)
  const back = (s: number) => Math.max(0, s - 41.5)
  for (const side of [-1, 1])
    pantiles(
      k,
      low,
      [37.4, 38.9, 41.5, 43.55],
      (s) => store + side * back(s),
      (s) => store + side * span(s)
    )
  const tail: Slope = (t, s, lift) => at(s, t, 3.2 - 0.5 * (s - 41.5) + lift)
  pantiles(
    k,
    tail,
    [19.85, store, 23.95],
    (t) => 41.5 + Math.abs(t - store),
    () => 43.55
  )
  const q = (s: number, t: number) => at(s, t, 2.175)
  edge(k, q(38.9, 23.95), q(43.55, 23.95), [0, 1], 0.4, true)
  edge(k, q(43.55, 19.85), q(43.55, 23.95), [-1, 0], 0.4, true)
  edge(k, q(38.9, 19.85), q(43.55, 19.85), [0, -1], 0.4, true)
  const end3 = at(41.5, store, 3.2)
  ridge(k, at(37.4, store, 3.2), end3)
  for (const t of [19.85, 23.95]) ridge(k, end3, q(43.55, t))
}

function openings(k: Kit) {
  for (const s of [26.2, 20.4, 14.5, 9.2, 5.5]) rooflight(k, -s, top - pitch * 3.5, crest + 3.5)
  // Two lights edge-on in the photograph, high on the north slope.
  k.at(0, 0, 0, Math.PI / 2, () => {
    for (const [s, t] of [
      [1.6, 6.9],
      [-0.9, 9.4],
    ])
      rooflight(k, -t, top - pitch * (north - s), -s)
  })
  // Patent glazing lies in the low slope between white flashings.
  const [a, b] = [3.3, -1.1]
  const pane = (s: number, t: number, lift: number) => at(s, t, mainRoof(crest, t) + lift)
  facing(
    k,
    [pane(a, 13.1, 0.11), pane(a, 15.2, 0.11), pane(b, 15.2, 0.11), pane(b, 13.1, 0.11)],
    'enamel:#1d2a3c',
    [0, 1, 0]
  )
  for (const t of [13.05, 15.25])
    k.box(-(a + b) / 2, mainRoof(crest, t) + 0.06, t, a - b + 0.3, 0.14, 0.2, flashing, Math.atan(pitch))
  for (let i = 0; i <= 5; i++) {
    const s = a + ((b - a) * i) / 5,
      [x, y, z] = pane(s, 13.1, 0.12),
      [X, Y, Z] = pane(s, 15.2, 0.12)
    k.rod(x, y, z, X, Y, Z, 0.035, gutter, 4)
  }
  // A small gable stands on the low slope above its doorway.
  const [s, t] = [5.5, 16.4],
    foot = mainRoof(crest, t),
    rise = 0.86,
    peak = at(s, t, foot + rise),
    tip = at(s, t - rise / pitch, foot + rise)
  facing(k, [at(s + 0.8, t, foot), at(s - 0.8, t, foot), peak], 'glass:#2c3236', [0, 0, 1])
  for (const side of [-1, 1]) {
    facing(k, [at(s + side * 0.8, t, foot), peak, tip], tiles[0], [-side, 1, 0])
    const [x, y, z] = at(s + side * 0.86, t + 0.03, foot - 0.04)
    k.rod(x, y, z, peak[0], peak[1], z, 0.05, board, 5)
  }
  // Louvred plant box behind the ridge, seen only by the lidar.
  k.box(-30.5, 9.2, 4.6, 2.6, 2.2, 2.2, 'metal:#4b4d4b')
  for (let i = 0; i < 5; i++) k.box(-30.5, 8.75 + i * 0.32, 3.47, 2.3, 0.08, 0.06, 'metal:#7b7d79')
}

export function wcmcRoof(k: Kit) {
  mainSlopes(k)
  wingSlopes(k)
  openings(k)
}
