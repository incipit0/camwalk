import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { recessed } from '../regional/stationCourts'
import { face, jamb, soffit } from '../regional/stationSquareFacades'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// North side of Station Road. Oppermann Associates pp.28–29 show the
// bronze asymmetrical lights, fins, canopy grid and library as completed.
// July 2024 panoramas show the later branding, awnings and glazed return.
// https://www.oppermann.ie/wp-content/uploads/2019/07/Oppermann-Associates-Brochure-July-2019.pdf#page=28
// https://www.google.com/maps/@?api=1&map_action=pano&pano=3tUzKLYUhfQKo2ZN9gs10Q&heading=347.67&pitch=14
// https://www.google.com/maps/@?api=1&map_action=pano&pano=N90aXecEL31kAURDr6y7Wg&heading=332&pitch=16
// https://www.johnpaul.ie/case-studies/the-tamburlaine-hotel/
// https://www.geograph.org.uk/photo/7836240
// https://democracy.cambridge.gov.uk/documents/s66032/24-00943-FUL%20Clayton%20Hotel.pdf#page=3
// https://gcadesign.co.uk/portfolio/clayton-hotel-cambridge/
const stone = 'portland:#e8e1d4',
  bronze = 'metal:#8c7664',
  frame = 'metal:#433f39',
  brass = 'metal:#c9ab79',
  join = 'metal:#9e978c',
  pane = 'plateGlass:#99b1bb',
  zinc = 'metal:#8e9695'
const backing = 0.906,
  base = 4.53,
  pitch = 3.16,
  top = base + 5 * pitch + 0.21

// Drapes vary independently of the opening light. Keep the pleats behind
// the clear outer pane and return the bronze jambs into the limestone.
function bedroom(k: Kit, x: number, row: number, side: number, panel = false, publicSide = true) {
  const y = base + (row + 0.5) * pitch
  const fold = (Math.round(Math.abs(5 * x)) + 7 * row + side) % 9
  face(k, x, y, 0.018, 1.789, 2.745, publicSide ? frame : bronze)
  face(k, x, y, 0.034, 1.66, 2.621, fold < 4 ? 'glass:#486b79' : 'glass:#66838b')
  k.box(x + side * 0.223, y, 0.08, 0.069, 2.625, 0.026, bronze)
  face(k, x + side * 0.517, y + 0.121, 0.094, 0.584, 0.077, bronze)
  k.box(x, y - 1.379, 0.101, 1.795, 0.063, 0.201, bronze)
  // The recessed courtyard lights have a simpler bronze lining. The
  // projecting reveal, transparent cover and drapes face the public roads.
  if (!publicSide) return
  const width = fold < 3 ? 0.334 : fold < 6 ? 0.514 : 0.773
  for (const s of [-1, 1]) {
    const w = s === side && fold % 3 ? width * 0.62 : width
    const u = x + s * (0.811 - w / 2)
    face(k, u, y, 0.047, w, 2.582, fold % 4 ? 'metal:#668b89' : 'metal:#96a8a4')
    face(k, u + s * w * 0.274, y, 0.055, w * 0.18, 2.58, 'metal:#547b7d')
    if (w > 0.45) face(k, u - s * w * 0.221, y, 0.054, w * 0.126, 2.58, 'metal:#759997')
  }
  k.box(x, y, 0.065, 1.655, 2.6, 0.009, pane)
  for (const s of [-1, 1]) k.box(x + s * 0.861, y, 0.065, 0.057, 2.735, 0.116, bronze)
  face(k, x, y + 1.34, 0.12, 1.671, 0.062, bronze)
  if (panel) {
    const u = x + side * 1.709
    // Paired pale infill panels meet the sill at a narrow folded joint.
    k.box(u, y, 0.051, 1.632, 2.713, 0.112, 'portland:#f5f0e7')
    face(k, u + side * 0.219, y, 0.112, 0.013, 2.705, join)
    face(k, u, y - 1.351, 0.118, 1.637, 0.032, join)
  }
}

function slot(k: Kit, x: number, side: number) {
  face(k, x, (top + base) / 2, 0.013, 2.87, top - base, frame)
  for (let row = 0; row < 5; row++) {
    const y = base + (row + 0.5) * pitch
    face(k, x, y, 0.057, 2.755, 2.744, row % 3 ? 'glass:#456275' : 'glass:#374c5c')
    const width = row % 2 ? 0.443 : 0.662
    for (const s of [-1, 1]) {
      const u = x + s * (1.359 - width / 2)
      face(k, u, y, 0.071, width, 2.71, 'metal:#596f72')
      for (const edge of [-1, 1]) face(k, u + edge * width * 0.27, y, 0.082, 0.078, 2.697, 'metal:#748f8d')
    }
    k.box(x, y, 0.094, 2.746, 2.742, 0.012, pane)
    face(k, x + side * 0.518, y, 0.121, 0.061, 2.746, bronze)
    face(k, x, y - 1.367, 0.135, 2.78, 0.067, bronze)
  }
  for (const s of [-1, 1]) {
    jamb(k, x + s * 1.401, (top + base) / 2, 0.129, 0.245, top - base, bronze)
    k.box(x + s * 1.589, (top + base) / 2, 0.113, 0.364, top - base, 0.264, stone)
  }
}

function pier(k: Kit, x: number, w: number, h = base) {
  k.box(x, h / 2 - 0.066, 0.12, w, h + 0.132, 0.319, stone)
  const n = Math.round(h / 1.117)
  for (let i = 1; i < n; i++) face(k, x, (h * i) / n, 0.286, w - 0.008, 0.013, join)
  k.box(x, h + 0.121, 0.212, 0.136, 0.271, 0.202, zinc)
  soffit(k, x, h - 0.016, 0.23, 0.107, 0.134, '!#ffefcd')
  face(k, x, 0.463, 0.288, 0.182, 0.199, join)
  face(k, x, 0.459, 0.295, 0.137, 0.119, 'metal:#707266')
}

// Folding awning with a shallow scalloped motif taken from the pale
// patterned cloth on the two bays closest to the canopy.
function awning(k: Kit, x: number, w: number, patterned: boolean) {
  const sage = 'metal:#8ab7a8'
  const fabric = patterned ? 'metal:#f1eee0' : sage
  const low = 3.136,
    lip = 1.534
  const point = (u: number, v: number, delta = 0): [number, number, number] => [
    x + u,
    low + 0.936 * v + delta,
    lip - 1.352 * v,
  ]
  k.tri(point(-w / 2, 1), point(w / 2, 1), point(w / 2, 0), fabric)
  k.tri(point(w / 2, 0), point(-w / 2, 0), point(-w / 2, 1), fabric)
  face(k, x, low - 0.062, lip, w, 0.128, fabric)
  face(k, x, low - 0.119, lip + 0.007, w, 0.026, patterned ? sage : 'metal:#5c8a80')
  k.box(x, 4.105, 0.183, w, 0.121, 0.167, bronze)
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.047)
    jamb(k, u, low - 0.035, 0.84, 1.385, 0.066, bronze)
    k.tri(point(u - x, 0, -0.052), point(u - x, 1, -0.052), point(u - x, 1, -0.103), bronze)
    k.tri(point(u - x, 1, -0.103), point(u - x, 0, -0.097), point(u - x, 0, -0.052), bronze)
  }
  if (!patterned) return
  const n = Math.floor(w / 0.421)
  for (let i = 0; i < n; i++) {
    const u = w * ((i + 0.5) / n - 0.5)
    for (let j = 0; j < 3; j++) {
      const v = j * 0.272 + 0.041 + (i % 2) * 0.104
      for (const s of [-1, 1]) {
        const tip = point(u + s * 0.135, v + 0.138, 0.009)
        const tint = s === 1 ? 'metal:#7eaaa1' : 'metal:#98ac8e'
        k.tri(point(u, v, 0.009), point(u + s * 0.019, v + 0.125, 0.009), tip, tint)
      }
    }
  }
}

function lamp(k: Kit, x: number, y: number, z: number) {
  const drop = 4.354 - y
  face(k, x, y + drop / 2, z, 0.022, drop, brass)
  soffit(k, x, 4.337, z, 0.146, 0.146, brass)
  for (let j = 0; j < 3; j++) {
    const width = j === 1 ? 0.581 : 0.425
    const v = y - j * 0.148
    face(k, x, v, z + 0.025, width, 0.157, bronze)
    face(k, x, v, z + 0.036, width - 0.043, 0.115, j === 1 ? '!#ffefbb' : '!#ebb574')
    if (j === 1) for (const s of [-1, 1]) face(k, x + s * width * 0.306, v, z + 0.052, 0.024, 0.144, brass)
  }
}

// Oppermann p.29 shows the charcoal panelled walls of the library and
// the warmer walnut and pale curtains of the adjoining lounge. The exact
// arrangement behind each window and the framed prints are estimates.
type Lining = 'charcoal' | 'walnut' | 'curtain'

function lining(k: Kit, x: number, w: number, finish: Lining) {
  if (finish === 'curtain') {
    face(k, x, 1.537, -0.843, w, 3.158, 'glass:#607679')
    const folds = Math.ceil(w / 0.295)
    for (let i = 0; i < folds; i++) {
      const u = x + ((i + 0.5) / folds - 0.5) * w
      k.box(u, 1.552, -0.797, (w / folds) * 0.794, 3.104, 0.077, i % 3 ? 'metal:#b8b6a4' : 'metal:#cccbbb')
    }
    return
  }
  const dark = finish === 'charcoal'
  const wood = dark ? 'metal:#35423f' : 'metal:#76432e'
  const moulding = dark ? 'metal:#4e5b53' : 'metal:#956043'
  face(k, x, 1.545, -0.839, w, 3.178, wood)
  const panels = Math.max(2, Math.round(w / 1.1))
  for (let i = 1; i < panels; i++)
    k.box(x + (i / panels - 0.5) * w, 1.565, -0.812, 0.059, 3.087, 0.073, moulding)
  for (const y of [0.812, 2.551]) face(k, x, y, -0.766, w, 0.078, moulding)
  for (let i = dark ? 0 : 1; i < panels; i += 2) {
    const u = x + ((i + 0.5) / panels - 0.5) * w
    k.box(u, 1.821, -0.796, 0.568, 0.665, 0.074, brass)
    face(k, u, 1.821, -0.749, 0.519, 0.614, 'metal:#eee3cb')
    face(k, u, 1.821, -0.741, 0.37, 0.457, i % 3 ? 'metal:#856b50' : 'metal:#596e70')
    face(k, u, 1.737, -0.733, 0.369, 0.116, 'metal:#b69e7a')
    face(k, u, 2.256, -0.727, 0.248, 0.044, '!#ffe5aa')
  }
}

// The original brasserie and lounge use folding bronze-framed glazing.
// Chairs, shaded lamps and brass-edged tables sit inside the glass line.
function lounge(k: Kit, x: number, w: number, shade?: 'sage' | 'print', finish?: Lining) {
  const n = Math.ceil(w / 1.44)
  if (finish) lining(k, x, w - 0.024, finish)
  else k.box(x, 1.534, -0.849, w - 0.024, 3.155, 0.057, 'cafeWindow:#664e3c')
  face(k, x, 3.684, -0.783, w, 1.259, 'glass:#385156')
  k.box(x, 2.126, 0.12, w, 4.271, 0.025, pane)
  for (let j = 0; j <= n; j++) {
    const u = x + (j / n - 0.5) * w
    k.box(u, 2.142, 0.162, 0.061, 4.322, 0.083, frame)
    face(k, u + 0.017, 2.145, 0.211, 0.013, 4.26, brass)
    if (j === 0 || j === n) jamb(k, u, 2.136, -0.359, 1.013, 4.302, bronze)
  }
  for (const y of [0.088, 2.694, 4.184]) {
    face(k, x, y, 0.196, w, 0.106, frame)
    face(k, x, y + 0.03, 0.213, w, 0.02, bronze)
  }
  for (let i = 0; i < Math.floor(w / 1.96); i++) {
    const u = x + ((i + 0.5) / Math.floor(w / 1.96) - 0.5) * w
    lamp(k, u, 2.506, -0.586)
    k.box(u, 0.717, -0.549, 0.943, 0.074, 0.264, brass)
    face(k, u, 0.353, -0.513, 0.076, 0.674, frame)
    face(k, u, 0.058, -0.441, 0.396, 0.082, bronze)
    // The fine-edged white cups catch the light just above the brass rim.
    face(k, u, 0.778, -0.508, 0.22, 0.034, 'metal:#ddd6c5')
    face(k, u, 0.842, -0.511, 0.134, 0.096, 'metal:#e8e1cc')
    face(k, u, 0.887, -0.506, 0.14, 0.026, brass)
    for (const s of [-1, 1]) {
      const seat = u + s * 0.543
      const tint = i % 2 ? 'metal:#7a373a' : 'metal:#54716c'
      face(k, seat, 0.646, -0.261, 0.413, 0.457, tint)
      k.box(seat, 0.444, -0.415, 0.434, 0.079, 0.412, bronze)
      face(k, seat, 0.871, -0.246, 0.406, 0.026, brass)
      for (const side of [-1, 1]) {
        const leg = seat + side * 0.155
        face(k, leg, 0.427, -0.245, 0.043, 0.867, bronze)
        face(k, leg, 0.224, -0.593, 0.043, 0.458, bronze)
      }
    }
  }
  if (shade) awning(k, x, w, shade === 'print')
}

function entrance(k: Kit) {
  // A glimpse into the book-lined lounge to the west of the fixed
  // entrance. Layered glass keeps the pair of hanging lights visible.
  k.box(0, 1.662, -0.852, 3.186, 3.411, 0.052, 'cafeWindow:#433533')
  face(k, 0, 3.791, -0.756, 7.08, 1.038, frame)
  face(k, 2.531, 3.237, -0.857, 1.912, 0.339, frame)
  lining(k, 2.531, 1.912, 'charcoal')
  face(k, -2.487, 1.962, -0.691, 1.853, 3.995, 'metal:#353331')
  for (let i = 0; i < 6; i++) {
    const y = 0.688 + i * 0.393
    face(k, -2.485, y, -0.474, 1.706, 0.063, bronze)
    soffit(k, -2.485, y + 0.019, -0.56, 1.719, 0.212, bronze)
    face(k, -2.485, y + 0.051, -0.661, 1.658, 0.047, '!#cf8c4a')
    for (let j = 0; j < 18; j++) {
      const n = (i * 3 + j * 7) % 11,
        u = -2.485 + (j - 8.5) * 0.089,
        h = 0.202 + n * 0.012
      const colour = ['metal:#ab5433', 'metal:#8c4b2a', 'metal:#9a7753', brass, 'metal:#7e6948'][n % 5]
      k.box(u, y + 0.03 + h / 2, -0.581, 0.084, h, 0.068, colour)
      if (n % 3) face(k, u, y + 0.092, -0.539, 0.071, 0.015, brass)
    }
  }
  face(k, -2.485, 3.024, -0.47, 1.775, 0.066, bronze)
  for (const u of [-3.348, -2.486, -1.628]) face(k, u, 1.824, -0.461, 0.069, 2.564, frame)
  // Fluted brass reception desk glimpsed behind the right-hand glazing.
  k.box(2.49, 0.516, -0.531, 1.631, 0.949, 0.27, 'metal:#a48352')
  k.box(2.49, 1.006, -0.52, 1.683, 0.071, 0.314, brass)
  for (let i = -9; i <= 9; i++) k.box(2.49 + i * 0.083, 0.515, -0.391, 0.039, 0.9, 0.042, 'metal:#d2b775')
  for (const s of [-1, 1]) {
    lamp(k, s * 1.042, 3.259, -0.39)
    jamb(k, s * 3.456, 2.136, -0.354, 1.047, 4.293, frame)
    face(k, s * 0.903, 1.34, -0.44, 0.057, 2.629, frame)
    for (let j = 0; j < 7; j++) face(k, s * (0.192 + j * 0.192), 1.199, 0.223, 0.084, 0.056, 'metal:#dfdbce')
    k.box(s * 0.168, 1.28, 0.274, 0.043, 1.22, 0.051, brass)
    for (const y of [0.756, 1.816]) jamb(k, s * 0.168, y, 0.212, 0.145, 0.045, brass)
  }
  k.box(0, 2.1, 0.146, 7.1, 4.31, 0.024, pane)
  for (const u of [-3.44, -1.54, 0, 1.54, 3.44]) k.box(u, 2.006, 0.184, 0.091, 4.08, 0.096, frame)
  for (const y of [0.096, 2.77]) k.box(0, y, 0.181, 7.05, 0.102, 0.104, bronze)
  for (const s of [-1, 1]) {
    face(k, s * 1.482, 1.387, 0.215, 0.029, 2.714, brass)
    face(k, s * 3.078, 1.464, 0.184, 0.392, 0.537, bronze)
    for (let j = -2; j <= 2; j++)
      face(k, s * 3.078, 1.491 + j * 0.063, 0.197, j % 2 ? 0.182 : 0.26, 0.021, brass)
  }

  // The entrance fins meet the canopy. Cross rails read through the
  // overhead glass, including on the two signed approach elevations.
  face(k, 0, 6.056, 0.027, 7.073, 2.908, 'glass:#38535e')
  for (let j = -14; j <= 14; j++)
    face(k, j * 0.236, 6.013, 0.061, j % 2 ? 0.182 : 0.205, 2.768, j % 2 ? 'metal:#889d96' : 'metal:#758d8d')
  k.box(0, 6.031, 0.093, 7.046, 2.835, 0.022, pane)
  for (let j = -3; j <= 3; j++) {
    k.box(j * 1.15, 6.024, 0.364, 0.077, 2.976, 0.738, bronze)
    face(k, j * 1.15 + 0.025, 6.02, 0.741, 0.018, 2.94, 'metal:#cac0b2')
    k.box(j * 1.15, 4.09, 2.08, 0.057, 0.079, 4.08, frame)
  }
  for (let j = 1; j <= 3; j++) k.box(0, 4.101, j * 1.019, 7.002, 0.071, 0.058, bronze)
  k.box(0, 4.202, 2.086, 7.03, 0.061, 4.08, 'plateGlass:#bdcec9')
  function fascia(w: number, side = 0) {
    k.box(0, 4.274, 0, w, 0.531, 0.164, 'metal:#682c30')
    // Centre the side lettering on the exposed span outside the stone jambs.
    const width = w - (side ? 0.36 : 0.082)
    k.sign(-side * 0.133, 4.274, 0.089, width, 0.471, 'CLAYTON HOTEL', '#55212b', '#fff3df', 0, {
      font: 'Arial',
      weight: 550,
      tracking: 0.165,
      height: 0.78,
      raised: true,
    })
    for (const y of [4.028, 4.52]) face(k, 0, y, 0.092, w - 0.018, 0.023, bronze)
  }
  k.at(0, 0, 4.085, 0, () => fascia(7.17))
  for (const s of [-1, 1]) k.at(s * 3.504, 0, 2.069, (s * Math.PI) / 2, () => fascia(4.04, s))
}

// Recessed decorative metalwork in the last bay by Microsoft, against
// a closed back panel within the surveyed west edge of the foyer.
function screen(k: Kit) {
  const c = -19.7
  k.box(c, 2.194, -0.791, 6.55, 4.575, 0.15, 'portland:#c7bead')
  for (const s of [-1, 1]) jamb(k, c + s * 3.21, 2.23, -0.368, 1.021, 4.581, frame)
  for (let j = -4; j <= 4; j++) {
    const u = c + j * 0.672
    face(k, u, 2.329, -0.623, 0.023, 4.27, join)
    for (const s of [-1, 1]) {
      const b = u + s * 0.248
      const tint = s > 0 ? 'metal:#988d46' : 'metal:#b4b064'
      k.box(b, 2.757, -0.293, 0.044, 3.095, 0.277, tint)
      face(k, b - s * 0.096, 2.779, -0.239, 0.043, 2.887, tint)
      k.tri([b, 1.227, -0.163], [b - s * 0.169, 1.221, -0.163], [b - s * 0.121, 1.897, -0.256], tint)
      k.tri([b, 4.242, -0.163], [b - s * 0.128, 4.237, -0.163], [b - s * 0.121, 3.551, -0.256], tint)
    }
    k.box(u, 1.195, -0.352, 0.555, 0.061, 0.494, bronze)
  }
  for (const y of [1.154, 4.252]) soffit(k, c, y, -0.48, 6.022, 0.558, bronze)
}

function street(k: Kit, w: number) {
  k.box(0, (top + base) / 2, -0.092, w + 0.044, top - base, 0.184, stone)
  for (let i = 0; i < 5; i++) face(k, 0, base + i * pitch + 0.038, 0.008, w, 0.013, join)
  for (const s of [-1, 1]) {
    slot(k, s * 10.17, s)
    for (let row = 0; row < 5; row++) {
      bedroom(k, s * (row ? 6.42 : 6.18), row, -s, true)
      if (row) bedroom(k, s * 2.09, row, -s)
      bedroom(k, s * (row === 4 || row === 0 ? 13.3 : 14.69), row, s, true)
      bedroom(k, s * (row === 0 ? 18.7 : 18.4), row, -s)
    }
    for (const u of [3.72, 8.38, 11.96, 16.11, w / 2 - 0.37]) pier(k, s * u, 0.748)
    lounge(k, s * 6.05, 3.962, 'print', s < 0 ? 'charcoal' : 'walnut')
    lounge(k, s * 10.17, 2.876, undefined, s < 0 ? 'curtain' : undefined)
    lounge(k, s * 14.035, 3.462, 'sage', s < 0 ? undefined : 'curtain')
    for (let j = 0; j < 3; j++)
      face(k, s * (20.712 + j * 1.017), (top + base) / 2, 0.011, 0.014, top - base, join)
  }
  lounge(k, 19.7, 6.47, 'sage', 'charcoal')
  screen(k)
  entrance(k)
}

// The view towards the station has a short solid return then a slot.
// Beyond it the meeting rooms and restaurant share a two-storey screen,
// with just four rows of guest windows above, unlike Station Road.
function east(k: Kit, w: number) {
  const corner = -w / 2,
    slit = corner + 9.397,
    start = slit + 1.602,
    span = (w / 2 - 0.352 - start) / 6
  k.box((corner + start) / 2, (top + base) / 2, -0.092, start - corner, top - base, 0.184, stone)
  k.box((start + w / 2) / 2, (top + base + pitch) / 2, -0.092, w / 2 - start, top - base - pitch, 0.184, stone)
  for (let j = 0; j < 5; j++) bedroom(k, corner + 1.966, j, -1)
  for (let j = 0; j < 3; j++)
    face(k, corner + 3.955 + j * 1.206, (top + base) / 2, 0.008, 0.012, top - base, join)
  slot(k, slit, 1)
  pier(k, corner + 0.352, 0.705)
  pier(k, corner + 4.148, 0.5)
  pier(k, slit - 1.569, 0.486)
  lounge(k, corner + 2.304, 3.281, 'sage')
  lounge(k, corner + 5.98, 3.278, 'print', 'walnut')
  lounge(k, slit, 2.768, 'print', 'charcoal')
  const rooms: (Lining | undefined)[] = [undefined, 'walnut', 'curtain', undefined, 'charcoal', 'walnut']
  for (let i = 0; i <= 6; i++) {
    const u = start + i * span
    pier(k, u, 0.632, base + pitch)
    if (i === 6) break
    const x = u + span / 2,
      width = span - 0.591
    for (let row = 1; row < 5; row++) bedroom(k, x + (i % 2 ? -0.716 : 0.716), row, i % 2 ? 1 : -1, true)
    lounge(k, x, width, i === 0 ? 'print' : undefined, rooms[i])
    face(k, x, 5.844, -0.381, width, 3.186, 'glass:#3a5159')
    const n = i < 3 ? 6 : 12
    for (let j = 0; j < n; j++) {
      const v = x + width * ((j + 0.5) / n - 0.5)
      face(k, v, 5.841, -0.285, (width / n) * 0.893, 2.987, j % 3 === 1 ? 'metal:#849b9b' : 'metal:#77857f')
      k.box(v, 5.842, -0.067, 0.057, 3.126, 0.388, bronze)
    }
    k.box(x, 5.842, -0.023, width, 3.117, 0.022, pane)
    for (const s of [-1, 1]) jamb(k, x + s * (width / 2 - 0.014), 5.847, -0.316, 0.881, 3.262, frame)
    for (const y of [4.323, 7.379]) face(k, x, y, 0.146, width, 0.162, bronze)
  }
}

function ventilation(k: Kit, w: number) {
  const n = Math.floor(w / 4.102)
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    const louvre = j % 3 === 1
    const width = w / n - (louvre ? 0.688 : 1.587)
    face(k, x, 2.471, 0.026, width, 2.046, frame)
    if (louvre) {
      for (let i = 0; i < 16; i++) k.box(x, 1.554 + i * 0.123, 0.084, width - 0.048, 0.036, 0.088, bronze)
    } else {
      face(k, x, 2.471, 0.044, width - 0.139, 1.908, 'glass:#344d57')
      face(k, x, 2.471, 0.081, 0.072, 1.951, bronze)
      face(k, x, 2.99, 0.088, width, 0.074, bronze)
    }
    for (const s of [-1, 1]) jamb(k, x + s * (width / 2 - 0.028), 2.47, 0.078, 0.148, 2.052, bronze)
    k.box(x, 1.43, 0.08, width + 0.111, 0.075, 0.243, stone)
    face(k, x - w / (2 * n) + 0.024, 2.229, 0.008, 0.015, 4.561, join)
  }
}

// Set-back suites wrap the eastern corner with a narrow roof lip.
function terrace(k: Kit, w: number) {
  k.box(0, top + 1.49, -9.92, w - 6.36, 3.036, 12.73, zinc)
  k.box(13.51, top + 1.49, -25.22, 13.51, 3.036, 17.91, zinc)
  k.box(0, top + 3.021, -9.92, w - 6.19, 0.164, 13.15, frame)
  k.box(13.51, top + 3.017, -25.46, 13.79, 0.146, 18.048, frame)
  function suites(width: number) {
    const n = Math.round(width / 1.816)
    face(k, 0, top + 1.479, 0.031, width, 2.845, 'glass:#5e7076')
    for (let i = 0; i < n; i++) {
      const x = width * ((i + 0.5) / n - 0.5)
      k.box(x - width / (2 * n), top + 1.478, 0.161, 0.081, 2.92, 0.341, bronze)
    }
  }
  k.at(0, 0, -3.536, 0, () => suites(w - 6.442))
  k.at(20.492, 0, -9.922, Math.PI / 2, () => suites(12.744))
  k.at(20.287, 0, -25.22, Math.PI / 2, () => suites(17.911))
  k.at(13.51, 0, -34.197, Math.PI, () => suites(13.472))
  k.at(-6.87, 0, -16.301, Math.PI, () => suites(26.967))
  k.at(6.739, 0, -25.229, -Math.PI / 2, () => suites(17.856))
}

// The ground-floor yard keeps the mapped extent. The original L-shaped
// room wings step back above it. Estimate the inner corners from the
// aerial view in the December 2024 meeting directions.
// https://www.railfuture.org.uk/east/meetings/Railfuture-East-Anglian-Branch-Meeting-07-Dec-2024-Cambridge.pdf#page=2
const inner: Vec2 = [1238.4, 1026.85],
  west: Vec2 = [1211.95, 1021.25]
function upper(f: Feature) {
  const [a, b, c, , , front] = f.points
  return { ...f, points: [a, b, c, inner, west, front] }
}

function wall(k: Kit, a: Vec2, w: number) {
  const front = near(a, 1207.9, 1037.1)
  if (front) {
    street(k, w)
    terrace(k, w)
  } else if (near(a, 1254.1, 1047.6)) east(k, w)
  else {
    const westEnd = near(a, ...west)
    const back = near(a, 1262.8, 1010.9)
    k.box(0, top / 2 - 0.055, -0.1, w + 0.04, top + 0.11, 0.2, stone)
    const n = Math.floor(w / 3.64)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      if (!westEnd || i === n - 1)
        for (let row = 0; row < 5; row++) bedroom(k, x, row, i % 2 ? -1 : 1, false, false)
      face(k, x - w / (2 * n) + 0.017, top / 2, 0.012, 0.014, top, join)
    }
    if (back) ventilation(k, w)
  }
  k.box(0, top, 0, w + 0.073, 0.118, 0.346, stone)
  k.box(0, top + 0.52, -0.087, w, 0.877, 0.018, pane)
  face(k, 0, top + 0.973, -0.064, w, 0.048, zinc)
  const posts = Math.ceil(w / 2.36)
  for (let i = 0; i < posts; i++) face(k, w * (i / posts - 0.5), top + 0.516, -0.061, 0.029, 0.919, zinc)
}

const model: BuildingDetail = {
  id: 'w52158647',
  name: 'Clayton Hotel Cambridge',
  aliases: ['Tamburlaine Hotel', '27–29 Station Road'],
  view: [1235.54, 1063.12, 1231, 1042.35, 8.4],
  wall: stone,
  eaves: top,
  roofRise: 0,
  roof: zinc,
  shell(f) {
    // Pull back only the backing surface behind the public rooms.
    // The outside skin and all thresholds use the original survey below.
    return { ...f, points: recessed(upper(f), backing) }
  },
  extra(k, f) {
    const wing = upper(f),
      points = wing.points,
      inside = recessed(wing, backing)
    const [, , , d, e] = f.points
    const slab = ([x, z]: Vec2): [number, number, number] => [x, base, z]
    k.tri(slab(inner), slab(d), slab(e), zinc)
    k.tri(slab(inner), slab(e), slab(west), zinc)
    for (const [a, b] of [
      [d, e],
      [e, west],
    ]) {
      const w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        k.box(0, base / 2 - 0.075, -0.1, w + 0.07, base + 0.15, 0.2, stone)
        k.box(0, base, 0, w + 0.054, 0.119, 0.321, bronze)
        ventilation(k, w)
      })
    }
    points.forEach((a, i) => {
      const j = (i + 1) % points.length,
        b = points[j],
        w = length(a, b)
      // Mitre the room linings at the two end piers. The narrow sills
      // are entirely behind the surveyed edge, clear of the pavement.
      const publicRoom = i === 0 || i === 5
      for (const y of publicRoom ? [0.026, base - 0.18, top] : [top]) {
        const cap = ([x, z]: Vec2): [number, number, number] => [x, y, z]
        const material = y === top ? zinc : frame
        k.tri(cap(a), cap(b), cap(inside[i]), material)
        k.tri(cap(b), cap(inside[j]), cap(inside[i]), material)
      }
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        wall(k, a, w)
        if (publicRoom) k.box(0, base - 0.132, 0.037, w + 0.024, 0.287, 0.347, stone)
      })
    })
  },
  facade() {
    return true
  },
}
export default model
