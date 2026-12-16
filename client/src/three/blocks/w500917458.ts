import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { paradeDormer } from './paradeRoofs'

// https://historicengland.org.uk/listing/the-list/list-entry/1126178
// https://curatingcambridge.co.uk/pages/university-of-cambridge-museums-shop
// https://museums.cam.ac.uk/museum-shops
const timber = '#302c28'
const ivory = '#f6f3e9'
const black = '#1f2223'
const sides = [-1, 1]
const type = { font: 'Arial', weight: 700, height: 0.92, border: false }

function display(k: Kit, x: number, span: number, left: boolean) {
  const covers = ['#697442', '#b35234', '#197079', '#dfa63b', '#9b5769', '#3c4c65']
  k.box(x, 0.327, 0.205, span, 0.516, 0.38, black)
  k.box(x, 0.32, 0.399, span - 0.11, 0.392, 0.028, ivory)
  const labels = left
    ? ['Museum of Classical Archaeology', 'Kettle’s Yard', 'Museum of Zoology']
    : ['Whipple Museum', 'Botanic Garden', 'Sedgwick Museum of Earth Sciences']
  for (let i = 0; i < labels.length; i++)
    k.sign(x, 0.443 - i * 0.12, 0.421, span - 0.161, 0.115, labels[i], ivory, black, 0, type)
  // Circular iron display racks with books, ceramics and botanical prints.
  for (const s of sides) {
    const r = 0.729 + s * 0.023
    for (let i = 0; i < 24; i++) {
      const angle = (i * Math.PI) / 12
      k.box(
        x + r * Math.sin(angle),
        1.401 + r * Math.cos(angle),
        0.218,
        0.203,
        0.024,
        0.081,
        black,
        0,
        0,
        -angle
      )
    }
  }
  for (let row = 0; row < 3; row++) {
    const y = 0.941 + row * 0.441
    const width = row === 1 ? 1.453 : 1.208
    k.box(x, y, 0.232, width, 0.033, 0.26, '#c6a578')
    for (let i = 0; i < 5; i++) {
      const u = x + ((i - 2) * width) / 5
      const colour = covers[(i + 2 * row + (left ? 0 : 3)) % covers.length]
      if (row === 2 || (row === 0 && i % 2)) {
        k.cyl(u, y + 0.081, 0.246, 0.068, 0.066, 0.13, colour)
        k.cyl(u, y + 0.148, 0.246, 0.069, 0.069, 0.011, ivory)
        k.ball(u + 0.07, y + 0.089, 0.24, 0.033, 0.04, 0.015, colour)
      } else {
        k.box(u, y + 0.169, 0.216, 0.213, 0.307, 0.053, colour, -0.123)
        k.box(u, y + 0.167, 0.251, 0.173, 0.26, 0.016, ivory, -0.123)
        k.rod(u - 0.041, y + 0.073, 0.281, u + 0.037, y + 0.242, 0.266, 0.007, '#677946')
        k.ball(u + 0.037, y + 0.216, 0.27, 0.042, 0.051, 0.011, colour)
      }
    }
  }
}

function museums(k: Kit, w: number, h: number) {
  paradeDormer(k, 0, h)
  k.box(0, (3.31 + h) / 2, 0.042, w, h - 3.31, 0.096, ivory)
  for (const y of [3.409, 5.763, h - 0.123]) k.box(0, y, 0.126, w, 0.214, 0.182, timber)
  for (const s of sides) {
    for (const x of [1.451, w / 2 - 0.094]) k.box(s * x, (h + 3.35) / 2, 0.13, 0.18, h - 3.35, 0.157, timber)
    for (const y of [4.6, 6.861]) k.box(s * 1.945, y, 0.142, 0.136, 2.251, 0.142, timber, 0, 0, s * 0.42)
  }
  for (const y of [4.632, 6.886]) {
    k.box(0, y, 0.128, 2.824, 1.629, 0.148, timber)
    k.box(0, y, 0.206, 2.623, 1.454, 0.048, 'leaded:#68747b')
    for (let i = -2; i <= 2; i++) k.box(i * 0.656, y, 0.258, 0.074, 1.501, 0.11, timber)
    k.box(0, y + 0.335, 0.251, 2.703, 0.069, 0.106, timber)
    k.box(0, y - 0.822, 0.229, 2.969, 0.125, 0.312, timber)
  }
  k.box(0, 1.397, 0.04, w, 2.794, 0.106, 'shopWindow:#c3ac96')
  k.box(0, 0.053, 0.224, w, 0.106, 0.462, '#a49f92')
  k.box(0, 3.016, 0.191, w, 0.6, 0.405, black)
  k.sign(0, 3.016, 0.401, w - 0.267, 0.541, 'MUSEUMS', black, ivory, 0, { ...type, tracking: 0.086 })
  for (const s of sides) {
    k.box(s * (w / 2 - 0.094), 1.424, 0.201, 0.188, 2.754, 0.449, black)
    k.box(s * 0.616, 1.433, 0.21, 0.104, 2.712, 0.398, black)
    const span = w / 2 - 0.856
    const centre = s * (0.668 + span / 2)
    display(k, centre, span, s < 0)
    k.sign(centre, 2.486, 0.313, span, 0.4, s < 0 ? 'UNIVERSITY' : 'CAMBRIDGE', ivory, black, 0, type)
  }
  k.box(0, 2.267, 0.209, w, 0.088, 0.361, black)
  k.box(0, 0.261, 0.153, 1.143, 0.327, 0.158, black)
  k.rod(0.442, 0.918, 0.269, 0.442, 1.459, 0.269, 0.024, 'metal:#c0ab81')
  for (const y of [0.958, 1.419]) k.box(0.442, y, 0.178, 0.041, 0.042, 0.179, black)
}

export default {
  id: 'w500917458',
  name: 'University Museums Shop',
  aliases: ['18 King’s Parade', 'University of Cambridge Museums Shop'],
  view: [15.07, -96.28, 21.7, -95.18, 3.4],
  facade(k, { w, h, x, yaw, b }) {
    if (x > 23 || Math.sin(yaw) > -0.95) return false
    // Straightening merges the frontage of 18 with the overlapping footprint
    // of 19. Measure from the southern corner back to the shared jamb.
    if (b[1] > -97.69) {
      const span = Math.hypot(b[0] - 22.13, b[1] + 97.69)
      k.at((w - span) / 2, 0, 0, 0, () => museums(k, span, h))
    }
    return true
  },
} satisfies BuildingDetail
