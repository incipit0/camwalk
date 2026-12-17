import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { stationArcade } from '../regional/stationSquare'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// One Station Square. The planning report (§§8.28–42) gives the setbacks
// and overall heights. The letting brochure shows the south wall on p.2,
// the eight shop bays on p.8 and the skewed corner on the p.9 floor plan.
// https://democracy.cambridge.gov.uk/documents/s20052/121608FUL%20-%20Committee%20Report.pdf
// https://s3-eu-west-1.amazonaws.com/agents-society-assets-files/7d369586fa13e4362fd1ad981868b833-1016138-one-station-square-brochure-v15.pdf#page=8
// https://assets.ctfassets.net/2u48p9m6vmwh/73820fee-a1f8-4f87-ad4d-1549b277ee03/188411117c456ba42493761be7f79261/BROCHURE_20018974.pdf#page=1
// https://www.geograph.org.uk/photo/6530414
const stone = 'portland:#d4c4ac',
  bronze = 'metal:#746558',
  frame = 'metal:#353534',
  glazing = 'glass:#7995ae'
const ledge = 18.9
const shops = [
  'CAFFÈ NERO',
  'CAFFÈ NERO',
  'GREGGS',
  'GREGGS',
  'wasabi',
  '★ PRET ★',
  '★ PRET ★',
  'Sainsbury’s Local',
]

// The mapped ring follows the outer colonnade. Intersect the parallel
// offsets of its five walls to close the inner glazing line at each corner.
// Only the rendering shell moves. The public walk stays outside the piers.
function recessed({ points }: Feature) {
  const normal = points.map((a, i) => {
    const b = points[(i + 1) % points.length]
    const d = length(a, b)
    return [(b[1] - a[1]) / d, (a[0] - b[0]) / d]
  })
  return points.map(([x, z], i): Vec2 => {
    const [u, v] = normal[i],
      [a, b] = normal.at(i - 1)!
    const scale = 3.2 / (1 + a * u + b * v)
    return [x + (a + u) * scale, z + (b + v) * scale]
  })
}

// The three upper office floors sit behind projecting vertical fins on
// the square, with much closer horizontal sunshades facing Station Road.
function office(k: Kit, x: number, w: number, louvres = false) {
  const base = 7.36,
    step = 3.57
  for (let i = 0; i < 3; i++) {
    const y = base + i * step
    k.box(x, y + step / 2, -0.39, w, step, 0.14, i === 1 ? 'glass:#718da6' : glazing)
    k.box(x, y + 0.39, -0.282, w, 0.76, 0.075, 'glass:#526981')
    k.box(x, y + 0.798, -0.223, w, 0.056, 0.075, frame)
  }
  if (louvres) {
    const count = Math.max(1, Math.round(w / 2.88))
    for (let i = 1; i < 2 * count; i++)
      k.box(
        x + w * (i / (2 * count) - 0.5),
        12.72,
        i % 2 ? -0.26 : -0.08,
        i % 2 ? 0.063 : 0.18,
        10.72,
        i % 2 ? 0.14 : 0.57,
        i % 2 ? frame : stone
      )
    for (let i = 0; i < 15; i++) k.box(x, 7.62 + i * 0.706, 0.022, w, 0.093, 0.646, bronze, 0.106)
  } else {
    for (let j = 1; j < 6; j++) k.box(x + w * (j / 6 - 0.5), 12.72, -0.038, 0.153, 10.72, 0.63, stone)
  }
}

function doors(k: Kit, x: number, z: number) {
  for (const s of [-1, 1]) {
    k.box(x + s * 0.946, 1.29, z, 0.082, 2.58, 0.134, frame)
    k.cyl(x + s * 0.143, 1.16, z + 0.111, 0.022, 0.022, 0.82, 'metal:#d0cabe', 8)
  }
  k.box(x, 2.58, z, 1.975, 0.127, 0.177, frame)
  k.box(x, 1.28, z, 0.047, 2.56, 0.1, frame)
  k.box(x, 0.132, z, 1.87, 0.19, 0.091, bronze)
}

// Small round tables and bentwood chairs in the shelter of the first two
// bays. Keep the furniture behind the column line and away from the doors.
function cafeTable(k: Kit, x: number) {
  const cane = 'metal:#bb9964'
  k.cyl(x, 0.39, -1.25, 0.036, 0.056, 0.75, frame, 8)
  k.cyl(x, 0.048, -1.25, 0.23, 0.25, 0.068, frame, 12)
  k.cyl(x, 0.77, -1.25, 0.358, 0.358, 0.057, '#d9c9a7', 16)
  for (const s of [-1, 1]) {
    const seat = x + s * 0.64
    k.cyl(seat, 0.46, -1.25, 0.222, 0.213, 0.058, '#554238', 12)
    for (const j of [-1, 1]) {
      const z = -1.25 + j * 0.146
      k.rod(seat + s * 0.166, 0.02, z, seat + s * 0.2, 0.883, z, 0.019, cane)
      k.rod(seat - s * 0.166, 0.02, z, seat - s * 0.124, 0.465, z, 0.019, cane)
    }
    k.box(seat + s * 0.2, 0.789, -1.25, 0.052, 0.198, 0.329, '#715745')
  }
}

function shop(k: Kit, x: number, w: number, i: number) {
  const name = shops[i]
  const display = i < 2 ? 'cafeWindow:#927e69' : i === 7 ? 'shopWindow:#a7a692' : 'restaurantWindow:#7a716a'
  k.box(x, 2.48, -3.106, w, 5.06, 0.183, stone)
  k.box(x, 5.98, -3.132, w, 2.06, 0.12, glazing)
  for (let j = -2; j <= 2; j++) k.box(x + (j * w) / 6, 5.98, -3.035, 0.061, 2.02, 0.09, frame)
  // A deep dark surround and display glass project half a metre from the
  // masonry. The fascia is inside the glass, below the clerestory.
  k.box(x, 2.27, -2.812, w - 1.26, 4.56, 0.553, frame)
  k.box(x, 2.218, -2.508, w - 1.51, 4.435, 0.076, display)
  for (const s of [-1, 1]) k.box(x + (s * (w - 1.51)) / 4, 2.223, -2.45, 0.046, 4.428, 0.048, frame)
  if (i !== 1 && i !== 3 && i !== 6) doors(k, x, -2.41)
  const colour = i === 4 ? '#e0fab5' : i === 7 ? '#ff9a44' : '#fff6e5'
  const fascia = i === 5 || i === 6 ? '#76313b' : i === 4 ? '#36513e' : '#343738'
  k.sign(x, 3.56, -2.409, i === 7 ? 5.52 : 3.32, 0.784, name, fascia, colour, 0, {
    font: i === 5 || i === 6 ? 'Georgia' : 'Arial',
    weight: i < 2 ? 800 : 700,
    tracking: 0.04,
  })
  if (i < 2) for (const s of [-1, 1]) cafeTable(k, x + s * 2.32)
  if (i === 2 || i === 3)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        k.box(x - 1.99 + a * 0.137, 3.56 + b * 0.137, -2.402, 0.229, 0.229, 0.021, '#f4b642')
  // Menu and poster panels beside the jambs, with their borders behind
  // the reflecting outer pane. Leave the full door width transparent.
  if (i !== 3 && i !== 6) {
    const u = x + (i % 2 ? -2.29 : 2.29)
    k.box(u, 1.65, -2.425, 0.784, 1.109, 0.041, fascia)
    k.box(u, 1.76, -2.397, 0.678, 0.74, 0.018, i === 7 ? '#be5033' : '#d8bd8c')
    for (let j = 0; j < 3; j++) k.box(u, 1.182 + j * 0.074, -2.396, 0.54, 0.025, 0.018, colour)
  }
  k.box(x, 3.535, -2.368, w - 1.48, 1.79, 0.012, 'plateGlass:#bccee3')
  const blade = x - w / 2 + 0.43
  k.box(blade, 3.85, 0.234, 0.133, 0.61, 0.81, frame)
  for (const side of [-1, 1]) k.box(blade + side * 0.07, 3.85, 0.234, 0.012, 0.142, 0.236, colour)
}

function square(k: Kit, w: number) {
  const step = (w - 5.8) / 8
  stationArcade(k, step)
  // Short return between the recessed corner of the lobby and the café.
  k.box(2.43, 3.45, -3.074, 2.81, 7.09, 0.208, glazing)
  k.box(2.43, 4.29, -2.938, 2.81, 0.169, 0.12, frame)
  k.box(1.271, 3.45, -2.95, 0.108, 7.09, 0.124, bronze)
  office(k, 1.9, 3.8, true)
  office(k, w - 1, 2, true)
  for (let i = 0; i <= 8; i++) {
    const x = 3.8 + i * step
    k.box(x, 9, -0.276, 0.78, 18.18, 0.697, stone)
    k.box(x, 9, 0.078, 0.055, 18.18, 0.025, frame)
    if (i === 8) break
    office(k, x + step / 2, step - 0.76)
    shop(k, x + step / 2, step, i)
  }
}

// The entrance occupies the middle of three wide frames on Station Road.
// The side glazing turns back beneath the overhang.
function road(k: Kit, w: number) {
  const step = w / 3
  for (let i = 0; i < 3; i++) {
    const x = step * (i + 0.5)
    office(k, x, step - 0.13, true)
    const lobby = i === 1
    // Stop the recessed glass at the flanking walls, leaving the stone
    // and brise-soleil above it on the full outer footprint.
    const left = i === 0 ? 0.85 : 0,
      right = i === 2 ? 2.6 : 0
    const width = step - left - right,
      centre = x + (left - right) / 2
    k.box(centre, 3.49, -2.04, width, 7.1, 0.325, lobby ? 'glass:#52676c' : 'glass:#617b87')
    if (!lobby)
      k.box(centre, 2.11, -1.834, width - 0.76, 4.25, 0.077, i === 2 ? 'cafeWindow:#938571' : 'glass:#445866')
    for (let j = -3; j <= 3; j++) k.box(centre + (j * width) / 8, 3.49, -1.773, 0.065, 7.06, 0.068, frame)
    k.box(centre, 4.28, -1.743, width, 0.11, 0.119, frame)
    if (lobby) {
      doors(k, x, -1.668)
      k.sign(x, 4.98, -1.708, 3.1, 1.046, 'ONE', 'transparent', '#f2ebd9', 0, {
        font: 'Arial',
        weight: 500,
        tracking: 0.11,
      })
      k.sign(x, 3.97, -1.619, 3.64, 0.417, 'STATION SQUARE', '#354445', '#f2ebd9', 0, {
        font: 'Arial',
        weight: 700,
        tracking: 0.1,
      })
    }
    if (i) {
      k.box(x - step / 2, 9, -0.371, 0.69, 18.18, 0.89, stone)
      k.box(x - step / 2, 9, 0.085, 0.057, 18.18, 0.03, bronze)
    }
  }
}

function side(k: Kit, w: number, north: boolean) {
  const n = Math.round(w / 8.36),
    step = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * step
    office(k, x, step - 0.56, north || i === n - 1)
    k.box(x - step / 2, 9, -0.31, 0.58, 18.18, 0.72, stone)
    k.box(x, 3.47, -0.67, step, 7.06, 0.38, stone)
    const service = !north && i === 1
    if (service) {
      k.box(x, 2.18, -0.442, step - 0.95, 4.39, 0.13, frame)
      for (let j = 0; j < 19; j++) k.box(x, 0.19 + 0.219 * j, -0.346, step - 0.95, 0.071, 0.099, bronze)
    } else {
      k.box(x, 2.17, -0.433, step - 1.06, 4.36, 0.14, north ? 'shopWindow:#efe7cf' : glazing)
      for (const s of [-1, 1]) k.box(x + (s * step) / 6, 2.17, -0.34, 0.069, 4.41, 0.13, frame)
    }
    k.box(x, 5.95, -0.414, step - 0.63, 1.86, 0.135, glazing)
  }
}

const model: BuildingDetail = {
  id: 'w455715705',
  name: 'One Station Square',
  aliases: ['1 Station Square', '1 The Square'],
  view: [1285.2, 1077.6, 1290.2, 1056.85, 6.8],
  eaves: 22.5,
  roofRise: 0,
  wall: stone,
  shell(f) {
    return { ...f, points: recessed(f) }
  },
  // The fifth floor and louvred roof enclosure follow the inset shell.
  facade(k, { w }) {
    k.box(0, 20.52, 0.041, w, 3.37, 0.085, glazing)
    const panels = Math.round(w / 1.42)
    for (let j = 0; j < panels; j++) k.box(w * (j / panels - 0.5), 20.53, 0.128, 0.082, 3.44, 0.14, frame)
    k.box(0, 22.2, 0.42, w + 0.43, 0.313, 1.32, bronze)
    k.box(0, 23.505, -2.98, w - 4.73, 2.08, 0.18, frame)
    for (let j = 0; j < 9; j++) k.box(0, 22.61 + 0.226 * j, -2.858, w - 4.72, 0.073, 0.158, 'metal:#989c9c')
    return true
  },
  extra(k, f) {
    const inner = recessed(f)
    f.points.forEach((a, i) => {
      const j = (i + 1) % f.points.length,
        b = f.points[j],
        w = length(a, b)
      // The sill, soffit and terrace bridge the two skewed rings without
      // overlapping the paving at the street corner.
      for (const y of [0.009, 6.984, ledge]) {
        const point = ([x, z]: Vec2): [number, number, number] => [x, y, z]
        k.tri(point(a), point(b), point(inner[i]), stone)
        k.tri(point(b), point(inner[j]), point(inner[i]), stone)
      }
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(w / 2, 7.174, -0.18, w + 0.03, 0.398, 0.51, stone)
        k.box(w / 2, 18.486, -0.16, w + 0.13, 0.828, 0.64, stone)
        if (near(a, 1307.3, 1060.5)) square(k, w)
        else if (near(a, 1273.1, 1053.2)) road(k, w)
        else side(k, w, near(a, 1336.7, 996.6))
      })
    })
  },
}
export default model
