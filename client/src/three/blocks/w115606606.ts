import type { Kit } from '../kit'
import { sheet, type Point } from '../regional/homeFinish'
import { along } from '../regional/wallFrame'
import type { BuildingDetail } from './types'

// Destructor and upper tipping bay. Historic England 1006896, amended
// 10 August 2026: segmental heads at both ends, three-light windows and
// sliding doors in the 1939 weatherboarding. The museum's May 2023 account
// identifies the dark timber. The street study carries the two roof pitches.
// https://historicengland.org.uk/listing/the-list/list-entry/1006896
// https://www.museumoftechnology.com/news/may2023/sensory-tour-report
// The division of the range, joinery colours, door widths, raised thresholds,
// light positions and number of sliders are estimates.
const red = 'brick:#db9573'
const pale = '#ede7d6'
const iron = 'metal:#433e39'
const green = '#2f4a44'
const glass = 'glass:#394552'

// A shallow segment of brickwork springs from the same level over both the
// transoms and the two leaves. Modelling in the wall frame keeps courses level.
function opening(k: Kit, x: number, low: number, spring: number, wide: number, door = false) {
  const half = wide / 2,
    mid = (low + spring) / 2,
    high = spring - low
  const point = (i: number, outer: number, z: number): Point => {
    const u = i / 5 - 1
    return [x + u * (half + outer), spring + (0.16 + outer) * (1 - u * u), z]
  }
  for (let i = 0; i < 10; i++) {
    const a = point(i, 0, 0.123),
      b = point(i + 1, 0, 0.123)
    const c = point(i, 0.15, 0.123),
      d = point(i + 1, 0.15, 0.123)
    const tint = i % 2 ? '#a8573f' : '#9b503a'
    k.tri(a, b, d, tint)
    k.tri(a, d, c, tint)
    k.tri(c, d, point(i + 1, 0.15, -0.003), tint)
    k.tri(c, point(i + 1, 0.15, -0.003), point(i, 0.15, -0.003), tint)
    k.tri(a, point(i, 0, 0.025), point(i + 1, 0, 0.025), '#614136')
    k.tri(a, point(i + 1, 0, 0.025), b, '#614136')
    k.tri([x, spring - 0.02, 0.025], point(i + 1, 0, 0.025), point(i, 0, 0.025), glass)
  }
  k.box(x, mid, 0.015, wide, high, 0.049, door ? green : glass)
  for (const side of [-1, 1]) {
    k.box(x + side * (half + 0.065), mid, 0.055, 0.13, high, 0.136, red)
    k.box(x + side * (half - 0.022), mid, 0.063, 0.046, high, 0.049, door ? green : pale)
  }
  k.box(x, spring, 0.076, wide, 0.069, 0.064, door ? green : pale)
  if (door) {
    k.box(x, mid, 0.061, 0.046, high, 0.047, '#182f29')
    for (const s of [-1, 1]) {
      const u = x + (s * wide) / 4
      k.box(u, low + 1.77, 0.056, wide * 0.38, 0.89, 0.032, glass)
      k.box(u, low + 0.67, 0.057, wide * 0.37, 0.99, 0.034, '#406059')
      k.box(x + s * 0.1, low + 1.16, 0.099, 0.041, 0.36, 0.078, 'metal:#b7ab91')
    }
  } else {
    for (const s of [-1, 1]) k.box(x + (s * wide) / 6, mid, 0.06, 0.042, high, 0.053, pale)
    k.box(x, spring - 0.44, 0.066, wide, 0.047, 0.061, pale)
    k.box(x, low, 0.073, wide + 0.24, 0.125, 0.201, 'stone:#cdbd9f')
  }
}

function ashEnd(k: Kit, w: number, foot: number) {
  const side = w * 0.19
  opening(k, w / 2, foot, foot + 2.56, w * 0.33, true)
  for (const x of [side, w - side]) opening(k, x, foot + 0.89, foot + 2.56, w * 0.205)
  k.box(w / 2, 3.27, 0.039, w, 0.18, 0.103, red)
  // High-level timber shutter vents over the ash tunnel.
  for (const x of [side, w - side]) {
    k.box(x, 6.36, 0.028, 0.72, 1.34, 0.092, iron)
    for (let i = 0; i < 8; i++)
      sheet(k, x - 0.315, x + 0.315, 5.77 + i * 0.14, 5.852 + i * 0.14, 0.08, '#655e52')
    k.box(x, 7.12, 0.04, 0.93, 0.18, 0.125, red)
  }
}

function weatherboards(k: Kit, w: number, base: number, top: number) {
  k.box(w / 2, (base + top) / 2, 0.019, w + 0.029, top - base, 0.066, '#473d36')
  for (let i = 0, low = base; low < top - 0.17; low += 0.17, i++)
    sheet(k, 0, w, low, low + 0.144, 0.054, i % 3 ? '#554940' : '#594d44')
  k.box(w / 2, base, 0.055, w, 0.155, 0.156, iron)
}

function slider(k: Kit, x: number, w: number) {
  const bottom = 1.01,
    high = 4.32
  k.box(x, bottom + high / 2, 0.095, w, high, 0.07, '#382f29')
  for (let i = 0; i < 22; i++) {
    const u = x - w / 2 + (i * w) / 22
    sheet(k, u + 0.012, u + w / 22 - 0.012, bottom, bottom + high, 0.133, i % 3 ? '#705845' : '#685444')
  }
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 4
    k.box(u, 4.6, 0.15, w * 0.42, 0.62, 0.029, glass)
    for (const d of [-1, 0, 1]) k.box(u + d * w * 0.103, 4.6, 0.17, 0.038, 0.62, 0.027, '#c4ba9d')
    for (const y of [4.28, 4.92]) k.box(u, y, 0.168, w * 0.45, 0.055, 0.034, '#c4ba9d')
    k.box(x + s * 0.14, 2.22, 0.199, 0.058, 0.47, 0.124, iron)
    k.box(u, 5.415, 0.139, 0.099, 0.335, 0.107, iron)
    k.cyl(u, 5.56, 0.199, 0.123, 0.123, 0.079, iron, 10, Math.PI / 2)
  }
  for (const u of [x - w / 2, x, x + w / 2]) k.box(u, 3.17, 0.166, 0.098, high, 0.083, '#413932')
  k.box(x, 1.018, 0.098, w + 0.16, 0.18, 0.29, 'stone:#978c78')
}

const model: BuildingDetail = {
  id: 'w115606606',
  name: 'Museum of Technology destructor and tipping bay',
  partOf: 'w115607786',
  view: [1781, -954.3, 1770.3, -965.2, 4.52],
  extra(k, { points: p }) {
    along(k, p[8], p[0], (w) => ashEnd(k, w, -0.23))
    along(k, p[6], p[7], (w) => ashEnd(k, w, -0.48))
    for (const i of [0, 1, 2, 4, 5])
      along(k, p[i], p[i + 1], (w) => {
        const lower = i === 0 || i === 5
        weatherboards(k, w, lower ? 3.24 : 1.02, lower ? 8.99 : 8.32)
        if (lower) opening(k, w / 2, 0.87, 2.69, 1.55)
        else k.box(w / 2, 5.586, 0.102, w + 0.03, 0.13, 0.158, iron)
      })
    along(k, p[3], p[4], (w) => {
      weatherboards(k, w, 1.02, 8.3)
      k.box(w / 2, 5.586, 0.104, w, 0.13, 0.16, iron)
      for (let i = 0; i < 3; i++) slider(k, ((i + 0.5) * w) / 3, 4.55)
      for (let i = 0; i <= 3; i++) k.box((i * w) / 3, 4.64, 0.066, 0.16, 7.21, 0.164, '#372f2a')
    })
  },
}
export default model
