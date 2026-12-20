import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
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

export default {
  id,
  name: 'Zara',
  // Store locator lists 66. Keep the OSM node’s 65 searchable.
  // https://www.zara.com/uk/en/stores-locator/zara-cambridge-bradswells-s3478
  aliases: ['66 St Andrew’s Street', '65 St Andrew’s Street', 'Zara Cambridge'],
  view: [341.44, -71.62, 348.69, -75.21, 3.62],
  facade(k, face) {
    const { x, z, w, h, yaw } = face
    // Leave the Christ’s Lane return (Tesco and Starbucks) intact.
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
