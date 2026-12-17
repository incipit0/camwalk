import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { bicycle } from '../furniture'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { spray } from '../XuGarden'
import { millUV } from './shopPaving'

// Mill Road conservation area appraisal (2011), §4.4 and townscape map p.64.
// Both north junctions have planters. The shallow splay, slab sizes, planting,
// service covers, pole heights and furniture offsets are estimates.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf
// Capturing Cambridge, Palm Villa, 2021, shows the signs and bicycle on Guest.
// https://capturingcambridge.org/mill-road-area/mill-road/25-mill-road-palm-villa/
// Dark double bands, buff slabs and hoops outside 8–12, photographed facing south.
// https://www.zoopla.co.uk/to-rent/details/56546736/
// West end in 2020, and the oblique from Willis looking east, uploaded
// in 2023. Paired litter baskets, post between them and curved lamp arms.
// https://www.geograph.org.uk/photo/6713959
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
const iron = 'metal:#323b3d',
  steel = 'metal:#949692'
type Point = [number, number, number]
type Sample = (t: number, offset: number, height: number) => Point

export function planter(k: Kit, h: number) {
  k.box(0, h / 2 - 0.021, 0, 0.71, h, 1.97, 'brick:#aa7856')
  k.box(0, h, 0, 0.77, 0.088, 2.03, 'stone:#c6b795')
  k.box(0, h + 0.056, 0, 0.58, 0.032, 1.83, '#574334')
  const random = rng(Math.round(h * 100))
  for (let i = 0; i < 11; i++) {
    const x = 0.14 * Math.sin(i * 2.7),
      z = (i - 5) * 0.166,
      top = 0.15 + 0.09 * Math.cos(1.74 * i + h * 17)
    k.ball(x, h + 0.11, z, 0.227, top, 0.24, ['#516132', '#758144', '#777a37', '#435b3a'][i % 4])
    spray(k, random, [x, h + 0.12, z], 0.234, ['#a2b876', '#9dba8c', '#ced784'], 8)
    for (const s of [-1, 1]) {
      const y = h + top + 0.15 + 0.043 * s
      k.rod(x, h + 0.105, z, x + s * 0.093, y, z, 0.009, '#57622f', 5)
      k.ball(x + s * 0.093, y, z, 0.047, 0.048, 0.052, i % 3 ? '#e19966' : '#e7d5a5')
    }
  }
}

function guestSigns(k: Kit) {
  const blue = '#275889'
  for (const [z, h] of [
    [-11.5, 2.85],
    [-13.7, 2.44],
  ]) {
    k.cyl(-3.28, h / 2, z, 0.038, 0.04, h, steel, 8)
    k.box(-3.28, 2.17, z + 0.05, 0.269, 0.29, 0.021, '#ede6d1')
    k.box(-3.28, 2.083, z + 0.066, 0.27, 0.084, 0.012, '#d4ae60')
    k.sign(-3.28, 2.23, z + 0.066, 0.11, 0.11, 'P', blue, '#ffffff')
  }
  k.box(-3.28, 2.66, -11.45, 0.61, 0.54, 0.034, '#e8e7dc')
  k.box(-3.28, 2.66, -11.43, 0.584, 0.514, 0.012, blue)
  for (const s of [-1, 1]) {
    const x = -3.28 + s * 0.134,
      y = s < 0 ? 2.66 : 2.55
    k.sign(x, y, -11.414, 0.17, s < 0 ? 0.45 : 0.204, s < 0 ? '↑' : '↓', blue, '#f4f3ec', 0, { height: 1 })
  }
  // Two wheels, frame and fork of the small contraflow symbol.
  for (const dx of [-0.062, 0.062]) {
    k.cyl(-3.146 + dx, 2.735, -11.416, 0.049, 0.049, 0.014, '#efefe6', 12, Math.PI / 2)
    k.cyl(-3.146 + dx, 2.735, -11.406, 0.035, 0.035, 0.01, blue, 12, Math.PI / 2)
    k.rod(-3.146 + dx, 2.735, -11.397, -3.146 + dx * 0.37, 2.81, -11.397, 0.009, '#efefe6')
  }
  k.box(-3.146, 2.79, -11.397, 0.082, 0.016, 0.012, '#efefe6')
  k.at(-3.55, 0.012, -13.68, Math.PI, () => bicycle(k, '#4b5154', false))
}

// OSM crossings n9856902409/10 have lowered kerbs and tactile paving,
// no zebra stripes or island. The narrowings are n1479237088/87. In this
// frame -Z follows the side road away from Mill, +X points towards Romsey.
export function millJunction(k: Kit, at: Vec2, away: Vec2, half: number, guest: boolean) {
  k.at(at[0], 0, at[1], yawOf(at, away) - Math.PI / 2, () => {
    for (const s of [-1, 1]) {
      const outer = guest ? 7.38 : 6.97
      const profile = [
        [3.04, 4.25],
        [4.01, 2.28],
        [5.6, 2.28],
        [8.31, 2.28],
        [11, half],
        [guest ? 19.64 : 16.3, half],
      ]
      for (let i = 1; i < profile.length; i++) {
        const [z, x] = profile[i - 1],
          [end, next] = profile[i]
        const a: Point = [s * x, 0.006, -z],
          b: Point = [s * outer, 0.006, -z],
          c: Point = [s * outer, 0.006, -end],
          d: Point = [s * next, 0.006, -end]
        const tile = (u: Point, v: Point, w: Point) => k.tri(u, s > 0 ? v : w, s > 0 ? w : v, 'flags:#c8c0b2')
        tile(a, b, c)
        tile(a, c, d)
        const drop = i === 2
        k.box(
          s * ((x + next) / 2 + 0.077),
          drop ? -0.012 : 0.003,
          -(z + end) / 2,
          0.153,
          0.05,
          Math.hypot(end - z, next - x),
          'stone:#aaa497',
          0,
          Math.atan2(s * (x - next), end - z)
        )
      }
      k.box(s * 2.845, 0.009, -4.81, 0.799, 0.012, 1.562, 'tactile:#d7bd90')
    }
    k.at(-2.97, 0.006, -7.09, 0, () => planter(k, guest ? 0.48 : 0.62))
    if (guest) guestSigns(k)
    else {
      // Two interrupted lines at the give-way mouth, beyond the tactile slabs.
      for (const z of [-2.86, -3.24])
        for (let j = -4; j <= 4; j++) k.box(j * 0.68, 0, z, 0.345, 0.008, 0.133, 'marking:#dcd9c9')
      for (const x of [-3.16, 3.16]) {
        k.cyl(x, 1.369, -5.92, 0.038, 0.041, 2.73, steel, 8)
        k.cyl(x, 2.59, -5.872, 0.31, 0.31, 0.046, '#e2e0d9', 24, Math.PI / 2)
        k.cyl(x, 2.59, -5.842, 0.29, 0.29, 0.022, '#bc443a', 24, Math.PI / 2)
        k.box(x, 2.59, -5.824, 0.424, 0.116, 0.012, '#f4ecde')
      }
      for (const z of [-6.29, -8.04]) {
        k.cyl(2.74, 0.446, z, 0.063, 0.076, 0.9, iron)
        k.cyl(2.74, 0.85, z, 0.088, 0.088, 0.049, iron)
        k.cyl(2.74, 0.938, z, 0.009, 0.085, 0.099, iron, 8)
      }
    }
  })
}

function cycleParking(k: Kit) {
  // OSM n428855837 records ten spaces. The photograph shows the hoops
  // perpendicular to the kerb. Leave the outer strip open for walking.
  // Two separated pairs are also visible outside No. 2 in 2020.
  for (const [i, x] of [7.44, 8.86, 10.28, 11.7, 13.12, -5.31, -6.48, -11.07, -12.24].entries()) {
    for (const s of [-1, 1]) {
      k.cyl(x, 0.316, 5.08 + s * 0.379, 0.027, 0.027, 0.714, iron, 8)
      k.rod(x, 0.673, 5.08 + s * 0.379, x, 0.753, 5.08 + s * 0.302, 0.027, iron)
    }
    k.rod(x, 0.753, 4.768, x, 0.753, 5.392, 0.027, iron)
    if (i === 0 || i === 3)
      k.at(x + 0.175, -0.026, 5.107, i ? 0 : Math.PI, () => bicycle(k, i ? '#528582' : '#7a332b', !i))
  }
}

export function bin(k: Kit) {
  k.box(0, 0.338, 0, 0.513, 0.742, 0.496, 'perforated:#454844')
  k.box(0, 0.716, 0, 0.545, 0.032, 0.527, iron)
  k.box(0, 0.739, 0, 0.457, 0.021, 0.422, '#161c1a')
  for (const side of [-1, 1]) k.box(0.233 * side, 0.803, 0, 0.043, 0.172, 0.478, iron)
  k.box(0, 0.91, 0, 0.541, 0.084, 0.534, iron)
}

export function lamp(k: Kit) {
  k.cyl(0, 3.714, 0, 0.059, 0.095, 7.494, iron)
  k.cyl(0, 0.49, 0, 0.108, 0.137, 1.05, iron)
  for (const y of [0.99, 1.15, 5.8]) k.cyl(0, y, 0, 0.118, 0.117, 0.071, iron)
  k.rod(0, 5.82, 0, 0, 6.099, -0.498, 0.047, iron)
  k.rod(0, 6.099, -0.498, 0, 6.25, -1.02, 0.044, iron)
  k.rod(0, 6.25, -1.02, 0, 6.306, -1.585, 0.042, iron)
  k.ball(0, 6.283, -1.828, 0.203, 0.099, 0.436, iron)
  k.ball(0, 6.218, -1.852, 0.143, 0.053, 0.34, '#f8ebc0')
}

// Carry the slabs around No. 2 to the service lane and across the
// passage mouth between Nos 28 and 30. The first and last strips tuck
// below the adjoining forecourts. Keep the deeper private yard untouched.
function apron(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2) {
  const p = ([x, z]: Vec2): Point => [x, -0.044, z]
  const uv = ([x, z]: Vec2) => millUV(x, z)
  k.tri(p(a), p(b), p(c), 'york:#dbccb6', [uv(a), uv(b), uv(c)])
  k.tri(p(a), p(c), p(d), 'york:#dbccb6', [uv(a), uv(c), uv(d)])
}

// The low boundary west of the service drive is visible past No. 2
// in the 2020 view. The return length and planting species are estimates.
function serviceEntrance(k: Kit) {
  k.at(1058.5, 0, 251.7, yawOf([1058.5, 251.7], [1040.5, 289.1]), () => {
    // In this frame the drive runs along +X. The asphalt covers the
    // inner edges of both strips. The shop corner lies at (9.52, -2.58).
    apron(k, [3.03, -3.87], [3.03, -1.72], [9.78, -1.72], [9.78, -2.798])
    apron(k, [3.03, 1.72], [3.03, 2.67], [17.5, 2.67], [17.5, 1.72])
    k.box(11.7, 0.635, 2.49, 11.6, 1.38, 0.298, 'stock:#ac916b')
    k.box(11.7, 1.358, 2.49, 11.74, 0.098, 0.37, 'stone:#ac9a7e')
    for (const x of [5.94, 11.61, 17.46]) {
      k.box(x, 0.679, 2.49, 0.423, 1.492, 0.416, 'stock:#b29b7a')
      k.box(x, 1.46, 2.49, 0.478, 0.117, 0.481, 'stone:#bab19c')
    }
    const random = rng(913205671)
    const leaves = ['#89ad83', '#b8cc86', '#adc593', '#c0c88d']
    for (let i = 0; i < 17; i++) {
      const x = 6.7 + i * 0.65,
        h = 1.64 + random(0.68)
      k.rod(x, 0, 3.27, x + 0.08, h, 3.19, 0.046, '#574633', 6)
      for (const side of [-1, 1]) {
        const tip: Point = [x + side * 0.281, h - 0.244, 3.15 + side * 0.221]
        k.rod(x, 0.88, 3.24, ...tip, 0.027, '#69523c', 6)
        spray(k, random, tip, 0.788, leaves, 14)
      }
    }
  })
}

// Use the street's own mitres at each change of bearing. Stop the kerb
// before the side roads and the service lane west of No. 2. The ordinary
// footway continues below the joins and the two lowered crossing points.
export function millFootways(k: Kit, a: Vec2, b: Vec2, half: number, point: Sample) {
  const d = length(a, b)
  const willis = a[0] === 1072.5 && a[1] === 262
  const west = b[0] === 1072.5 && b[1] === 262
  const first = b[0] === 1058.5 && b[1] === 251.7
  const east = a[0] === 1128.6 && a[1] === 299
  if (!first && !west && !willis && !east) return
  if (west) serviceEntrance(k)
  if (east) apron(k, [1134.58, 307.72], [1132.68, 310.95], [1134.05, 311.99], [1136.07, 308.48])
  for (const side of [-1, 1]) {
    const south = side > 0
    if (first && south) continue
    const from = first ? d - 17 : west ? (south ? 3.6 : 0) : south ? 0 : 4.25
    const to = east ? 10.1 : south || first ? d : d - 4.25
    function band(start: number, end: number, inner: number, outer: number, h: number, color: string) {
      const left = south ? inner : -outer,
        right = south ? outer : -inner
      const p = point(start / d, left, h),
        q = point(start / d, right, h),
        r = point(end / d, right, h),
        t = point(end / d, left, h)
      const uv = ([x, , z]: Point) => millUV(x, z)
      k.tri(p, q, r, color, [uv(p), uv(q), uv(r)])
      k.tri(p, r, t, color, [uv(p), uv(r), uv(t)])
    }
    band(from, to, half, half + 1.88, -0.019, south ? 'york:#dbccb6' : 'flags:#c9c3b7')
    band(from, to, half, half + 0.205, -0.012, 'grate:#867f72')
    const count = Math.ceil((to - from) / 0.925)
    for (let i = 0; i < count; i++) {
      const x = from + (i * (to - from)) / count
      band(
        x,
        x + (to - from) / count - 0.014,
        half + 0.023,
        half + 0.19,
        0.003,
        i % 5 ? 'flags:#bbb5a7' : 'flags:#aea798'
      )
    }
    band(from, to, half - 0.23, half - 0.151, -0.001, 'marking:#d4b461')
    if (!south) band(from, to, half - 0.369, half - 0.297, -0.001, 'marking:#d4b461')
    for (let x = from + 2.6; x < to - 0.5; x += 22.25) {
      band(x, x + 0.48, half - 0.396, half + 0.012, 0.004, 'metal:#504d49')
      band(x + 0.043, x + 0.437, half - 0.36, half - 0.031, 0.008, 'grate:#717270')
    }
  }
  if (first) k.at(a[0], 0, a[1], yawOf(a, b), () => k.at(d - 15.8, 0, -5.32, Math.PI, () => lamp(k)))
  if (!willis) return
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    // OSM n6330816850 identifies a bin. The photos put the pair by
    // the No. 4/6 party line, on either side of the lamp.
    for (const x of [2.682, 3.981]) k.at(x, 0, 4.777, 0, () => bin(k))
    for (const x of [6.42, 14.93])
      for (const offset of [-0.2, 0.2]) k.box(x + offset, -0.02, 5.47, 0.097, 0.027, 4.6, 'pavers:#89796a')
    cycleParking(k)
    for (const x of [3.336, 37.72]) k.at(x, 0, 4.78, 0, () => lamp(k))
    for (const x of [8.38, 45.56]) k.at(x, 0, -3.25, Math.PI, () => lamp(k))
    // Portable board beside Arjuna's display. Position and lettering estimated
    // from the owner's photograph. Leave the centre doorway open.
    k.at(25.83, -0.037, 6.83, -0.46, () => {
      for (const s of [-1, 1]) {
        k.box(0, 0.51, s * 0.111, 0.563, 0.902, 0.037, '#c99b55', s * -0.23)
        k.box(0, 0.51, s * 0.136, 0.509, 0.851, 0.014, '#354144', s * -0.23)
        for (const x of [-0.26, 0.26]) k.box(x, 0.44, s * 0.126, 0.04, 0.931, 0.04, '#be9056', s * -0.23)
      }
      k.sign(0, 0.657, -0.126, 0.46, 0.135, 'TODAY', '#354144', '#f9e6b9', Math.PI, { font: 'Georgia' })
      for (const y of [0.33, 0.4, 0.47])
        k.box(0, y, -0.15 + (y - 0.51) * 0.235, 0.31 + 0.046 * Math.sin(y * 40), 0.013, 0.012, '#c5c6b5')
    })
  })
}
