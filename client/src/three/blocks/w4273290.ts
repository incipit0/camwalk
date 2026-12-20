import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { dressForm } from './displayForms'
import type { BuildingDetail, Elevation } from './types'

// Christ’s Lane, St Andrew’s Street elevation. The three steps in the mapped
// wall correspond to the ground-floor plan, read north to south. The original
// Metro corner, H&M and Zara use the same cream stone and bronze window fins.
// https://fmx.co.uk/wp-content/uploads/Brochure-Unit-7-8-Christs-Lane-Cambridge.pdf#page=4
// https://panterhudspith.com/project/christs-lane/
// https://panterhudspith.com/assets/media/designs/uploads/projects/project/1000x625/christs-lane-1-49167.jpg
// Estimated reveal depths, mullion spacing and window dressing.
const id = 'w4273290'
type Unit = 'Metro Bank' | 'H&M' | 'Zara'
const cream = 'portland:#f2e4ce'
const stone = 'stone:#bcb198'
const bronze = 'metal:#a18459'
const dark = 'metal:#2b2b2f'
const satin = 'metal:#aaa9a6'
const white = '#f7f6f2'
const red = '#c32334'
const navy = '#14427b'
const light = '!#fff3d0'
const sans = { font: 'Arial', height: 0.94, weight: 700 }

// Recessed full-height windows sit behind the continuous projecting lip.
// The leading light wraps the corner and projects beyond the bronze fins.
function upper(k: Kit, face: Elevation, count: number) {
  const { w, h } = face
  const half = w / 2
  k.box(0, (h + 4.17) / 2, 0.63, w, h - 4.17, 1.29, cream)
  k.box(0, 3.958, 0.71, w, 0.458, 1.46, cream)
  k.box(0, 4.204, 1.416, w, 0.168, 0.229, bronze)
  k.box(0, 4.347, 1.279, w, 0.11, 0.246, stone)
  k.box(0, h - 0.072, 0.78, w, 0.169, 1.732, stone)
  const span = w * 0.827
  const pitch = span / count
  const first = -half + 0.063
  // Pale stone around the openings is brought forward of the glazing
  // so that the shadow line changes as the sun crosses the street.
  const sill = 4.473
  const top = Math.min(8.522, h - 1.814)
  const centre = (sill + top) / 2
  const tall = top - sill
  k.box(first + span / 2, (top + h) / 2, 1.364, span, h - top, 0.188, cream)
  for (let i = 0; i < count; i++) {
    const x = first + (i + 0.5) * pitch
    const d = i === 0 ? 1.58 : 1.322
    k.box(x, centre, d - 0.036, pitch - 0.048, tall, 0.152, dark)
    k.box(x, centre, d + 0.055, pitch - 0.175, tall - 0.147, 0.046, i === 0 ? 'glass:#60787b' : 'glass:#49585e')
    k.box(x, sill + 0.11, d + 0.064, pitch - 0.113, 0.221, 0.073, 'metal:#5b5a50')
    k.box(x, top - 0.089, d + 0.072, pitch - 0.101, 0.11, 0.144, dark)
    for (const s of [-1, 1]) {
      k.box(x + s * (pitch / 2 - 0.057), centre, d + 0.062, 0.068, tall, 0.098, dark)
      if (i === 0)
        k.box(x + s * (pitch / 2 - 0.074), centre, 1.423, 0.047, tall - 0.129, 0.313, 'glass:#516570')
    }
    if (i > 0) {
      k.box(x + pitch / 2, centre, 1.458, 0.168, tall + 0.064, 0.42, cream)
      k.box(x + pitch / 2 - 0.078, centre, 1.46, 0.028, tall, 0.358, bronze)
    }
    if (i === 0) k.box(x, centre, 1.667, 0.047, tall, 0.062, dark)
    k.cyl(x, top - 0.091, d + 0.135, 0.057, 0.057, 0.035, light, 8)
  }
  k.box(first + span / 2, sill - 0.055, 1.456, span + 0.232, 0.112, 0.396, bronze)
  const end = w - span - 0.063
  k.box(half - end / 2, h / 2 + 2.182, 1.371, end, h - 4.364, 0.213, cream)
  // The beam rests on paired round columns. Positions also used by AndrewStops.
  for (const s of [-1, 1]) {
    const x = s * (half - 1.16)
    const foot = streetThreshold(k, id, face, x, 0.746)
    const bury = k.scope === 'district' ? 0.08 : 0
    k.cyl(x, 1.89 + foot / 2, 0.746, 0.265, 0.265, 3.716 - foot, cream, 20)
    k.cyl(x, 0.147 + foot - bury / 2, 0.746, 0.276, 0.276, 0.243 + bury, stone, 20)
    k.cyl(x, 3.693, 0.746, 0.275, 0.275, 0.066, bronze, 20)
  }
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    k.cyl(x, 3.716, 0.913, 0.116, 0.116, 0.043, dark, 10)
    k.cyl(x, 3.688, 0.913, 0.087, 0.087, 0.025, light, 10)
  }
}

// The angled strokes on the H&M fascia are separate raised letters.
function fashionSign(k: Kit) {
  for (const [x, y, w, h, tilt] of [
    [-0.619, 3.299, 0.128, 0.585, -0.312],
    [-0.327, 3.282, 0.134, 0.715, -0.354],
    [-0.478, 3.315, 0.546, 0.091, 0.181],
    [0.244, 3.291, 0.115, 0.677, -0.417],
    [0.389, 3.343, 0.112, 0.516, 0.08],
    [0.534, 3.327, 0.111, 0.575, -0.6],
    [0.647, 3.262, 0.115, 0.684, -0.165],
  ])
    k.box(x, y, 0.359, w, h, 0.061, red, 0, 0, tilt)
  k.sign(-0.082, 3.189, 0.397, 0.321, 0.309, '&', 'transparent', red, 0, { height: 1.177 })
}

// The pavement drops towards Christ’s Lane. Set each display and its
// doors on a single threshold, extending the lights up to the fixed fascia.
function frontage(k: Kit, w: number, shop: Unit, rise: number) {
  const bury = k.scope === 'district' ? 0.16 : 0
  const bank = shop === 'Metro Bank',
    zara = shop === 'Zara'
  const frame = bank ? satin : zara ? dark : 'metal:#827f76'
  const fascia = bank ? navy : zara ? '#393837' : '#edebe1'
  const run = (w - 2.436) / 2
  k.box(0, 1.87 + (rise - bury) / 2, 0.047, w, 3.73 + rise + bury, 0.119, frame)
  for (const s of [-1, 1]) {
    const x = s * (1.218 + run / 2)
    k.box(
      x,
      1.514 + rise / 2,
      0.137,
      run - 0.061,
      2.708 + rise,
      0.058,
      bank ? 'cafeWindow:#56667b' : zara ? 'shopWindow:#605952' : 'shopWindow:#766b60'
    )
    k.box(x, 0.115 - bury / 2, 0.24, run, 0.167 + bury, 0.373, 'stone:#848383')
    k.box(x, 0.217, 0.255, run, 0.046, 0.36, frame)
    k.box(x, 2.836 + rise, 0.23, run, 0.084, 0.38, dark)
    k.box(x, 2.79 + rise, 0.278, run - 0.15, 0.019, 0.058, light)
    for (let i = -1; i <= 1; i++) {
      const u = x + (i * run) / 3
      if (i !== 1) k.box(u + run / 6, 1.478 + rise / 2, bank ? 0.329 : 0.523, 0.022, 2.674 + rise, 0.029, frame)
      if (!bank) {
        k.box(u, 2.686 + rise, 0.25, 0.227, 0.081, 0.095, dark)
        k.cyl(u, 2.632 + rise, 0.253, 0.048, 0.054, 0.051, light, 8)
      }
    }
    if (bank) {
      k.box(x, 0.521, 0.207, run - 0.064, 0.588, 0.041, navy)
      for (const y of [0.982, 1.104]) k.box(x, y, 0.24, run - 0.066, 0.034, 0.014, white)
      k.sign(x, 1.649, 0.238, 1.296, 0.534, 'METRO BANK', 'transparent', white, 0, { ...sans, height: 0.41 })
      k.box(x, 2.135, 0.254, 0.596, 0.566, 0.038, navy)
      k.sign(x, 2.135, 0.278, 0.548, 0.543, 'M', 'transparent', red, 0, { ...sans, height: 1.25, weight: 900 })
    } else {
      k.box(x, 1.513 + rise / 2, 0.513, run - 0.061, 2.629 + rise, 0.008, 'plateGlass:#797f84')
      const tones = zara ? ['#312c28', '#ccc3aa', '#74665c'] : ['#a44939', '#525a5e', '#d4bf9e']
      const n = s < 0 ? 2 : 3
      for (let i = 0; i < n; i++) {
        const u = x + (i - (n - 1) / 2) * 1.037
        const riser = i === 1 ? 0.162 : 0.074
        k.box(u, 0.241 + riser / 2, 0.346, 0.817, riser, 0.318, fascia)
        k.at(x, 0, 0.098, 0, () =>
          dressForm(
            k,
            u - x,
            0.245 + riser,
            tones[(i + (s < 0 ? 0 : 2)) % 3],
            i === 0 ? 'skirt' : i === 1 ? 'jacket' : 'breton'
          )
        )
        k.box(u + 0.244, 0.337 + riser, 0.483, 0.158, 0.133, 0.012, white, 0.121)
      }
    }
    k.box(x - s * (run / 2 - 0.034), 1.46 + rise / 2, 0.262, 0.088, 2.856 + rise, 0.349, frame)
    k.box(x + s * (run / 2 - 0.043), 1.868 + (rise - bury) / 2, 0.214, 0.094, 3.728 + rise + bury, 0.277, frame)
    k.box(
      s * 0.591,
      1.419 + rise / 2,
      0.14,
      1.146,
      2.762 + rise,
      0.046,
      bank ? 'cafeWindow:#576371' : 'shopWindow:#524d49'
    )
    k.box(s * 0.024, 1.125, 0.197, 0.043, 2.169, 0.085, frame)
    k.box(s * 0.598, 0.145, 0.19, 1.18, 0.154, 0.071, frame)
    for (const y of [0.935, 1.02]) k.box(s * 0.603, y, 0.219, 1.145, 0.022, 0.015, white)
    if (!bank) {
      k.rod(s * 0.134, 0.852, 0.277, s * 0.134, 1.48, 0.277, 0.023, satin)
      for (const y of [0.893, 1.439]) k.rod(s * 0.134, y, 0.22, s * 0.134, y, 0.287, 0.021, satin)
    }
  }
  k.box(0, 2.282, 0.202, 2.38, 0.092, 0.146, frame)
  k.box(0, 0.052 - bury / 2, 0.181, 2.405, 0.08 + bury, 0.335, satin)
  k.at(0, rise, 0, 0, () => signs(k, w, shop, fascia))
}

function signs(k: Kit, w: number, shop: Unit, fascia: string) {
  const bank = shop === 'Metro Bank',
    zara = shop === 'Zara'
  k.box(0, 3.291, 0.207, w - 0.108, 0.85, 0.239, fascia)
  if (zara) {
    for (const x of [0, w * 0.353])
      k.sign(x, 3.305, 0.339, 2.285, 0.521, 'ZARA', 'transparent', white, 0, {
        font: 'Georgia',
        weight: 400,
        height: 0.899,
        tracking: -0.119,
        raised: true,
      })
  } else if (bank) {
    k.sign(0, 3.29, 0.339, 3.811, 0.593, 'METRO BANK', 'transparent', white, 0, sans)
  } else fashionSign(k)
  if (!bank) {
    const x = -w / 2 + 1.164
    k.box(x, 3.447, 1.278, 0.077, 0.647, 0.848, white)
    for (const s of [-1, 1])
      k.sign(
        x + s * 0.044,
        3.447,
        1.278,
        0.817,
        0.436,
        zara ? 'ZARA' : 'H&M',
        'transparent',
        zara ? '#393633' : red,
        (s * Math.PI) / 2,
        { ...sans, font: zara ? 'Georgia' : 'Arial', height: zara ? 0.5 : 0.951 }
      )
  }
}

// The inner, south-east side of Christ’s Lane. The architect’s photographs
// show tall glass returns facing St Andrew’s Street, narrow openings in the
// long buff brick walls and a limestone frame around the shop glazing.
// https://panterhudspith.com/project/christs-lane/
// https://www.johnpardeyarchitects.com/assets/Downloads/Files/John-Lewis-Cambridge-Architecture-Today.pdf#page=6
// https://www.greatercambridgeplanning.org/media/5hzcxylz/drummer-street-and-christ-s-lane.pdf#page=4
// Bay divisions, the recesses and fit-outs are estimates. Keep the units
// unnamed. The mapped shop at No. 6 is marked vacant.
const recess = 'metal:#554936'
const reveal = 'portland:#cab79a'

// One of the four short, south-west-facing walls is only 1.50 m wide.
// The general facade loop discards runs below 1.70 m, so place the whole
// set from the raw footprint. The surveyed eaves stay level above them.
function laneReturn(k: Kit, face: Elevation) {
  const { w, h } = face
  const bury = k.scope === 'district' ? 0.13 : 0
  const base = streetThreshold(k, id, face, 0, 0.18) - bury
  k.box(0, (h + base) / 2, 0.047, w + 0.086, h - base, 0.139, cream)
  k.box(0, (3.53 + base) / 2, 0.131, w - 0.44, 3.53 - base, 0.056, reveal)
  k.box(0, (3.44 + base) / 2, 0.165, w - 0.58, 3.44 - base, 0.047, 'glass:#455257')
  k.box(0, base + 0.102 + bury / 2, 0.169, w - 0.53, 0.204 + bury, 0.113, stone)
  // The lower glass follows the footprint. The upper light steps out
  // with the upper brick panels, joining the next face at the inner edge.
  k.at(-0.42, 0, 0, 0, () => {
    const head = h - 0.28
    const tall = head - 4.18
    const middle = head - tall / 2
    k.box(0.21, middle, 0.209, w + 0.51, tall + 0.25, 0.51, cream)
    k.box(0, middle, 0.368, w - 0.19, tall, 0.28, recess)
    k.box(0, middle, 0.508, w - 0.353, tall - 0.2, 0.042, 'glass:#455a5b')
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.125), middle, 0.495, 0.066, tall, 0.197, bronze)
    for (const y of [4.25, 7.48, head - 0.071]) k.box(0, y, 0.522, w - 0.177, 0.136, 0.152, recess)
    k.box(0.21, h - 0.073, 0.24, w + 0.54, 0.152, 0.639, reveal)
  })
  k.box(-0.181, 3.803, 0.242, w + 0.448, 0.588, 0.464, cream)
}

// Keep the doors set back from the stone jambs. Carry each sill into
// the slope independently while the glazing meets the continuous beam.
function laneDoor(k: Kit, w: number, level: number, lobby: boolean) {
  const bury = k.scope === 'district' ? 0.09 : 0
  const foot = level - bury
  const opening = lobby ? 1.63 : 2.12
  k.box(0, (3.47 + foot) / 2, 0.048, w, 3.47 - foot, 0.082, recess)
  k.box(
    0,
    (3.377 + level) / 2,
    0.099,
    opening,
    3.377 - level,
    0.046,
    lobby ? 'glass:#374344' : 'shopWindow:#766c55'
  )
  k.box(0, 0.034 + level - bury / 2, 0.13, opening + 0.076, 0.068 + bury, 0.247, satin)
  k.box(0, 2.345 + level, 0.148, opening, 0.102, 0.102, dark)
  k.box(0, 1.19 + level, 0.142, 0.062, 2.286, 0.067, dark)
  for (const s of [-1, 1]) {
    k.box(s * (opening / 2 + 0.025), (3.47 + foot) / 2, 0.135, 0.064, 3.47 - foot, 0.18, bronze)
    k.box(s * 0.112, level + 1.096, 0.188, 0.026, 0.685, 0.048, satin)
    k.box((s * opening) / 4, level + 0.162, 0.137, opening / 2 - 0.06, 0.189, 0.04, dark)
  }
  if (lobby) {
    k.box(0.989, level + 1.27, 0.126, 0.162, 0.408, 0.097, satin)
    k.box(0.989, level + 1.348, 0.182, 0.123, 0.135, 0.026, dark)
  } else {
    for (const y of [0.984, 1.066]) k.box(0, level + y, 0.131, opening - 0.008, 0.026, 0.01, white)
  }
}

// A mapped cash machine sits on the slight bend beside the middle bay.
// The cabinet and panel dimensions are approximate. Omit operator names.
// https://www.openstreetmap.org/node/9566757352
function cashMachine(k: Kit, base: number) {
  k.box(0, (3.44 + base) / 2, 0.148, 1.376, 3.44 - base, 0.144, recess)
  k.box(0, 0.139 + base / 2, 0.164, 1.383, 0.278 - base, 0.179, dark)
  k.box(0, 1.248, 0.179, 0.924, 1.072, 0.109, dark)
  k.box(0, 1.229, 0.211, 0.813, 0.913, 0.064, satin)
  k.box(-0.094, 1.389, 0.248, 0.455, 0.299, 0.025, 'glass:#365062')
  k.box(0.269, 1.355, 0.249, 0.134, 0.035, 0.028, dark)
  k.box(0, 0.925, 0.245, 0.433, 0.051, 0.028, dark)
}

function laneFront(k: Kit, face: Elevation) {
  const { w, h, x } = face
  const half = w / 2
  const foot = (u: number) => streetThreshold(k, id, face, u, 0.25)
  const bury = k.scope === 'district' ? 0.13 : 0
  const base = Math.min(foot(-half), foot(0), foot(half)) - bury
  k.box(0, (h + base) / 2, 0.012, w + 0.036, h - base, 0.066, cream)
  k.box(0, 3.81, 0.219, w, 0.654, 0.509, cream)
  k.box(0, 3.473, 0.204, w, 0.064, 0.438, recess)
  k.box(0, 4.121, 0.324, w, 0.108, 0.408, reveal)

  // Two rows of recessed slots sit above the overhanging shop beam.
  // The short end panel beside Christ’s Pieces has one wider light.
  const count = Math.max(1, Math.round(w / 3.94))
  const panels = count === 1 ? cream : 'stock:#fff0d1'
  const pitch = w / count
  const slot = count === 1 ? Math.min(2.19, pitch - 0.44) : 0.728
  const top = h - 0.14
  const panelHeight = top - 4.14
  k.box(0, top / 2 + 2.07, 0.118, w, panelHeight, 0.286, reveal)
  for (let j = 0; j <= count; j++) {
    const side = j === 0 ? 1 : j === count ? -1 : 0
    const panel = (pitch - slot) / (side ? 2 : 1)
    k.box(-half + j * pitch + (side * panel) / 2, top / 2 + 2.07, 0.324, panel, panelHeight, 0.286, panels)
  }
  for (const [sill, head] of [
    [4.14, 4.61],
    [7.32, 8.08],
    [10.79, top],
  ])
    k.box(0, (sill + head) / 2, 0.321, w, head - sill, 0.323, panels)
  k.box(0, h - 0.078, 0.244, w, 0.17, 0.576, reveal)
  for (let i = 0; i < count; i++) {
    const u = -half + pitch * (i + 0.5)
    for (const y of [5.965, 9.435]) {
      k.box(u, y, 0.282, slot + 0.024, 2.72, 0.104, recess)
      k.box(u, y, 0.334, slot - 0.117, 2.585, 0.035, 'glass:#586563')
      k.box(u, y - 1.328, 0.398, slot, 0.078, 0.199, bronze)
    }
  }
  // A narrow entrance at n2021258029 is on the 16–18 wall. The centre
  // of the rightmost bay sits 1.23 m from its end, at the omitted vertex.
  const residential = length(face.b, [354.79, -120.94]) < 2 && count > 1
  const machine = length(face.a, [372.8, -138.77]) < 0.03
  const width = residential ? (w - 2.46) / (count - 1) : w / count
  for (let i = 0; i < count; i++) {
    const lobby = residential && i === count - 1
    const span = lobby ? 2.46 : width
    const u = -half + i * width + span / 2
    const level = foot(u)
    const lower = level - bury
    const jamb = foot(u - span / 2) - bury
    if (i === 0 && machine) {
      k.at(-half, jamb + bury, 0, 0, () => cashMachine(k, -bury))
    } else k.box(u - span / 2 + 0.105, (3.47 + jamb) / 2, 0.129, 0.236, 3.47 - jamb, 0.256, reveal)
    if (lobby || (!residential && count >= 3 && i === Math.floor(count / 2))) {
      k.at(u, 0, 0, 0, () => laneDoor(k, span - 0.023, level, lobby))
      continue
    }
    const room = residential ? 'glass:#596465' : x > 383 ? 'cafeWindow:#827761' : 'shopWindow:#756f62'
    k.box(u, (3.45 + lower) / 2, 0.069, span - 0.013, 3.45 - lower, 0.084, room)
    k.box(u, 0.099 + level - bury / 2, 0.139, span, 0.198 + bury, 0.165, stone)
    k.box(u, 0.211 + level, 0.146, span, 0.048, 0.181, bronze)
    k.box(u, (3.38 + level) / 2, 0.139, 0.054, 3.38 - level, 0.099, dark)
    k.box(u, 3.241, 0.146, span, 0.431, 0.127, recess)
    k.box(u, 3.021, 0.167, span - 0.17, 0.042, 0.106, bronze)
    k.box(u, 3.433, 0.298, 0.391, 0.024, 0.085, light)
    if (residential) {
      // Dark transoms and a frosted strip on the unoccupied frontage.
      k.box(u, 2.305 + level, 0.139, span, 0.071, 0.108, dark)
      for (const y of [0.942, 1.034]) k.box(u, y + level, 0.123, span - 0.025, 0.035, 0.013, '#a8b3ad')
    } else if (i % 2 === 1 && x > 383) {
      // A shallow counter and two hanging shades just behind the frame.
      k.box(u, level + 0.855, 0.157, span - 0.41, 0.087, 0.097, '#946f4b')
      for (const side of [-1, 1]) {
        const centre = u + side * span * 0.252
        k.box(centre, 2.71, 0.143, 0.018, 0.69, 0.021, dark)
        k.box(centre, 2.364, 0.149, 0.213, 0.145, 0.058, bronze)
        k.box(centre, 2.282, 0.159, 0.17, 0.035, 0.064, light)
      }
    }
  }
}

export default {
  id,
  name: 'Zara',
  // Store locator lists 66. Keep the OSM node’s 65 searchable.
  // https://www.zara.com/uk/en/stores-locator/zara-cambridge-bradswells-s3478
  aliases: ['66 St Andrew’s Street', '65 St Andrew’s Street', 'Zara Cambridge'],
  view: [341.44, -71.62, 348.69, -75.21, 3.62],
  extra(k, site, h) {
    // From Christ’s Pieces towards St Andrew’s Street, one window on
    // each shoulder. The raw vertices include the 1.50 m return.
    for (const i of [10, 12, 15, 18]) {
      const a = site.points[i],
        b = site.points[i + 1]
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      const w = length(a, b),
        yaw = yawOf(a, b)
      k.at(x, 0, z, yaw, () => laneReturn(k, { a, b, x, z, w, h, yaw }))
    }
  },
  facade(k, face) {
    const { x, z, w, h, yaw } = face
    // Upright returns are supplied by extra. Stop at the grocery and
    // café wall painted by EastFrontages on the approach to the corner.
    if (z < -118 && Math.sin(yaw) < -0.55) {
      if (Math.cos(yaw) < 0) laneFront(k, face)
      return true
    }
    if (z < -106 || z > -68 || x > 353) return false
    if (w < 3 && Math.cos(yaw) < -0.8) {
      const step = streetThreshold(k, id, face, 0, 0.14)
      const foot = step - (k.scope === 'district' ? 0.1 : 0)
      k.box(0, (h + foot) / 2, 0.026, w, h - foot, 0.088, cream)
      k.box(0, 1.884 + step / 2, 0.089, w - 0.081, 3.679 - step, 0.102, 'glass:#536062')
      k.box(0, 3.959, 0.108, w, 0.429, 0.188, cream)
      return true
    }
    if (Math.sin(yaw) > -0.84 || w < 9) return false
    const unit = z < -97 ? 'Metro Bank' : z < -82 ? 'H&M' : 'Zara'
    upper(k, face, unit === 'Metro Bank' ? 4 : 5)
    const step = streetThreshold(k, id, face, 0, 0.35)
    k.at(0, step, 0, 0, () => frontage(k, w, unit, -step))
    return true
  },
} satisfies BuildingDetail
