import { marketStalls, terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { marketCounter } from './MarketCounters'
import { marketBunting } from './MarketBunting'
import { marketStonework } from './MarketStonework'
import { bicycle } from './furniture'
import type { Kit } from './kit'
import { marketRoofs, length, yawOf } from './streetPlan'

type Point = [number, number, number]
const steel = 'metal:#989991',
  dark = 'metal:#364442',
  wood = '#966239'
const canvas = ['#1b714f', '#a3332d', '#234c9a', '#c8922c']
const linen = ['#e7e2d5', '#f4f0df', '#ded9ca', '#f6f5ee']
const skirt = ['#1e4232', '#4a3b35', '#354647', '#243849', '#594937']
const crusts = ['#c46d28', '#e4a453', '#ad5b21']
// Two shades of skin, height and shoulder taper for each variety.
const fruits = [
  ['#a71521', '#db3327', 0.092, 1.04], // Apples
  ['#863447', '#b5495d', 0.1, 0.89], // Plums
  ['#ee7715', '#ff9f15', 0.093, 1], // Oranges
  ['#86a52c', '#aec83f', 0.121, 0.67], // Pears
  ['#cd3226', '#eb4528', 0.082, 1.07], // Tomatoes
  ['#462444', '#6b3852', 0.122, 0.69], // Aubergines
  ['#e7a718', '#ffd233', 0.085, 1], // Lemons
] as const
const books = ['#77423b', '#2d4c4a', '#414a64', '#baa084', '#baa257', '#314769', '#946044']
const petals = ['#f5c74f', '#f8eee4', '#db725f', '#ac457c', '#d9abad']
const mix = (a: Vec2, b: Vec2, t = 0.5): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const high = ([x, z]: Vec2, y: number): Point => [x, y, z]

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// The valance stretches between seams but the hem droops and twists.
// Keep all three faces in the roof's existing vertex colour batch.
function valance(k: Kit, a: Point, b: Point, c: Point, d: Point, phase: number, tint: string) {
  const t = 0.42 + 0.12 * Math.sin(phase),
    curl = 0.036 * Math.cos(phase)
  const fold: Point = [
    a[0] + (b[0] - a[0]) * t - (b[2] - a[2]) * curl,
    a[1] + (b[1] - a[1]) * t - 0.024,
    a[2] + (b[2] - a[2]) * t + (b[0] - a[0]) * curl,
  ]
  k.tri(a, fold, d, tint)
  k.tri(fold, c, d, tint)
  k.tri(fold, b, c, tint)
}

// The ridge and valance share the same stitched strips. Keep the mapped
// corners under tension and let the roof dip a little between them.
function awning(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2, n: number, doubleFront: boolean, base: number) {
  const edge = 2.33 + 0.044 * Math.sin(n * 71)
  const peak = 2.94 + 0.085 * Math.cos(n * 17)
  const yaw = yawOf(a, b)
  const colour = canvas[Math.floor(n / 3) % canvas.length]
  const ivory = linen[(n + Math.floor(n / 5)) % linen.length]
  const slack = 0.035 + 0.023 * Math.sin(n * 11)
  const strips = Math.max(4, Math.round(length(a, b) * 2.02))
  const section = (t: number) => {
    const from = mix(a, b, t),
      to = mix(c, d, t)
    const dip = slack * 4 * t * (1 - t)
    const gather = 0.027 * Math.sin(n * 4 + t * 11)
    return [
      high(from, edge - dip - 0.178 + gather),
      high(from, edge - dip),
      high(mix(from, to), peak - dip * 0.5),
      high(to, edge - dip),
      high(to, edge - dip - 0.16 - gather),
    ]
  }
  let l = section(0)
  k.tri(l[1], l[2], l[3], '#e9e6d9')
  for (let j = 1; j <= strips; j++) {
    const r = section(j === strips ? 1 : (j + 0.046 * Math.sin(n + j * 4)) / strips)
    const tint = j % 2 && n % 6 !== 0 ? colour : ivory
    valance(k, l[0], r[0], r[1], l[1], n + j * 2.7, tint)
    quad(k, l[1], r[1], r[2], l[2], tint)
    quad(k, l[2], r[2], r[3], l[3], tint)
    if (doubleFront) valance(k, r[4], l[4], l[3], r[3], n - j * 2.7, tint)
    l = r
  }
  k.tri(l[1], l[2], l[3], '#e9e6d9')
  if (!doubleFront) {
    const cloth = n % 3 ? '#afa791' : '#cec6b6'
    // Keep an air gap behind each row of trade counters.
    const left = mix(c, a, 0.06),
      right = mix(d, b, 0.06)
    // Keep the fold shallow enough to leave the crossbar visible on both sides.
    const seam = mix(left, right, n % 2 ? 0.28 : 0.72)
    const pleat = mix(seam, mix(a, b), 0.005)
    const fold = high(pleat, 0.11),
      tie = high(seam, edge)
    quad(k, high(left, 0.09), fold, tie, high(left, edge), cloth)
    quad(k, fold, high(right, 0.09), high(right, edge), tie, cloth)
    k.rod(...high(left, 0.9), ...high(right, 0.9), 0.036, dark, 4)
  }
  for (const [start, end] of [
    [a, c],
    [b, d],
  ]) {
    const top = high(mix(start, end), peak - 0.05)
    for (const p of [mix(start, end, 0.055), mix(start, end, 0.945)]) {
      const foot = terrainHeight(...p) - base - 0.02
      k.box(...high(p, (edge + foot) / 2), 0.039, edge - foot, 0.039, steel, 0, yaw)
      k.rod(...high(p, edge), ...top, 0.021, steel, 4)
      k.rod(...high(p, 1.88), ...high(mix(p, mix(start, end), 0.21), edge), 0.016, dark, 4)
    }
  }
}

// Two staggered pentagons on the awning's existing vertex colour batch.
// Omit the buried base and round off the upper tier with an extra ring.
function fruit(k: Kit, x: number, z: number, w: number, n: number, index: number) {
  const [shade, ripe, h, taper] = fruits[n % fruits.length]
  const seed = n * 47 + index * 79
  const colour = Math.sin(seed * 3) > 0.2 ? shade : ripe
  const upper = index >= 9
  const y = 1.045 + h * (upper ? 1.69 : 0.39) + 0.008 * Math.cos(seed)
  const ring = (i: number, r: number, dy: number): Point => {
    const a = index + (i * Math.PI) / 5
    return [x + r * w * Math.cos(a), y + dy * h, z + r * 0.105 * Math.sin(a)]
  }
  const bottom: Point = [x, y - h, z],
    top: Point = [x, y + 0.9 * h, z]
  const rim: Point[] = [],
    shoulder: Point[] = []
  for (let i = 0; i < 10; i += 2) {
    if (upper) {
      rim.push(ring(i, 1, 0.04), ring(i + 1, 0.86, -0.66))
      shoulder.push(ring(i + 1, 0.78 * taper, 0.7))
    } else rim.push(ring(i, taper, 0.48), ring(i + 1, 1, -0.5))
  }
  for (let i = 0; i < 10; i += 2) {
    const a = rim[i],
      b = rim[i + 1],
      c = rim[(i + 2) % 10],
      d = rim[(i + 3) % 10]
    k.tri(a, b, c, colour)
    k.tri(b, c, d, colour)
    if (upper) {
      const l = shoulder[i / 2],
        r = shoulder[(i / 2 + 1) % 5]
      k.tri(b, bottom, d, colour)
      k.tri(a, l, c, colour)
      k.tri(l, c, r, colour)
      k.tri(l, top, r, colour)
    } else k.tri(a, top, c, colour)
  }
  if (upper || index === 1) {
    const dx = Math.cos(seed) > 0 ? 0.084 : -0.084
    const a: Point = [x, y + h * 0.78, z]
    const b: Point = [x + dx, y + h + 0.026, z - 0.025]
    k.tri(a, [x + dx * 0.4, y + h + 0.023, z + 0.029], b, '#78a336')
    k.tri(a, [x + dx * 0.62, y + h + 0.004, z - 0.048], b, '#427720')
  }
}

function crate(k: Kit, x: number, w: number, n: number, bread: boolean) {
  k.box(x, 0.965, -0.6, w, 0.16, 0.63, wood)
  k.box(x, 1.028, -0.275, w, 0.085, 0.025, '#c59662')
  if (bread) {
    // Score each loaf along the front bevel of the crust.
    for (let i = 0; i < 6; i++) {
      const u = x + (i % 2 ? 0.245 : -0.245) * w
      const v = i < 4 ? -0.409 - 0.208 * Math.floor(i / 2) : -0.513
      const y = i < 4 ? 1.088 : 1.214
      k.cyl(u, y, v, 0.084, 0.084, w * 0.442, crusts[(i + n) % crusts.length], 8, 0, 0, Math.PI / 2)
      for (const dx of [-0.055, 0.012, 0.079])
        k.tri(
          [u + dx - 0.032, y + 0.061, v + 0.059],
          [u + dx + 0.002, y + 0.085, v + 0.003],
          [u + dx + 0.021, y + 0.082, v + 0.011],
          '#ffdc95'
        )
    }
    return
  }
  // Three rows of three, with four more fruits nestled in the gaps.
  for (let i = 0; i < 13; i++) {
    const column = i < 9 ? (i % 3) - 1 : i % 2 ? -0.5 : 0.5
    const row = i < 9 ? Math.floor(i / 3) : i < 11 ? 0.5 : 1.5
    const u = x + column * w * 0.329 + 0.007 * Math.sin(n * 47 + i * 79)
    fruit(k, u, -0.402 - 0.19 * row, w * 0.166, n, i)
  }
  // Printed fruit pictograms on the slats, without a texture per crate.
  const r = x + Math.sin(n) * 0.12
  const card = (u: number, y: number, w: number, h: number, z: number, tint: string) =>
    quad(k, [u, y, z], [u + w, y, z], [u + w, y + h, z], [u, y + h, z], tint)
  card(r - 0.086, 0.929, 0.172, 0.106, -0.257, '#fff0c8')
  card(r + 0.011, 0.97, 0.055, 0.012, -0.253, '#493023')
  quad(
    k,
    [r - 0.068, 0.981, -0.253],
    [r - 0.038, 0.949, -0.253],
    [r - 0.006, 0.981, -0.253],
    [r - 0.038, 1.005, -0.253],
    fruits[n % fruits.length][0]
  )
  k.tri([r - 0.038, 1.004, -0.253], [r - 0.006, 1.026, -0.253], [r - 0.011, 1.005, -0.253], '#3c6629')
}

function bouquet(k: Kit, n: number) {
  k.cyl(0, 1.064, 0, 0.183, 0.125, 0.341, n % 2 ? 'metal:#aaa69d' : '#383a37', 8)
  const soil: Point = [0, 1.237, 0]
  const edge = (a: number): Point => [0.183 * Math.sin(a), 1.237, 0.183 * Math.cos(a)]
  for (let i = 0; i < 8; i++) k.tri(soil, edge((i * Math.PI) / 4), edge(((i + 1) * Math.PI) / 4), '#202b21')
  const base: Point = [0, 1.196, 0]
  // Fold a sleeve of brown paper around alternate bunches.
  if (n % 2) {
    const point = (b: number): Point => [
      0.166 * Math.sin(b),
      1.355 + 0.058 * Math.cos(4 * b),
      0.166 * Math.cos(b),
    ]
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      k.tri(base, point(a), point(a + Math.PI / 4), i % 2 ? '#ecbd80' : '#c48247')
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = i ? (i * Math.PI) / 3 + n : Math.sin(n) * 0.34
    const c = Math.cos(a),
      s = Math.sin(a)
    const u = i ? s * 0.136 : 0
    const v = i ? c * 0.136 : 0
    const h = (i ? 1.474 : 1.582) + 0.042 * Math.sin(i * 4 + n) + 0.045 * Math.sin(n * 3)
    k.tri(base, [u - c * 0.042, h, v + s * 0.042], [u + c * 0.042, h, v - s * 0.042], '#335e34')
    k.tri(
      [c * 0.09, 1.225, -s * 0.09],
      [s * 0.226, h - 0.04, c * 0.226],
      [s * 0.105 - c * 0.084, h - 0.122, c * 0.105 + s * 0.084],
      i % 2 ? '#629941' : '#3a7339'
    )
    const colour = petals[(n + (i % 2)) % petals.length]
    // Blooms turn outwards and upwards. Curve each petal up from a gold eye.
    const point = (t: number, r: number, lift: number): Point => {
      const side = Math.cos(t) * r
      const up = Math.sin(t) * r
      const out = lift * 0.72 - up * 0.69
      return [u + c * side + s * out, h + up * 0.72 + lift * 0.69, v - s * side + c * out]
    }
    const eye = point(0, 0, 0.027)
    for (let j = 0; j < 5; j++) {
      const t = a + j * Math.PI * 0.4
      const l = point(t, 0.025, 0),
        r = point(t + Math.PI * 0.4, 0.025, 0)
      k.tri(eye, l, r, colour === petals[0] ? '#74360f' : '#ffb622')
      const p = point(t + 0.16, 0.091, 0.041),
        q = point(t + 1.096, 0.091, 0.041)
      quad(k, l, p, q, r, colour)
    }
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

// A hanging cloth is gathered around the counter posts. Keep the outside
// folds under the worktop and behind any menu and ticket boards.
function drape(k: Kit, w: number, n: number) {
  const tint = skirt[n % skirt.length]
  const middle: Point = [w * 0.105 * Math.sin(n * 4), 0.153, -0.211]
  for (const s of [-1, 1]) {
    const tie: Point = [w * 0.454 * s, 0.825, -0.223]
    const fold: Point = [w * s * (0.28 + 0.055 * Math.sin(s * n + 2)), 0.177, -0.17]
    k.tri(tie, [w * s * 0.455, 0.157, -0.22], fold, tint)
    k.tri(tie, fold, middle, tint)
    k.tri(tie, middle, [0, 0.825, -0.222], tint)
  }
}

function counter(k: Kit, a: Vec2, b: Vec2, n: number) {
  const mid = mix(a, b),
    w = length(a, b) - 0.16
  k.at(mid[0], terrainHeight(...mid), mid[1], yawOf(a, b), () => {
    if (n === 17) {
      cycleStall(k, w)
      return
    }
    k.box(0, 0.467, -0.591, w, 0.8, 0.724, skirt[n % skirt.length])
    k.box(0, 0.86, -0.57, w + 0.074, 0.076, 0.836, n % 3 ? '#bb9467' : '#d5cec0')
    k.box(0, 0.12, -0.207, w, 0.065, 0.044, wood)
    k.box(0, 2.2, -0.205, w + 0.117, 0.043, 0.035, steel)
    for (const x of [-0.47, 0.47]) k.box(x * w, 0.377, -0.208, 0.044, 0.936, 0.033, dark)
    // Order counters have their own fittings and animated traders.
    const food = marketStalls.find((stall) => stall.id === n)
    if (food) return marketCounter(k, food, w)
    if (n >= 24 && n % 3 === 0) trader(k, n)
    if (n % 3 === 0) {
      k.rod(0, 2.2, -0.205, 0, 1.834, -0.35, 0.015, dark, 4)
      k.cyl(0, 1.794, -0.35, 0.044, 0.143, 0.091, dark, 8)
      k.cyl(0, 1.747, -0.35, 0.094, 0.094, 0.033, '!#ffe4a4', 8)
    }
    const florist = [7, 12, 80, 102, 103, 104].includes(n)
    const kind = [84, 85].includes(n) ? 0 : florist ? 3 : [72, 88].includes(n) ? 5 : n % 7
    if ([10, 14, 19, 31, 46, 55, 70, 94, 98].includes(n)) {
      k.box(0, 1.073, -0.83, w * 0.967, 0.306, 0.083, '#604b32')
      k.box(0, 1.49, -1.13, w * 0.817, 0.062, 0.43, '#725736')
      for (const side of [-1, 1]) k.box(w * 0.37 * side, 1.12, -0.932, 0.034, 0.75, 0.032, steel)
      k.box(0, 1.44, -0.889, w * 0.809, 0.042, 0.026, steel)
      return
    }
    if (kind === 1) {
      drape(k, w, n)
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
      if (n !== 111) drape(k, w, n)
      // Florists stand the middle bunches on a couple of upturned crates.
      if (florist) {
        k.box(0, 0.979, -0.58, w / 3, 0.162, 0.44, wood)
        k.box(0, 1.024, -0.355, w / 3, 0.05, 0.015, '#ce945b')
      }
      // Set the last row back from the photographic display in pitch 111.
      for (let i = 0; i < 6; i++) {
        const raised = florist && (i === 2 || i === 3)
        const depth = n === 111 ? -0.62 : raised ? -0.58 : -0.54
        k.at(((i - 2.5) * w) / 6, raised ? 0.162 : 0, depth, 0, () => bouquet(k, n + i))
      }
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
      for (let i = 0; i < 4; i++)
        crate(k, ((i - 1.5) * w) / 4, w / 4 - 0.024, n + i + Math.floor(n / 7), kind === 5)
      if (kind !== 5) return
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
// Keep worktops, produce and photo panels level even on a sloping pitch.
export function counterLevel(id: number) {
  const [a, b] = counters[id]
  return terrainHeight(...mix(a, b))
}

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
  marketBunting(counters, k)
  let n = 0
  for (const { l, r, u, v, both } of bays) {
    // At the L-shaped row northwest of the fountain, the long exposed
    // return faces the church. Keep the cross aisle open on its south end.
    const churchSide = n >= 26 && n <= 30
    const base = counterLevel(n)
    k.at(0, base, 0, 0, () => awning(k, l, r, u, v, n, both || churchSide, base))
    if (churchSide) counter(k, v, u, 144 + n)
    counter(k, l, r, n++)
    if (both) counter(k, v, u, n++)
  }
}
