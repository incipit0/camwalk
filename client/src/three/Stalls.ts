import type { Vec2 } from '../geo'
import { marketStonework } from './MarketStonework'
import { bicycle } from './furniture'
import type { Kit } from './kit'
import { marketRoofs, length, yawOf } from './streetPlan'

type Point = [number, number, number]
const steel = 'metal:#989991',
  dark = 'metal:#364442',
  wood = '#966239'
const canvas = ['#1b714f', '#a3332d', '#234c9a', '#c8922c']
const skirt = ['#1e4232', '#4a3b35', '#354647', '#243849', '#594937']
const fruits = ['#a82723', '#c84c1e', '#ed9522', '#709238', '#b62934', '#553947', '#d69720']
const books = ['#77423b', '#2d4c4a', '#414a64', '#baa084', '#baa257', '#314769', '#946044']
const petals = ['#f5c74f', '#f8eee4', '#db725f', '#ac457c', '#d9abad']
const mix = (a: Vec2, b: Vec2, t = 0.5): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const high = ([x, z]: Vec2, y: number): Point => [x, y, z]

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Directly follow the two mapped eaves. Stitched strips turn over at the
// ridge and hang down as a slightly uneven valance on the aisle side.
function awning(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2, n: number, doubleFront: boolean) {
  const edge = 2.33 + 0.044 * Math.sin(n * 71)
  const peak = 2.94 + 0.085 * Math.cos(n * 17)
  const colour = canvas[(n * 4 + Math.floor(n / 3)) % canvas.length]
  const strips = Math.max(4, Math.round(length(a, b) * 2.02))
  const section = (t: number) => {
    const from = mix(a, b, t),
      to = mix(c, d, t)
    return [
      high(from, edge - 0.206 + 0.026 * Math.sin(t * 7)),
      high(from, edge),
      high(mix(from, to), peak),
      high(to, edge),
      high(to, edge - 0.18),
    ]
  }
  let l = section(0)
  k.tri(l[1], l[2], l[3], '#e9e6d9')
  for (let j = 1; j <= strips; j++) {
    const r = section(j / strips)
    const tint = j % 2 && n % 6 !== 0 ? colour : n % 3 ? '#eeeada' : '#f7f5ed'
    for (let i = 0; i < (doubleFront ? 4 : 3); i++) quad(k, l[i], r[i], r[i + 1], l[i + 1], tint)
    l = r
  }
  k.tri(l[1], l[2], l[3], '#e9e6d9')
  if (!doubleFront) {
    const cloth = n % 3 ? '#afa791' : '#cec6b6'
    // Keep an air gap behind each row of trade counters.
    const left = mix(c, a, 0.06),
      right = mix(d, b, 0.06)
    quad(k, high(left, 0.09), high(right, 0.09), high(right, edge), high(left, edge), cloth)
    k.rod(...high(left, 0.9), ...high(right, 0.9), 0.036, dark, 4)
  }
  for (const [start, end] of [
    [a, c],
    [b, d],
  ]) {
    const top = high(mix(start, end), peak - 0.05)
    for (const p of [mix(start, end, 0.055), mix(start, end, 0.945)]) {
      k.rod(...high(p, 0), ...high(p, edge), 0.025, steel, 4)
      k.rod(...high(p, edge), ...top, 0.021, steel, 4)
      k.rod(...high(p, 1.88), ...high(mix(p, mix(start, end), 0.21), edge), 0.016, dark, 4)
    }
  }
}

// Low-poly piles are batched into a single coloured surface for the market.
function piece(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, colour: string) {
  const top: Point = [x, y + h, z],
    bottom: Point = [x, y - h, z]
  const rim = (i: number): Point => [
    x + Math.cos((i * Math.PI) / 3) * w,
    y,
    z + Math.sin((i * Math.PI) / 3) * d,
  ]
  for (let i = 0; i < 6; i++) {
    const a = rim(i),
      b = rim(i + 1)
    k.tri(a, b, top, colour)
    k.tri(b, a, bottom, colour)
  }
}

function crate(k: Kit, x: number, w: number, n: number, bread: boolean) {
  k.box(x, 0.965, -0.6, w, 0.16, 0.63, wood)
  k.box(x, 1.028, -0.275, w, 0.085, 0.025, '#c59662')
  const colour = fruits[n % fruits.length]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < (bread ? 2 : 4); j++) {
      const a = x + ((j + 0.5) / (bread ? 2 : 4) - 0.5) * w
      const b = -0.38 - 0.183 * i + 0.01 * Math.cos(n + j * 6 + i)
      if (bread) {
        k.cyl(a, 1.09, b, 0.078, 0.078, w * 0.428, i % 2 ? '#d69952' : '#ad642e', 8, 0, 0, Math.PI / 2)
        k.box(a, 1.164, b, 0.079, 0.009, 0.027, '#f0c17b', 0, 0.5)
      } else {
        piece(k, a, 1.077 + 0.012 * Math.sin(i + j), b, w * 0.126, 0.077, 0.091, colour)
        if (i > 0 && j > 0 && j < 3) piece(k, a - 0.055, 1.16, b + 0.08, w * 0.115, 0.076, 0.081, colour)
      }
    }
  }
}

function bouquet(k: Kit, x: number, n: number) {
  k.cyl(x, 1.064, -0.54, 0.183, 0.125, 0.341, n % 2 ? 'metal:#aaa69d' : '#383a37', 8)
  k.cyl(x, 1.236, -0.54, 0.19, 0.19, 0.025, dark, 8)
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4
    const u = x + Math.cos(angle) * 0.053 * Math.sqrt(i)
    const v = -0.54 + Math.sin(angle) * 0.053 * Math.sqrt(i)
    const h = 1.61 - 0.027 * i + 0.035 * Math.sin(i + n)
    k.tri([x, 1.13, -0.54], [u - 0.05, h, v], [u + 0.05, h, v + 0.035], '#37623b')
    k.tri([u, 1.23, v], [u + 0.115, h - 0.06, v + 0.09], [u - 0.07, h - 0.12, v - 0.08], '#60834d')
    piece(k, u, h, v, 0.075, 0.066, 0.074, petals[(n + (i % 2)) % petals.length])
  }
}

function trader(k: Kit, n: number) {
  const skin = ['#e1aa85', '#9a5b3b', '#e4ba95', '#bb7955'][n % 4],
    coat = skirt[(n + 2) % skirt.length],
    hair = ['#2e211c', '#a48f78', '#6a4832'][Math.floor(n / 2) % 3]
  k.at(n % 2 ? 0.69 : -0.68, 0, -1.72, n % 2 ? -0.43 : 0.37, () => {
    k.ball(0, 1.14, 0, 0.268, 0.39, 0.193, coat)
    k.cyl(0, 0.878, 0, 0.222, 0.233, 0.39, coat, 9)
    k.box(0, 1.082, 0.185, 0.333, 0.514, 0.047, n % 2 ? '#c0a06d' : '#617881')
    k.ball(0, 1.597, 0.04, 0.152, 0.189, 0.152, skin)
    k.ball(0, 1.696, -0.009, 0.168, 0.139, 0.175, hair)
    k.ball(0, 1.607, -0.028, 0.166, 0.159, 0.13, hair)
    for (const side of [-1, 1]) {
      k.rod(0.116 * side, 0.78, 0, 0.124 * side, 0.074, 0, 0.102, '#253345', 6)
      k.ball(0.124 * side, 0.067, 0.046, 0.106, 0.071, 0.163, '#231e1b')
      k.ball(0.057 * side, 1.601, 0.183, 0.012, 0.019, 0.013, '#291916')
      k.rod(0.171 * side, 1.336, 0, 0.288 * side, 1.02, 0.121, 0.103, coat, 7)
      k.rod(0.288 * side, 1.02, 0.121, 0.175 * side, 1.079, 0.438, 0.087, coat, 7)
      k.ball(0.175 * side, 1.079, 0.481, 0.074, 0.064, 0.102, skin)
    }
  })
}

function counter(k: Kit, a: Vec2, b: Vec2, n: number) {
  const mid = mix(a, b),
    w = length(a, b) - 0.16
  k.at(mid[0], 0, mid[1], yawOf(a, b), () => {
    if (n === 17) {
      cycleStall(k, w)
      return
    }
    if ((n >= 24 && n % 3 === 0) || n === 83) trader(k, n)
    // Coe's pitch at the south-east end and the florist facing the
    // eastern Market Hill pavement flank the central cross aisle.
    if (n === 83) k.sign(0, 1.949, -0.211, 2.44, 0.302, 'COE’S  FRUIT  &  JUICE', '#275336', '#faf2df')
    k.box(0, 0.467, -0.591, w, 0.8, 0.724, skirt[n % skirt.length])
    k.box(0, 0.86, -0.57, w + 0.074, 0.076, 0.836, n % 3 ? '#bb9467' : '#d5cec0')
    k.box(0, 0.12, -0.207, w, 0.065, 0.044, wood)
    k.box(0, 2.2, -0.205, w + 0.117, 0.043, 0.035, steel)
    for (const x of [-0.47, 0.47]) k.box(x * w, 0.437, -0.208, 0.044, 0.816, 0.033, dark)
    if (n % 3 === 0) {
      k.rod(0, 2.2, -0.205, 0, 1.834, -0.35, 0.015, dark, 4)
      k.cyl(0, 1.794, -0.35, 0.044, 0.143, 0.091, dark, 8)
      k.cyl(0, 1.747, -0.35, 0.094, 0.094, 0.033, '!#ffe4a4', 8)
    }
    const kind = [83, 84, 85].includes(n) ? 0 : [102, 103, 104].includes(n) ? 3 : n % 7
    if ([6, 7, 10, 12, 14, 19, 31, 33, 46, 55, 70, 72, 80, 88, 94, 98].includes(n)) {
      k.box(0, 1.073, -0.83, w * 0.967, 0.306, 0.083, '#604b32')
      k.box(0, 1.49, -1.13, w * 0.817, 0.062, 0.43, '#725736')
      for (const side of [-1, 1]) k.box(w * 0.37 * side, 1.12, -0.932, 0.034, 0.75, 0.032, steel)
      k.box(0, 1.44, -0.889, w * 0.809, 0.042, 0.026, steel)
      if ([6, 33, 72, 88].includes(n))
        for (let j = 0; j < 7; j++) {
          if (n === 33 && j > 3) continue
          const x = w * (j - 3) * 0.107
          k.cyl(x, 1.618, -1.152, 0.094, 0.094, w * 0.102, j % 2 ? '#c58548' : '#dfab63', 8, 0, 0, Math.PI / 2)
          k.box(x, 1.681, -1.076, 0.092, 0.012, 0.023, '#f1c08c', 0.56, 0.2)
        }
      return
    }
    if (kind === 1) {
      // Upright second-hand books and two flat piles with exposed page edges.
      k.box(-w * 0.13, 1.01, -0.781, w * 0.655, 0.234, 0.043, wood)
      for (let j = 0; j < 19; j++) {
        const h = 0.219 + 0.079 * Math.cos(j * 4 + n)
        const x = w * (-0.448 + j * 0.034)
        k.box(x, 0.898 + h / 2, -0.615, w * 0.0325, h, 0.25, books[(j + n) % 7])
        k.box(x, 0.883 + h, -0.487, w * 0.026, 0.01, 0.01, '#d5be89')
      }
      for (let j = 0; j < 6; j++) {
        const x = w * (j % 2 ? 0.278 : 0.403)
        const y = 0.906 + Math.floor(j / 2) * 0.06
        k.box(x, y, -0.455, 0.246, 0.05, 0.31, '#dfd6bd', 0, 0.05 * j)
        k.box(x, y + 0.026, -0.455, 0.253, 0.01, 0.32, books[(n + j) % 7], 0, 0.05 * j)
      }
    } else if (kind === 3 || kind === 6) {
      for (let i = 0; i < 6; i++) bouquet(k, ((i - 2.5) * w) / 6, n + i)
    } else if (kind === 4) {
      // Glazed jars with paper labels and metal lids.
      for (let i = 0; i < 15; i++) {
        const x = ((i % 5) - 2) * w * 0.18 + 0.076 * Math.floor(i / 5)
        const z = -0.34 - 0.19 * Math.floor(i / 5)
        k.cyl(x, 1.002, z, 0.078, 0.078, 0.205, i % 3 ? '#733d20' : '#8d2826', 6)
        k.cyl(x, 1.004, z, 0.079, 0.079, 0.082, '#f0ddba', 6)
        k.cyl(x, 1.112, z, 0.081, 0.081, 0.036, 'metal:#b99749', 6)
      }
    } else {
      for (let i = 0; i < 4; i++) crate(k, ((i - 1.5) * w) / 4, w / 4 - 0.024, n + i, kind === 5)
    }
    for (const i of [-1, 1]) {
      k.box(w * 0.265 * i, 0.802, -0.134, 0.185, 0.117, 0.018, '#ece2c4', 0.09)
      k.box(w * 0.265 * i, 0.804, -0.122, 0.092, 0.014, 0.005, '#655240')
    }
  })
}

// The OSM roof polygons describe runs of booths rather than single shop
// units. The walkway at the end of each run must remain open.
type Bay = { l: Vec2; r: Vec2; u: Vec2; v: Vec2; both: boolean }
function measuredBays() {
  const bays: Bay[] = []
  function row(a: Vec2, b: Vec2, c: Vec2, d: Vec2, both = false) {
    const count = Math.round((length(a, b) + length(c, d)) / 6)
    for (let i = 0; i < count; i++) {
      const start = (i + 0.012) / count,
        end = (i + 0.988) / count
      bays.push({ l: mix(a, b, start), r: mix(a, b, end), u: mix(c, d, start), v: mix(c, d, end), both })
    }
  }
  for (const { points } of marketRoofs) {
    const [a, b, c, d, e, f] = points[0][1] < points[2][1] ? points : [...points].reverse()
    if (length(a, b) < 5) row(a, d, b, c, true)
    else {
      const seam = mix(a, b)
      row(a, f ?? d, seam, e ?? mix(d, c))
      row(c, b, e ? d : mix(d, c), seam)
    }
  }
  return bays
}
const bays = measuredBays()
export const counters = bays.flatMap(({ l, r, u, v, both }) =>
  both
    ? [
        [l, r],
        [v, u],
      ]
    : [[l, r]]
)
// An inset strip in metres behind a mapped eave. Photographic panels use
// exactly the same local axes and offsets as the counters beneath them.
export function display(id: number, depth: number): [Vec2, Vec2] {
  const [a, b] = counters[id],
    w = length(a, b)
  const offset = (p: Vec2): Vec2 => [p[0] + (depth * (b[1] - a[1])) / w, p[1] - (depth * (b[0] - a[0])) / w]
  return [offset(a), offset(b)]
}

function cycleStall(k: Kit, w: number) {
  k.box(0, 0.914, -0.688, w * 0.93, 0.089, 0.91, '#514737')
  for (const [j, c] of ['#837569', '#bb3e28'].entries()) {
    k.at(0, 0, -0.29 - j * 0.436, Math.PI / 2, () => bicycle(k, c, false))
  }
  k.sign(0, 1.957, -0.244, 1.97, 0.294, 'THE BIKEMAN', '#20332d', '#f5e6bd')
}

export function stalls(k: Kit) {
  marketStonework(k)
  let n = 0
  for (const { l, r, u, v, both } of bays) {
    // At the L-shaped row northwest of the fountain, the long exposed
    // return faces the church. Keep the cross aisle open on its south end.
    const churchSide = n >= 26 && n <= 30
    awning(k, l, r, u, v, n, both || churchSide)
    if (churchSide) counter(k, v, u, 144 + n)
    counter(k, l, r, n++)
    if (both) counter(k, v, u, n++)
  }
}
