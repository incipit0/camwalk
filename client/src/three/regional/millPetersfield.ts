import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { millUV } from './shopPaving'
import { busStops, cemeteryEntrance, junctionFurniture, lime, signals } from './millFixtures'

// Distance along Mill Road from Guest Road. Carry the original way mitres
// through the bend, including the separate cycle entrance to Mackenzie Road.
// The 5.9 m road width stays constant. The mapped centreline alone would
// leave only 41 cm between the north kerb and the end wall of Nos 35–39.
// Shift towards the deeper shop forecourts, then back north outside No. 54.
// The intermediate offsets and the extents of hardstanding are estimates.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=11
// https://www.zoopla.co.uk/to-rent/details/65290219/
const guest: Vec2 = [1128.6, 299],
  mackenzie: Vec2 = [1181.4, 329.9],
  emery: Vec2 = [1227.8, 361.8]
const bend = length(guest, mackenzie),
  turn = bend + length(mackenzie, emery)
const offsets = [
  [10.1, 0],
  [23, 0.43],
  [36, 0.77],
  [54, 1.47],
  [58, 1.21],
  [69, 0],
  [100, 0],
  [111, -0.36],
  [117.5, -0.61],
  [126, -0.32],
  [132.5, 0],
]
function millShift(s: number) {
  for (let i = 1; i < offsets.length; i++) {
    const [start, a] = offsets[i - 1],
      [end, b] = offsets[i]
    if (s >= start && s <= end) return a + ((b - a) * (s - start)) / (end - start)
  }
  return 0
}

type Point = [number, number, number]
type Sample = (t: number, r: number, y: number) => Point
const grey = 'flags:#c7c0b4',
  yellow = 'marking:#d2ad55',
  white = 'marking:#e1dfce'

// Main puffin crossing at n1483527226. No central island. The painted
// limits, drain pitch and dropped kerb heights are visual estimates.
const crossing = 75.7
export function petersfieldStreet(k: Kit, a: Vec2, b: Vec2, half: number, sample: Sample) {
  const start =
    length(a, guest) < 0.01 ? 0 : length(a, mackenzie) < 0.01 ? bend : length(a, emery) < 0.01 ? turn : -1
  if (start < 0) return
  const size = length(a, b)
  const at = (s: number, r: number, y: number) => sample((s - start) / size, r + millShift(s), y)

  function band(from: number, to: number, l: number, r: number, y: number, tint: string) {
    const low = Math.max(from, start),
      high = Math.min(to, start + size)
    if (high - low < 0.0001) return
    // Split the long runs at each change of bearing, so short kerbstones
    // meet the longer slab and asphalt edges with the same ground UVs.
    function strip(x: number, u: number) {
      const p = at(x, l, y),
        q = at(x, r, y),
        v = at(u, r, y),
        w = at(u, l, y)
      const uv = ([X, , Z]: Point) => millUV(X, Z)
      k.tri(p, q, v, tint, [uv(p), uv(q), uv(v)])
      k.tri(p, v, w, tint, [uv(p), uv(v), uv(w)])
    }
    let x = low
    for (const [s] of offsets)
      if (s > low && s < high) {
        strip(x, s)
        x = s
      }
    strip(x, high)
  }
  band(10.1, 132.5, -half, half, 0.001, 'asphalt:#aaa8a2')
  function pavement(side: number, from: number, to: number, outer: number) {
    const south = side > 0
    function course(x: number, u: number, l: number, r: number, y: number, tint: string) {
      band(x, u, south ? l : -r, south ? r : -l, y, tint)
    }
    // Slabs extend a little under the facades, including the steps in the
    // wall at 34/36A and the recessed No. 48. The side streets stay open.
    course(from, to, half, outer, 0.014, south && to < 62 ? 'york:#dbccb6' : grey)
    course(from, to, half - 0.015, half + 0.192, 0.017, 'grate:#756f62')
    const count = Math.ceil((to - from) / 0.916)
    for (let i = 0; i < count; i++) {
      const x = from + (i * (to - from)) / count,
        u = from + ((i + 1) * (to - from)) / count
      const drop = Math.abs((x + u) / 2 - crossing) < 1.52
      course(x, u - 0.012, half, half + 0.179, drop ? 0.018 : 0.032, i % 4 ? 'flags:#b5aca1' : 'flags:#c6bdb0')
    }
    for (const [x, u] of [
      [10.1, 19],
      [40, 69],
      [83, 132.5],
    ]) {
      const left = Math.max(x, from),
        right = Math.min(u, to)
      course(left, right, half - 0.218, half - 0.147, 0.006, yellow)
      if (x === 40 || !south) course(left, right, half - 0.359, half - 0.288, 0.006, yellow)
    }
    for (const x of [16.4, 43.67, 56.91, 71.55, 81.54, 94.88, 109.39, 129.02]) {
      if (x < from || x + 0.48 > to) continue
      course(x, x + 0.477, half - 0.375, half, 0.009, 'metal:#504d48')
      course(x + 0.04, x + 0.437, half - 0.335, half - 0.043, 0.012, 'grate:#72726e')
    }
  }
  pavement(-1, 10.1, 58.38, 6.99)
  pavement(1, 10.1, 60.86, 10.04)
  pavement(-1, 68.73, 84.31, 6.34)
  pavement(1, 68.56, 109.28, 8.19)
  pavement(-1, 89.05, 113.74, 7.51)
  pavement(1, 109.28, 132.5, 5.95)
  pavement(-1, 121.05, 132.5, 7.25)

  // The narrow gap between Nos 50 and 52 leads back to a shared yard.
  // Stop the paved strip at the first rear wall.
  band(110.82, 112.17, 5.71, 13.42, 0.012, 'flags:#acaaa0')
  for (const side of [-1, 1]) {
    const paint = (x: number, u: number, l: number, r: number, h: number, finish: string) =>
      band(x, u, side > 0 ? l : -r, side > 0 ? r : -l, h, finish)
    paint(crossing - 1.34, crossing + 1.34, half + 0.2, half + 1.405, 0.021, 'tactile:#c68c78')
    paint(crossing + side * 3.34 - 0.113, crossing + side * 3.34 + 0.113, 0.08, half - 0.1, 0.008, white)
    for (let i = 0; i < 8; i++) {
      const x = 20 + i * 2.5
      paint(x, x + 1.192, 0.49, 0.588, 0.007, yellow)
    }
    for (const x of [19.17, 39.83]) paint(x, x + 0.114, 0.49, half - 0.11, 0.007, yellow)
    paint(19.17, 39.93, half - 0.235, half - 0.104, 0.007, yellow)
    // Condensed BUS STOP stencil. Reverse the reading direction with the
    // lane. Each stroke follows the changing offset of its own bay.
    if (start !== 0) continue
    const stencil = {
      B: '0006 0020 0323 0626 2026',
      U: '0006 0626 2026',
      S: '0020 0003 0323 2326 0626',
      T: '0020 1016',
      O: '0020 0006 0626 2026',
      P: '0006 0020 0323 2023',
    }
    for (const word of ['BUS', 'STOP']) {
      const origin = 29.52 + (word === 'BUS' ? -1 : 1) * side
      for (const [index, char] of [...word].entries()) {
        const l = 1.648 + ((word.length - 1) / 2 - index) * 0.497
        for (const stroke of stencil[char as keyof typeof stencil].split(' ')) {
          const [u, v, x, z] = [...stroke].map(Number)
          const a = origin + side * (v - 3) * 0.247,
            b = origin + side * (z - 3) * 0.247
          paint(
            Math.min(a, b) - 0.047,
            Math.max(a, b) + 0.047,
            l + (1 - x) * 0.152 - 0.044,
            l + (1 - u) * 0.152 + 0.044,
            0.009,
            yellow
          )
        }
      }
    }
  }
  for (const x of [crossing - 1.365, crossing + 1.365])
    for (let i = -5; i <= 5; i++) band(x - 0.055, x + 0.055, i * 0.497 - 0.055, i * 0.497 + 0.055, 0.007, white)
  // Dark brick courses at the entrance between 28 and 30.
  for (const x of [10.22, 11.08]) band(x, x + 0.106, half + 0.193, 8.46, 0.019, 'pavers:#87786d')
  if (start === 0) k.at(a[0], 0, a[1], yawOf(a, b), () => busStops(k))
  if (start === bend)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      corners(k)
      junctionFurniture(k)
      signals(k, crossing - bend)
      cemeteryEntrance(k)
    })
}

// The centre of w3987082 is a clear public path. The limes are pollarded
// and set back from the gates. Spacing is estimated, as are the rail heights.
// https://millroadcemetery.org.uk/how-to-get-here/
// https://historicengland.org.uk/listing/the-list/list-entry/1001561
export function cemeteryDrive(k: Kit, a: Vec2, b: Vec2) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) lime(k, 9.4 + i * 7.86 + s * 0.63, s * 2.48, 119 + i * 13 + s)
      k.box(27, 0.211, s * 2.098, 49, 0.526, 0.19, 'stock:#b6a381')
      k.box(27, 0.491, s * 2.098, 49, 0.082, 0.223, 'stone:#b7ac96')
      for (let i = 0; i <= 28; i++)
        k.cyl(2.5 + i * 1.75, 0.842, s * 2.098, 0.028, 0.033, 0.779, 'metal:#38423e', 6)
      for (const y of [0.712, 1.14]) k.box(27, y, s * 2.098, 49, 0.033, 0.04, 'metal:#38423e')
    }
  })
}

// In the local frame of the Mackenzie–Emery span, each row has the distance
// across Mill Road and the two limits along it. Tuck the infill just under
// the main paving. The tapered entrances follow the buildings, including
// the angled windows on the Covent Garden side of the former cinema.
type Row = [number, number, number]
function corners(k: Kit) {
  function fan(rows: Row[], tint = grey, y = 0.011) {
    for (let i = 1; i < rows.length; i++) {
      const [z, l, r] = rows[i - 1],
        [v, a, b] = rows[i]
      k.tri([l, y, z], [a, y, v], [b, y, v], tint)
      k.tri([b, y, v], [r, y, z], [l, y, z], tint)
    }
  }
  // West and east footways of Covent Garden (w4235421). The one-way
  // mouth tightens past the splay at the Co-op cash machine.
  fan(
    [
      [3.64, -1.72, -0.28],
      [5, -1.72, 0.799],
      [14.53, -1.72, 1.644],
      [24.53, -0.36, 3.523],
    ],
    'york:#dbccb6'
  )
  fan([
    [3.09, 7.82, 9.2],
    [5, 6.537, 9.2],
    [8, 6.1, 10.86],
    [11.1, 5.48, 9.46],
    [14.53, 5.122, 7.02],
    [24.53, 6.576, 8.63],
  ])
  // Mackenzie Road (w1292936825) and the separate cycle access
  // (w1395707398). Keep the split path clear on both sides of the island.
  fan([
    [-15.8, -8.14, -0.411],
    [-7, -8.14, 0.019],
    [-3.18, -8.14, -0.674],
    [-2.24, -8.14, -2.61],
  ])
  // The mapped cycle ribbon and the kerb diverge at the wedge. Back
  // the entire opening, including the slivers between the two ways.
  fan(
    [
      [-14.48, -0.389, 3.592],
      [-7, -0.538, 2.539],
      [-3.18, -0.953, 1.893],
      [-2.24, -2.65, 1.859],
    ],
    'setts:#beb5a8',
    0.004
  )
  fan([
    [-15.04, 6.309, 9.42],
    [-6.12, 6.65, 9.42],
    [-4.13, 6.423, 9.42],
    [-2.94, 7.79, 9.42],
  ])
  for (const x of [3.38, 4.17, 4.96, 5.75]) {
    for (const z of [-3.37, -3.11])
      fan(
        [
          [z, x, x + 0.46],
          [z + 0.131, x, x + 0.46],
        ],
        white,
        0.012
      )
  }
  // Keep a continuous verge from the shop corners to the two rails and
  // stop it where the planted path begins, beyond the bicycle stands.
  fan([
    [-7.61, 19.12, 23.06],
    [-4.28, 19.12, 23.42],
    [-2.95, 19.12, 23.16],
  ])
  fan([
    [-7.61, 26.66, 29.62],
    [-4.28, 27.04, 29.62],
    [-2.95, 27.988, 29.62],
  ])
  // The end wall at Nos 45–53 stops close to Emery Street (w3987077).
  fan([
    [-18.76, 52.47, 53.51],
    [-5.06, 52.47, 53.96],
    [-3.45, 52.47, 52.97],
  ])
  fan([
    [-18.76, 58.431, 60.37],
    [-5.18, 58.848, 60.88],
    [-3.53, 60.206, 60.88],
  ])
}
