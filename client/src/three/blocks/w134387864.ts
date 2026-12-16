import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// https://capturingcambridge.org/centre/kings-parade/19-kings-parade/
// https://britishlistedbuildings.co.uk/101126178-18-21-kings-parade-cambridge-market-ward
// https://www.colourmydays.com/place/kings-parade-buildings-attractions-and-shops-a-must-visit-in-cambridge/
const blue = '#154c96'
const edge = '#2865ad'
const ivory = '#fff8e6'
const chalk = '#f3efe2'
const sides = [-1, 1]

function casement(k: Kit, x: number, y: number, height: number) {
  k.box(x, y, 0.133, 1.54, height, 0.083, '#4f4843')
  k.box(x, y, 0.18, 1.41, height - 0.1, 0.055, 'glass:#667682')
  for (const dx of [-0.702, 0, 0.702]) k.box(x + dx, y, 0.226, 0.077, height, 0.072, chalk)
  for (const f of [-0.48, 0.18, 0.48]) k.box(x, y + f * height, 0.226, 1.47, 0.075, 0.077, chalk)
  k.box(x, y - height / 2 - 0.056, 0.198, 1.69, 0.112, 0.26, '#cec8b8')
}

function souvenirs(k: Kit, x: number, width: number) {
  const colours = ['#c52b3c', '#658fa4', '#e8b951', ivory, '#27355a', '#a8c1a2']
  k.box(x, 0.3, 0.26, width, 0.49, 0.36, blue)
  k.box(x, 0.3, 0.445, width - 0.11, 0.367, 0.029, edge)
  k.box(x, 0.3, 0.465, width - 0.18, 0.298, 0.022, blue)
  for (let row = 0; row < 4; row++) {
    const y = 0.56 + row * 0.33
    k.box(x, y, 0.31, width, 0.04, 0.218, row ? '#d1b181' : edge)
    for (let i = 0; i < 6; i++) {
      const u = x + ((i - 2.5) * width) / 6
      const colour = colours[(i + row * 2) % 6]
      if (row % 2) {
        // Printed cards propped on the upper rails.
        k.box(u, y + 0.126, 0.31, 0.177, 0.219, 0.031, ivory, -0.16)
        k.box(u, y + 0.142, 0.333, 0.149, 0.141, 0.02, colour, -0.16)
      } else {
        k.cyl(u, y + 0.107, 0.31, 0.078, 0.071, 0.167, colour)
        k.cyl(u, y + 0.193, 0.31, 0.079, 0.079, 0.013, ivory)
        k.ball(u + 0.078, y + 0.106, 0.31, 0.043, 0.05, 0.018, colour)
      }
    }
  }
}

export default {
  id: 'w134387864',
  name: '19 King’s Parade · Parade Gifts',
  view: [16.52, -100.51, 22.55, -100.06, 3.44],
  wall: chalk,
  roof: 'slate:#ae7760',
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) > -0.9) return false
    // K043 shares the west building line. Carry the roughcast past that shell.
    k.box(0, (h + 3.52) / 2, 0.054, w, h - 3.52, 0.145, chalk)
    k.box(0, h - 0.097, 0.16, w, 0.208, 0.285, '#c8c1b1')
    k.box(0, h, 0.192, w, 0.1, 0.389, '#494941')
    for (const side of sides) {
      const x = side * w * 0.247
      casement(k, x, 5.04, 1.779)
      casement(k, x, 8.025, 1.584)
    }
    const enamel = '#37485c'
    k.cyl(0, 6.49, 0.164, 0.412, 0.412, 0.114, '#b69f71', 32, Math.PI / 2)
    k.cyl(0, 6.49, 0.22, 0.378, 0.378, 0.049, enamel, 32, Math.PI / 2)
    k.sign(0, 6.526, 0.251, 0.65, 0.112, 'EDWARD FITZGERALD', enamel, ivory, 0, { border: false })
    k.sign(0, 6.411, 0.251, 0.47, 0.106, '1809 – 1883', enamel, ivory, 0, { border: false })

    k.box(0, 1.445, 0.137, w, 2.89, 0.132, 'shopWindow:#d2b493')
    k.box(0, 0.049, 0.247, w, 0.098, 0.507, '#bcb5a7')
    k.box(0, 3.151, 0.226, w, 0.685, 0.468, blue)
    for (const y of [2.808, 3.52]) k.box(0, y, 0.266, w, 0.081, 0.548, edge)
    k.sign(0, 3.245, 0.467, 3.14, 0.411, 'PARADE', blue, ivory, 0, {
      height: 1.01,
      tracking: 0.17,
      border: false,
    })
    k.sign(0, 2.976, 0.467, 2.86, 0.167, 'THE GIFT SHOP', blue, ivory, 0, {
      font: 'Arial',
      tracking: 0.19,
      border: false,
    })
    for (const s of sides) {
      k.box(s * (w / 2 - 0.094), 1.74, 0.275, 0.188, 3.47, 0.488, blue)
      k.box(s * 0.59, 1.452, 0.314, 0.114, 2.724, 0.363, blue)
      const span = w / 2 - 0.835
      souvenirs(k, s * (0.647 + span / 2), span)
    }
    k.box(0, 2.336, 0.385, w - 0.32, 0.087, 0.166, blue)
    k.box(0, 0.316, 0.271, 1.13, 0.44, 0.131, blue)
    k.rod(0.419, 0.917, 0.374, 0.419, 1.386, 0.374, 0.026, 'metal:#d5b471')
    return true
  },
} satisfies BuildingDetail
