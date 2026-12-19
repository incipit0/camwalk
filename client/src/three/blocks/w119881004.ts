import type { Kit } from '../kit'
import { ellipse, panel, quad, strip } from '../regional/millPanels'
import type { BuildingDetail } from './types'

// 2 St Mary's Passage, OSM n4510848039. Blue joinery, arched lights and
// hanging board in the company's own photo on its current shop directory.
// https://www.cambridgesatchel.com/pages/our-stores
// https://www.cambridgesatchel.com/cdn/shop/files/Cambridge_2c26f010-b68f-4fd4-9c98-15dcd78a3a42.jpg?v=1692962654
// The council schedule records four storeys in Gault brick and a parapet.
// https://www.greatercambridgeplanning.org/media/1550/historic-core-appraisal-2016-st-marys-passage.pdf#page=3
// https://www.geograph.org.uk/photo/6094985
const sky = 'wood:#96cbd5',
  trim = '#c4e2df',
  metal = 'metal:#383432',
  ivory = '#eee7d6'

// The blue spandrels in the shop photograph have a pale beaded rim
// and rows of tiny piercings. Paint the shadows of the holes from the front.
function arch(k: Kit, x: number, w: number) {
  let u = x - w / 2,
    y = 2.216
  for (let i = 1; i <= 14; i++) {
    const a = (i * Math.PI) / 14
    const v = x - (w / 2) * Math.cos(a),
      top = 2.216 + 0.29 * Math.sin(a)
    quad(k, [u, y, 0.337], [v, top, 0.337], [v, 2.54, 0.337], [u, 2.54, 0.337], '#98c8d2')
    quad(k, [u, y, 0.287], [v, top, 0.287], [v, top, 0.337], [u, y, 0.337], '#6a9da8')
    strip(k, u, y, v, top, 0.343, 0.027, trim)
    u = v
    y = top
  }
  for (const s of [-1, 1])
    for (let column = 0; column < 3; column++)
      for (let row = 0; row < 3 - column; row++)
        ellipse(
          k,
          x + s * (w / 2 - 0.079 - column * 0.081),
          2.493 - row * 0.045,
          0.341,
          0.024,
          0.017,
          '#497983',
          4
        )
}

function satchel(k: Kit, x: number, shelf: number, w: number, tone: string) {
  const h = w * 0.68
  k.box(x, shelf + h / 2, 0.139, w, h, 0.112, tone)
  k.box(x, shelf + h * 0.742, 0.203, w + 0.015, h * 0.524, 0.024, tone)
  for (const s of [-1, 1]) {
    panel(k, x + w * 0.302 * s, shelf + h / 2, 0.219, 0.023, h * 0.511, '#d2a55e')
    panel(k, x + w * 0.163 * s, shelf + h + 0.029, 0.147, 0.021, 0.061, tone)
  }
  panel(k, x, shelf + h + 0.059, 0.148, w * 0.356, 0.021, tone)
}

export default {
  id: 'w119881004',
  name: 'Cambridge Satchel · 2 St Mary’s Passage',
  view: [45.81, -123.24, 44.54, -118.13, 2.7],
  wall: 'stock:#c9b99d',
  eaves: 11.13,
  roofRise: 0,
  facade(k, { z, w, h, yaw }) {
    if (z > -117 || Math.cos(yaw) > -0.9) return false
    k.box(0, 1.545, 0.014, w, 3.09, 0.033, sky)
    k.box(0, 2.817, 0.143, w, 0.492, 0.297, sky)
    k.box(-0.55, 0.293, 0.126, w - 1.336, 0.532, 0.255, sky)
    for (const y of [2.572, 3.071, 3.171]) k.box(0, y, 0.187, w, 0.081, 0.379, sky)
    for (let i = -24; i <= 24; i++) panel(k, i * 0.137, 3.071, 0.381, 0.043, 0.064, '#6799a6')
    for (const x of [-2.62, -1.31, 1.31, 2.62]) k.box(x, 3.272, 0.284, 0.213, 0.118, 0.154, metal, 0.48)
    k.box(-0.55, 0.551, 0.173, w - 1.336, 0.077, 0.353, sky)
    for (const x of [0.166 - w / 2, w / 2 - 1.246, w / 2 - 0.129]) {
      k.box(x, 1.296, 0.164, 0.231, 2.592, 0.346, sky)
      k.box(x, 1.547, 0.343, 0.146, 1.941, 0.034, 'wood:#80b2bb')
      k.box(x, 2.454, 0.175, 0.247, 0.149, 0.383, trim)
    }
    const unit = (w - 1.619) / 3
    const colours = ['#a24933', '#cb933a', '#373b48', '#872f33', '#3b6355', '#74391f', '#b08862']
    k.box(-0.52, 1.551, 0.054, unit * 3, 1.927, 0.032, 'shopWindow:#dfcdb6')
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + 0.29 + (i + 0.5) * unit
      k.box(x, 1.551, 0.297, unit - 0.014, 1.927, 0.011, 'plateGlass:#bdd0d5')
      arch(k, x, unit)
      if (i) {
        k.box(x - unit / 2, 1.531, 0.32, 0.041, 1.982, 0.068, trim)
        const lamp = x - unit / 2 + (i === 1 ? -0.212 : 0.212)
        k.box(lamp, 2.358, 0.159, 0.018, 0.387, 0.018, metal)
        k.cyl(lamp, 2.181, 0.159, 0.033, 0.097, 0.11, metal, 8)
        k.ball(lamp, 2.097, 0.159, 0.046, 0.072, 0.046, '!#ffe2a9')
      }
      for (let j = 0; j < 3; j++) {
        const y = 0.717 + j * 0.489
        k.box(x, y - 0.018, 0.152, unit, 0.036, 0.19, 'wood:#876141')
        satchel(k, x - 0.28, y, 0.408 - 0.047 * j, colours[(j + 3 * i) % colours.length])
        satchel(k, x + 0.29, y, 0.269 + 0.029 * i, colours[(4 + j + i) % colours.length])
      }
    }
    const door = w / 2 - 0.688
    k.box(door, 0.049, 0.174, 0.91, 0.072, 0.373, 'stone:#cfc1aa')
    k.box(door, 1.289, 0.062, 0.896, 2.511, 0.046, 'wood:#629bb3')
    k.box(door, 1.531, 0.11, 0.747, 1.743, 0.034, 'shopWindow:#b4a390')
    k.box(door + 0.314, 1.17, 0.164, 0.023, 0.379, 0.089, 'metal:#b39960')
    k.sign(0, 2.817, 0.302, w - 0.539, 0.351, 'The Cambridge Satchel Company', 'transparent', '#aa753d', 0, {
      font: 'Georgia,serif',
      border: false,
      raised: true,
    })
    k.box(0, 3.941, 0.544, 0.042, 0.041, 1.089, metal)
    for (const z of [0.411, 0.905]) k.box(0, 3.903, z, 0.021, 0.048, 0.021, metal)
    k.box(0, 3.63, 0.657, 0.071, 0.51, 0.703, metal)
    for (const s of [-1, 1])
      k.sign(s * 0.039, 3.642, 0.657, 0.634, 0.163, 'Cambridge Satchel', '#282524', ivory, (s * Math.PI) / 2, {
        font: 'Georgia,serif',
        border: false,
      })
    k.box(0, h + 0.055, 0.024, w, 0.262, 0.247, 'stock:#ccbc9f')
    k.box(0, h + 0.22, 0.078, w, 0.104, 0.422, 'stone:#d7ccaf')
    k.box(0, h - 0.18, 0.132, w, 0.082, 0.33, ivory)
    for (const y of [4.544, 7.233, 9.817])
      for (const s of [-1, 1]) {
        const x = s * w * 0.222
        k.box(x, y, 0.028, 1.383, 1.887, 0.067, '#696154')
        k.box(x, y, 0.064, 1.239, 1.766, 0.035, ivory)
        k.box(x, y, 0.081, 1.087, 1.615, 0.011, s > 0 ? 'glass:#7a8589' : 'glass:#656c6f')
        for (let i = -1; i < 2; i++) k.box(x, y + 0.409 * i, 0.106, 1.12, i === 0 ? 0.06 : 0.021, 0.027, ivory)
        for (const v of [-1, 1]) k.box(x + v * 0.185, y, 0.103, 0.019, 1.628, 0.029, ivory)
        k.box(x, y - 0.902, 0.096, 1.342, 0.092, 0.219, ivory)
        k.box(x, y + 0.986, 0.056, 1.423, 0.168, 0.123, 'stock:#e0d2b5')
      }
    return true
  },
} satisfies BuildingDetail
