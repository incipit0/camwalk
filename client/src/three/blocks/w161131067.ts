import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { ashlar, iron, slips } from '../regional/emmanuelFront'
import { panel } from '../wallPanel'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Upper Hall between the Emmanuel Street corner and Hall. Count and pitch
// past the right edge of the 2015 photograph are estimated.
// https://greatercambridgeplanning.org/media/l5ffwrjg/st-andrew-s-street.pdf#page=2
const copper = 'metal:#73a39a'
const limestone = 'portland:#dfc296'
const light = 'plaster:#dbc9a8'
const dark = 'metal:#364341'
const eaves = 7.06
type Point = [number, number, number]

function gable(k: Kit, x: number) {
  const half = 1.317,
    rise = 1.59
  k.box(x, 5.029, 0.126, 2 * half, 4.1, 0.346, limestone)
  k.tri([x - half, eaves, 0.299], [x + half, eaves, 0.299], [x, eaves + rise, 0.299], limestone)
  for (const s of [-1, 1]) {
    const u = x + s * 0.538
    k.box(u, 5.137, 0.309, 0.941, 3.578, 0.081, dark)
    panel(k, u, 5.149, 0.353, 0.819, 3.339, 'glass:#384446')
    for (const y of [3.876, 4.845, 5.814, 6.57]) panel(k, u, y, 0.361, 0.842, 0.039, iron)
    panel(k, u, 5.147, 0.365, 0.041, 3.36, iron)
    k.box(
      x + (s * half) / 2,
      eaves + rise / 2,
      -1.123,
      Math.hypot(half, rise) + 0.11,
      0.087,
      3.04,
      copper,
      0,
      0,
      -s * Math.atan2(rise, half)
    )
  }
}

// The long standing-seam roof follows the splayed end wall at the corner.
function roof(k: Kit, [south, rear, , corner, north]: Vec2[]) {
  const at = (a: Vec2, b: Vec2, t: number, h: number): Point => [
    a[0] + t * (b[0] - a[0]),
    h,
    a[1] + t * (b[1] - a[1]),
  ]
  const section = (a: Vec2, b: Vec2) => [
    at(a, b, 0, eaves),
    at(a, b, 0.41, 10.39),
    at(a, b, 0.59, 10.39),
    at(a, b, 1, eaves),
  ]
  const left = section(north, corner),
    right = section(south, rear)
  for (let i = 0; i < 3; i++) {
    k.tri(left[i], right[i], left[i + 1], copper)
    k.tri(right[i], right[i + 1], left[i + 1], copper)
  }
  k.tri(left[0], left[1], left[2], light)
  k.tri(left[0], left[2], left[3], light)
  k.tri(right[0], right[2], right[1], light)
  k.tri(right[0], right[3], right[2], light)
  for (let i = 0; i <= 36; i++) {
    const t = i / 36
    const p = (j: number): Point => [
      left[j][0] * (1 - t) + right[j][0] * t,
      left[j][1] + 0.022,
      left[j][2] * (1 - t) + right[j][2] * t,
    ]
    k.rod(...p(0), ...p(1), 0.021, 'metal:#507e75', 4)
  }
  k.box(406.36, 10.309, -6.13, 1.24, 2.387, 1.07, 'brick:#945941', 0, -1.054)
  k.box(406.36, 11.506, -6.13, 1.426, 0.16, 1.218, 'brick:#794a3b', 0, -1.054)
}

const model: BuildingDetail = {
  id: 'w161131067',
  name: 'Upper Hall, Emmanuel College',
  view: [389.5, 8.5, 404.29, 9.83, 4.93],
  wall: light,
  eaves,
  roofRise: 0,
  roof: copper,
  extra(k, b) {
    roof(k, b.points)
    slips(k, true)
  },
  facade(k, { a, w }) {
    if (!near(a, 395.6, -5.5)) return near(a, 411.2, 22) || near(a, 409.8, -7.9)
    k.box(0, 0.11, 0.018, w, 0.91, 0.174, 'stock:#bb9c76')
    k.box(0, 2.807, 0.059, w, 0.157, 0.199, ashlar)
    k.box(0, eaves - 0.047, 0.078, w, 0.12, 0.284, dark)
    for (const x of [-14.43, -12.75, -11.07, -5.01, -3.33]) {
      k.box(x, 5.769, 0.036, 1.284, 2.323, 0.15, dark)
      panel(k, x, 5.782, 0.117, 1.066, 2.011, 'glass:#475354')
      k.box(x, 4.626, 0.113, 1.391, 0.084, 0.236, limestone)
      for (const s of [-1, 1]) k.box(x + s * 0.627, 5.783, 0.083, 0.099, 2.297, 0.245, limestone)
      panel(k, x, 5.201, 0.124, 1.061, 0.048, iron)
    }
    for (let i = 0; i < 4; i++) k.box(-9.609 + i * 1.043, 6.004, 0.029, 0.635, 1.124, 0.114, 'glass:#383735')
    k.box(6.907, 4.958, 0.033, w / 2 + 1.981, 4.183, 0.115, limestone)
    for (const x of [0.82, 4.815, 8.81, 12.805]) gable(k, x)
    return true
  },
}
export default model
