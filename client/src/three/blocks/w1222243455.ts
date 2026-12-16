import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { paradeDormer } from './paradeRoofs'

// https://historicengland.org.uk/listing/the-list/list-entry/1331843
// https://chelsham-garage.co.uk/nero%20tour%20197.html
const timber = '#302724'
const lime = '#f4eddb'
const charcoal = '#292b2c'
const blue = '#77c1e5'
const sides = [-1, 1]

function sash(k: Kit, x: number, y: number, z: number) {
  k.box(x, y, z, 1.415, 1.832, 0.164, timber)
  k.box(x, y, z + 0.091, 1.212, 1.651, 0.057, 'glass:#54616d')
  for (const dx of [-0.606, -0.202, 0.202, 0.606])
    k.box(x + dx, y, z + 0.13, Math.abs(dx) < 0.3 ? 0.034 : 0.063, 1.684, 0.046, lime)
  for (let j = -2; j <= 2; j++) k.box(x, y + j * 0.412, z + 0.137, 1.24, j % 2 ? 0.033 : 0.063, 0.05, lime)
  k.box(x, y - 0.911, z + 0.054, 1.568, 0.096, 0.302, timber)
}

export default {
  id: 'w1222243455',
  name: 'Caffè Nero · King’s Parade',
  view: [13.67, -91.18, 20.99, -89.58, 3.45],
  wall: lime,
  roof: 'slate:#af715a',
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) > -0.94) return false
    // The upper floor jetties out over the heads of the first-floor sashes.
    const beam = 5.52
    k.box(0, (beam + h) / 2, 0.138, w, h - beam, 0.308, lime)
    for (const y of [3.085, beam, h - 0.116]) k.box(0, y, 0.201, w, 0.208, 0.453, timber)
    for (let i = 0; i < 4; i++) {
      const x = (i / 3 - 0.5) * (w - 0.186)
      k.box(x, 4.28, 0.073, 0.175, 2.418, 0.166, timber)
      k.box(x, (beam + h) / 2, 0.34, 0.18, h - beam, 0.125, timber)
      k.box(x, 5.281, 0.176, 0.192, 0.498, 0.175, timber, 0.65)
      if (i === 3) continue
      const middle = x + (w - 0.186) / 6
      sash(k, middle, 4.303, 0.065)
      sash(k, middle, 6.639, 0.312)
      paradeDormer(k, middle, h)
    }
    k.box(0, 1.407, 0.046, w, 2.814, 0.104, 'cafeWindow:#b39070')
    k.box(0, 0.07, 0.186, w, 0.14, 0.399, '#bcb2a4')
    k.box(0, 2.786, 0.179, w, 0.321, 0.356, charcoal)
    k.box(0, 2.191, 0.176, w, 0.093, 0.235, charcoal)
    for (const s of sides) {
      k.box(s * (w / 2 - 0.133), 1.469, 0.195, 0.266, 2.938, 0.406, charcoal)
      k.box(s * 0.709, 1.383, 0.184, 0.125, 2.587, 0.301, charcoal)
      const span = w / 2 - 1.026
      const centre = s * (0.771 + span / 2)
      k.box(centre, 0.298, 0.194, span, 0.361, 0.334, charcoal)
      k.box(centre, 0.476, 0.21, span, 0.044, 0.371, '#636055')
      k.box(centre, 0.918, 0.232, span, 0.082, 0.304, '#936043')
      k.box(centre, 1.561, 0.322, 0.067, 2.161, 0.063, charcoal)
      for (const d of sides) {
        const x = centre + (d * span) / 4
        k.cyl(x, 2.175, 0.185, 0.012, 0.012, 0.956, charcoal)
        k.cyl(x, 1.835, 0.189, 0.063, 0.183, 0.156, 'metal:#ac6c41')
        k.ball(x, 1.736, 0.19, 0.086, 0.071, 0.085, '!#ffdd92')
        k.cyl(x, 1.057, 0.261, 0.081, 0.059, 0.198, blue)
        k.cyl(x, 1.157, 0.261, 0.086, 0.086, 0.027, charcoal)
        k.box(x + 0.212, 1.006, 0.232, 0.242, 0.088, 0.132, '#c98c47')
      }
      k.rod(s * 0.124, 0.73, 0.312, s * 0.124, 1.386, 0.312, 0.025, 'metal:#d7c7a0')
      for (const y of [0.775, 1.341]) k.box(s * 0.124, y, 0.217, 0.041, 0.041, 0.19, charcoal)
      k.rod(s * (w / 2 - 0.26), 2.201, 0.3, s * (w / 2 - 0.26), 2.695, 1.318, 0.026, charcoal)
    }
    k.box(0, 1.139, 0.173, 0.105, 2.112, 0.147, charcoal)
    k.box(0, 0.231, 0.166, 1.351, 0.224, 0.145, charcoal)
    // Clear the bicycle stands on the kerb with the sloping canvas and valance.
    k.box(0, 2.875, 0.775, w - 0.179, 0.07, 1.225, blue, 0.301)
    k.box(0, 2.484, 1.35, w - 0.179, 0.445, 0.073, blue)
    k.sign(0, 2.55, 1.393, 3.06, 0.319, 'CAFFÈ NERO', blue, '#151616', 0, {
      font: 'Impact, Arial Black, sans-serif',
      weight: 900,
      tracking: 0.029,
      height: 1.02,
      border: false,
    })
    k.sign(0, 2.327, 1.393, 2.54, 0.123, 'THE ITALIAN COFFEE CO', blue, charcoal, 0, {
      font: 'Arial',
      height: 0.92,
      tracking: 0.085,
      border: false,
    })
    return true
  },
} satisfies BuildingDetail
