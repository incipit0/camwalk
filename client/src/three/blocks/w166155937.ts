import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { sash } from './trumpingtonSashes'
import { iron, stone } from './garretWindows'
import { buildingLevel } from '../foundations'
import { walkHeight } from '../walkHeight'
import { length, yawOf } from '../streetPlan'
import type { Vec2 } from '../../geo'

// Bishop's Hostel, with the gap to the 19th-century addition visible through
// its wrought iron fence, and the relocated Nevile's Gate at the dogleg.
// https://www.geograph.org.uk/photo/7790585
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf#page=2
const id = 'w166155937'
const brick = 'brick:#c8a88d'
// Historic England 1325525 describes the engaged Doric columns and
// the two sets of arms. Keep the relief legible at the bend without
// claiming to reproduce the individual carvings or heraldic charges.
// https://historicengland.org.uk/listing/the-list/list-entry/1325525
// https://www.geograph.org.uk/photo/7790585 (16 July 2023)
const light = 'portland:#cfb691'
const recess = 'stone:#927857'
const gold = 'metal:#e1b353'

function archivolt(k: Kit) {
  // Concentric mouldings share the spring line of the plank ends.
  const point = (i: number, r: number, z: number): [number, number, number] => [
    Math.cos((i * Math.PI) / 28) * r,
    3.107 + Math.sin((i * Math.PI) / 28) * r,
    z,
  ]
  for (let i = 0; i < 28; i++) {
    const course = (r: number, z: number, R: number, Z: number, tint: string) => {
      const a = point(i, r, z),
        b = point(i, R, Z)
      const c = point(i + 1, R, Z),
        d = point(i + 1, r, z)
      k.tri(a, b, c, tint)
      k.tri(a, c, d, tint)
    }
    course(1.655, 0.531, 1.68, 0.654, recess)
    course(1.68, 0.654, 1.742, 0.671, light)
    course(1.742, 0.671, 1.788, 0.598, recess)
    course(1.788, 0.598, 1.92, 0.64, stone)
    course(1.92, 0.64, 2.01, 0.49, light)
  }
  k.box(0, 4.993, 0.638, 0.202, 0.386, 0.135, light)
  k.cyl(0, 5.075, 0.732, 0.072, 0.072, 0.066, recess, 8, Math.PI / 2)
}

function column(k: Kit, s: number, foot: number) {
  const x = s * 2.369
  k.box(x, 0.86 - foot / 2, 0.566, 0.546, 1.76 + foot, 0.45, stone)
  k.box(x, 0.334 - foot / 2, 0.57, 0.622, 0.7 + foot, 0.56, stone)
  for (const y of [0.69, 1.715, 1.83, 4.93, 5.043]) k.box(x, y, 0.584, 0.593, 0.094, 0.564, light)
  k.box(x, 1.182, 0.791, 0.381, 0.805, 0.028, 'stone:#b19b78')
  for (const side of [-1, 1])
    for (const dy of [-1, 1])
      k.rod(x, 1.182 + dy * 0.37, 0.817, x + side * 0.165, 1.182, 0.817, 0.027, light, 4)
  k.cyl(x, 3.38, 0.595, 0.185, 0.208, 3, stone, 12)
  for (const y of [1.921, 4.844]) k.cyl(x, y, 0.597, 0.239, 0.239, 0.092, light, 12)
  k.box(s * 1.916, 1.563 - foot / 2, 0.497, 0.443, 3.166 + foot, 0.177, light)
  k.box(s * 1.946, 3.095, 0.553, 0.541, 0.115, 0.224, stone)
  // A short post against each jamb, within the projecting base.
  k.cyl(s * 1.738, 0.423 - foot / 2, 0.711, 0.083, 0.083, 0.881 + foot, '#514236', 8)
  k.cyl(s * 1.738, 0.808, 0.711, 0.089, 0.089, 0.073, iron, 8)
  k.box(s * 1.974, 1.219, 0.596, 0.297, 0.211, 0.029, 'enamel:#202837')
  for (const h of [1.206, 1.272]) panel(k, s * 1.974, h, 0.613, 0.195, 0.014, '#bea77a')
}

// Four small escutcheons in the spandrels. Model the shield outline
// and diagonal bands, leaving the finer charges unresolved.
function shield(k: Kit, centre: number, y: number, width: number, split: boolean) {
  const red = 'enamel:#742d2b',
    pale = '#e6d9be'
  const half = width / 2,
    z = 0.573
  k.box(centre, y + 0.026, 0.526, width, width, 0.094, red)
  k.tri(
    [centre - half, y + 0.026 - half, z],
    [centre, y - half - 0.074, z],
    [centre + half, y + 0.026 - half, z],
    red
  )
  const x = split ? centre + half * 0.426 : centre
  if (split) {
    panel(k, centre - half * 0.53, y + 0.021, z + 0.004, half * 0.945, width - 0.009, centre > 0 ? gold : pale)
    panel(k, centre - half * 0.53, y + 0.075, z + 0.008, half * 0.945, 0.046, red)
  }
  for (const sign of [-1, 1]) {
    k.box(x, y + 0.028, z + 0.009, 0.023, width * 1.1, 0.014, pale, 0, 0, sign * (split ? 0.436 : 0.746))
  }
}

function arms(k: Kit) {
  for (const y of [5.146, 5.513]) k.box(0, y, 0.468, 6.037, 0.124, 0.755, light)
  k.box(0, 5.319, 0.418, 5.767, 0.318, 0.652, stone)
  k.box(0, 5.842, 0.297, 2.848, 0.62, 0.658, stone)
  k.box(0, 5.896, 0.626, 2.622, 0.311, 0.057, recess)
  for (let i = -3; i <= 3; i++) k.cyl(i * 0.363, 5.891, 0.672, 0.129, 0.129, 0.061, light, 8, Math.PI / 2)
  k.box(0, 6.1, 0.383, 2.985, 0.123, 0.757, light)
  k.box(0, 6.59, 0.367, 2.296, 1.076, 0.55, stone)
  k.cyl(0, 6.922, 0.39, 0.864, 0.864, 0.47, stone, 10, Math.PI / 2)
  k.cyl(0, 6.929, 0.691, 0.481, 0.481, 0.119, gold, 12, Math.PI / 2)
  k.cyl(0, 6.929, 0.762, 0.41, 0.41, 0.074, 'enamel:#242541', 12, Math.PI / 2)
  k.cyl(0, 7.501, 0.691, 0.266, 0.18, 0.193, gold, 8)
  k.box(0, 7.786, 0.466, 0.128, 0.545, 0.213, stone)
  k.cyl(0, 8.026, 0.469, 0.056, 0.134, 0.227, stone, 6)
  k.cyl(0, 8.155, 0.473, 0.04, 0.076, 0.106, light, 6)
  k.cyl(0, 6.393, 0.696, 0.055, 0.055, 0.126, gold, 8, Math.PI / 2)
  for (const s of [-1, 1]) {
    k.rod(s * 1.4, 6.13, 0.32, s * 0.963, 7.245, 0.32, 0.183, stone)
    // Paired relief under the crown. Keep the two different finishes
    // and the broken silhouette against the sky at the turn of the lane.
    const tint = s < 0 ? gold : light
    k.box(s * 0.934, 6.692, 0.682, 0.649, 0.313, 0.178, tint, 0, 0, -s * 0.435)
    k.rod(s * 0.757, 6.997, 0.719, s * 0.481, 6.889, 0.784, 0.054, tint, 6)
    k.rod(s * 0.811, 6.849, 0.731, s * 0.487, 6.608, 0.776, 0.046, tint, 6)
    for (const step of [-1, 1]) {
      k.rod(s * 1.016, 6.682, 0.682, s * (0.994 + step * 0.248), 6.309, 0.689, 0.065, tint, 6)
      k.box(s * (0.994 + step * 0.248), 6.297, 0.702, 0.212, 0.076, 0.232, stone)
    }
    k.cyl(s * 0.867, 7.138, 0.716, 0.139, 0.136, 0.266, tint, 7, Math.PI / 2)
    k.rod(s * 0.937, 7.162, 0.709, s * (s > 0 ? 0.771 : 0.963), 7.432, 0.711, 0.039, tint, 5)
    // Scrolled shoulders, small finials and gilded outer pinnacles.
    k.cyl(s * 1.115, 7.086, 0.438, 0.237, 0.237, 0.31, stone, 8, Math.PI / 2)
    k.cyl(s * 0.849, 7.357, 0.455, 0.215, 0.215, 0.276, light, 8, Math.PI / 2)
    k.cyl(s * 0.354, 7.641, 0.468, 0.149, 0.149, 0.269, stone, 8, Math.PI / 2)
    k.cyl(s * 0.354, 7.641, 0.609, 0.075, 0.075, 0.046, recess, 8, Math.PI / 2)
    k.box(s * 0.181, 7.718, 0.468, 0.319, 0.064, 0.151, light, 0, 0, s * 0.382)
    k.cyl(s * 0.146, 7.597, 0.715, 0.019, 0.055, 0.142, gold, 5)
    k.cyl(s * 2.546, 6.043, 0.354, 0.278, 0.271, 0.105, stone, 8)
    k.cyl(s * 2.546, 6.196, 0.354, 0.198, 0.306, 0.198, light, 8)
    k.box(s * 2.546, 5.782, 0.354, 0.486, 0.433, 0.519, light)
    k.cyl(s * 2.546, 6.31, 0.354, 0.025, 0.226, 0.63, stone, 6)
    k.cyl(s * 2.546, 5.845, 0.663, 0.111, 0.111, 0.118, gold, 8, Math.PI / 2)
    for (const dy of [-1, 1])
      k.box(s * 0.128, 6.929 + 0.128 * dy, 0.801, 0.223, 0.223, 0.02, s === dy ? '#902f32' : gold)
    // Shallow wing copings and the carved discs below the cornice.
    k.box(s * 3.48, 3.925, 0.064, 1.49, 0.119, 0.534, light)
    k.box(s * 2.985, 4.553, 0.219, 0.475, 1.197, 0.264, stone)
    k.cyl(s * 2.99, 4.34, 0.342, 0.159, 0.159, 0.118, recess, 10, Math.PI / 2)
    k.cyl(s * 2.99, 4.34, 0.398, 0.121, 0.121, 0.059, light, 10, Math.PI / 2)
    shield(k, s * 1.954, 4.016, 0.239, true)
    shield(k, s * 1.552, 4.68, 0.171, false)
    for (let i = 1; i <= 4; i++) {
      const x = s * i * 0.457
      k.cyl(x, 4.992, 0.5, 0.067, 0.067, 0.098, light, 6, Math.PI / 2)
      if (i < 4) panel(k, x + s * 0.229, 4.992, 0.506, 0.123, 0.094, recess)
    }
  }
}

export default {
  id,
  name: 'Trinity College · Bishop’s Hostel, Trinity Lane',
  view: [-78.1, -249.13, -81.266, -253.46, 3.816],
  wall: brick,
  roof: 'slate:#b99d8b',
  facade(k, { w, h, x }) {
    if (w < 16 || x < -84) return false
    for (const y of [0.35, 3.932, 7.739]) k.box(0, y, 0.049, w, 0.168, 0.202, stone)
    k.box(0, h - 0.105, 0.155, w + 0.225, 0.235, 0.37, 'stone:#eadab9')
    for (const u of [-6.434, -3.482, 3.482, 6.434]) {
      sash(k, u, 2.226, 1.096, 1.914)
      sash(k, u, 5.889, 1.058, 1.823)
    }
    return true
  },
  extra(k) {
    // Each free-standing screen has its own floor on the slope of Trinity Lane.
    // Keep the coping level and bed the masonry below the lower end.
    const floor = ([x, z]: Vec2, clearance = 0) =>
      k.scope === 'district' ? walkHeight(x, z) + clearance - buildingLevel(id) : 0
    const foot = k.scope === 'district' ? 0.16 : 0
    const a: Vec2 = [-82.09, -238.4],
      b: Vec2 = [-81.89, -244.69]
    const w = length(a, b)
    k.at(a[0], floor(a), a[1], yawOf(a, b), () => {
      k.box(w / 2, 0.322 - foot / 2, 0, w, 0.661 + foot, 0.369, brick)
      k.box(w / 2, 0.681, 0, w, 0.089, 0.407, stone)
      for (const y of [0.849, 2.368, 2.574]) k.box(w / 2, y, 0, w, 0.034, 0.059, iron)
      for (let i = 0; i <= 42; i++) {
        const u = (i * w) / 42
        k.cyl(u, 1.69, 0, 0.015, 0.015, 1.924, iron, 5)
        k.cyl(u, 2.69, 0, 0.002, 0.031, 0.101, iron, 5)
      }
    })
    // The decorated gate is not a public route. Keep its oak leaves closed.
    const gate: Vec2 = [-80.27, -266.12]
    k.at(gate[0], floor(gate, 0.045), gate[1], 1.512, () => {
      k.box(0, 1.964 - foot / 2, 0.068, 8.46, 3.937 + foot, 0.421, stone)
      k.box(0, 2.725 - foot / 2, 0.17, 5.524, 5.447 + foot, 0.638, stone)
      for (let i = -12; i <= 12; i++) {
        const x = i * 0.137
        const h = 3.107 + Math.sqrt(1.771 ** 2 - x * x)
        k.box(x, h / 2, 0.504, 0.132, h, 0.094, i % 3 ? '#473c32' : '#504136')
        panel(k, x - 0.014, h * 0.487, 0.552, 0.021, h * 0.95, i % 2 ? '#4a3c33' : '#493b2e')
      }
      k.box(0, 3.091, 0.572, 3.407, 0.097, 0.059, iron)
      k.box(0, 2.403, 0.556, 0.034, 4.779, 0.028, '#241e1b')
      // Smaller wicket within the north leaf. Keep it shut like the outer gate.
      for (const x of [0.173, 1.381]) k.box(x, 1.126, 0.569, 0.05, 2.146, 0.045, '#30261f')
      for (const y of [0.096, 2.19]) k.box(0.778, y, 0.572, 1.261, 0.06, 0.046, '#2b2421')
      k.box(0.296, 1.152, 0.593, 0.071, 0.326, 0.043, iron)
      k.rod(0.296, 1.242, 0.65, 0.296, 1.072, 0.65, 0.021, iron)
      for (const y of [1.242, 1.072]) k.rod(0.296, y, 0.601, 0.296, y, 0.65, 0.024, iron)
      archivolt(k)
      for (const s of [-1, 1]) column(k, s, foot)
      arms(k)
    })
  },
} satisfies BuildingDetail
