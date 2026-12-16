import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { paradeDormer } from './paradeRoofs'
import { dressForm } from './displayForms'

// https://historicengland.org.uk/listing/the-list/list-entry/1348510
// https://www.yell.com/biz/troon-cambridge-1383926/
const cream = '#f6efdc'
const plaster = '#e6d9be'
const ink = '#2d2b2b'
const brass = 'metal:#cda573'
const tile = 'slate:#995e4b'
const sides = [-1, 1]

function bay(k: Kit, width: number, h: number, front: boolean) {
  k.box(0, (h + 3.46) / 2, -0.051, width, h - 3.46, 0.12, plaster)
  for (const y of [5.1, 8.14]) {
    const height = y > 6 ? 1.89 : 2.1
    k.box(0, y, 0.042, width, height, 0.098, 'glass:#556372')
    for (const s of sides) {
      k.box(s * (width / 2 - 0.04), y, 0.106, 0.107, height, 0.119, cream)
      k.box(0, y + s * (height / 2 + 0.06), 0.09, width + 0.1, 0.131, 0.284, cream)
      if (front) k.box((s * width) / 4, y + height / 4, 0.125, 0.03, height / 2, 0.035, cream)
    }
    if (front) k.box(0, y, 0.127, 0.108, height, 0.104, cream)
    k.box(0, y, 0.129, width, 0.08, 0.081, cream)
  }
  for (const y of [3.63, 6.48, h - 0.15]) k.box(0, y, 0.052, width + 0.089, 0.106, 0.203, cream)
}

export default {
  id: 'w1222243456',
  name: 'Troon',
  view: [13.5, -84.68, 20.48, -83.31, 3.45],
  wall: plaster,
  roof: tile,
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) > -0.95) return false
    paradeDormer(k, 0, h)
    // Two front lights and single splayed returns to the continuous oriel.
    k.box(0, (h + 3.46) / 2, 0.356, 2.55, h - 3.46, 0.784, plaster)
    k.at(0, 0, 0.82, 0, () => bay(k, 2.58, h, true))
    for (const s of sides) {
      k.at(s * 1.69, 0, 0.41, s * Math.atan2(0.82, 0.8), () => bay(k, 1.15, h, false))
      k.tri([s * 1.29, h, 0.82], [s * 1.29, h, 0], [s * 2.09, h, 0], '#71685c')
    }
    k.box(0, h - 0.09, 0.093, w, 0.189, 0.231, cream)
    k.box(0, 1.42, 0.026, w, 2.84, 0.068, 'retailWindow:#c3ad9c')
    k.box(0, 3.13, 0.178, w, 0.68, 0.399, ink)
    k.sign(0, 3.13, 0.386, 3.33, 0.602, 'TROON', ink, cream, 0, {
      weight: 400,
      height: 0.96,
      tracking: 0.18,
      border: false,
    })
    for (const y of [0.051, 2.799, 3.46]) k.box(0, y, 0.249, w, 0.101, 0.5, y < 1 ? '#bcb1a6' : ink)
    for (const s of sides) {
      const x = s * (w / 2 - 0.14)
      k.box(x, 1.72, 0.232, 0.28, 3.44, 0.468, ink)
      k.box(x, 1.58, 0.472, 0.034, 2.253, 0.019, brass)
      k.box(s * 0.651, 1.436, 0.242, 0.108, 2.695, 0.406, ink)
      const centre = s * (w / 4 + 0.21)
      const span = w / 2 - 0.98
      k.box(centre, 0.25, 0.21, span, 0.376, 0.386, ink)
      k.box(centre, 0.443, 0.221, span, 0.05, 0.408, cream)
      dressForm(k, centre - 0.446, 0.467, s < 0 ? '#a84c4a' : '#718983', 'skirt')
      dressForm(k, centre + 0.41, 0.467, s < 0 ? '#cab294' : '#242e51', s < 0 ? 'jacket' : 'breton')
      k.box(centre, 2.662, 0.219, span - 0.2, 0.045, 0.059, '!#ffe1b7')
    }
    k.box(0, 2.332, 0.17, 1.219, 0.098, 0.19, ink)
    k.box(0, 0.231, 0.168, 1.219, 0.268, 0.195, ink)
    k.rod(0.468, 0.837, 0.338, 0.468, 1.45, 0.338, 0.026, brass)
    for (const y of [0.866, 1.421]) k.box(0.468, y, 0.19, 0.036, 0.036, 0.308, brass)
    return true
  },
} satisfies BuildingDetail
