import type { Kit } from '../kit'
import { face, field, inscription, millSpiceTerrace, oval, quad } from '../regional/millSpiceTerrace'
import { bulb, notice, shopEntrance, windowBay } from '../regional/millSpiceWindows'
import type { BuildingDetail } from './types'

// Tompkins' opening review and its April 2025 frontispiece show a cream
// board with red patterned selvedges, one mullion and a projecting roundel.
// https://cambridgefoodies.me.uk/wp-content/uploads/2025/04/Messenger_creation_EB676399-25E5-4579-A40E-475767B631CE.jpeg
// https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=274&pitch=5&fov=17
// The bar wraps around the roaster, with a shallow shelf at the window.
// https://cambridgefoodies.me.uk/wp-content/uploads/2024/09/messenger_creation_4edc6942-12ef-4215-a92a-eb64e2fa5a876924368239748590400-771x1024.jpeg
// https://noshecambridge.co.uk/
const paint = '#515154',
  ink = '#3e4c42',
  cream = '#fff5d9',
  red = '#a45140',
  gold = '#c9945f'

function carpetBand(k: Kit, w: number, y: number) {
  face(k, 0, y, 0.338, w, 0.078, red)
  for (let i = 0; i < 32; i++) {
    const x = ((i - 15.5) * w) / 32
    quad(
      k,
      [x - 0.067, y, 0.345],
      [x, y - 0.033, 0.345],
      [x + 0.067, y, 0.345],
      [x, y + 0.033, 0.345],
      i % 2 ? cream : gold
    )
    quad(k, [x - 0.037, y, 0.348], [x, y - 0.021, 0.348], [x + 0.037, y, 0.348], [x, y + 0.021, 0.348], red)
  }
}

function nameboard(k: Kit, w: number) {
  face(k, 0, 3.02, 0.325, w - 0.523, 0.71, cream)
  for (const y of [2.708, 3.332]) carpetBand(k, w - 0.531, y)
  k.sign(0, 3.093, 0.339, 2.449, 0.411, 'Noshe', 'transparent', ink, 0, {
    height: 1.108,
    weight: 500,
    tracking: 0.062,
  })
  k.sign(0, 2.842, 0.341, w - 1.149, 0.143, 'COFFEEHOUSE & AFGHAN RESTAURANT', 'transparent', '#694c3e', 0, {
    weight: 600,
    height: 0.991,
    tracking: 0.182,
  })
  // Irregular gold cartouche to the left of the wordmark.
  const outline = [
    [-0.401, -0.056],
    [-0.314, -0.105],
    [-0.162, -0.206],
    [-0.078, -0.126],
    [0.072, -0.108],
    [0.107, -0.001],
    [0.301, 0.101],
    [0.407, 0.09],
    [0.322, 0.175],
    [0.115, 0.146],
    [0.013, 0.203],
    [-0.085, 0.12],
    [-0.235, 0.144],
    [-0.367, 0.103],
  ]
  for (const [i, [u, v]] of outline.entries()) {
    const [p, q] = outline[(i + 1) % outline.length]
    k.tri([-1.811, 3.083, 0.339], [-1.811 + u, 3.083 + v, 0.339], [-1.811 + p, 3.083 + q, 0.339], gold)
  }
  const x = w / 2 - 0.306
  k.box(x, 2.765, 0.437, 0.058, 0.071, 0.362, paint)
  k.at(x, 2.733, 0.659, Math.PI / 2, () => {
    const edge = (i: number, z: number): [number, number, number] => [
      0.246 * Math.cos((i * Math.PI) / 9),
      0.246 * Math.sin((i * Math.PI) / 9),
      z,
    ]
    for (let i = 0; i < 18; i++)
      quad(k, edge(i, -0.057), edge(i + 1, -0.057), edge(i + 1, 0.057), edge(i, 0.057), '#bcb9b1')
    for (const s of [-1, 1]) {
      oval(k, 0, 0, 0.057 * s, 0.492, 0.492, '#f8f5df')
      oval(k, 0, 0.074, 0.061 * s, 0.133, 0.133, '#b87148', 12)
      oval(k, 0, 0.074, 0.063 * s, 0.101, 0.101, '#e3b478', 12)
      k.sign(0, -0.05, 0.072 * s, 0.378, 0.131, 'Noshe', 'transparent', ink, s === 1 ? 0 : Math.PI, {
        height: 0.99,
      })
    }
  })
}

function coffeeBar(k: Kit, x: number, w: number) {
  // Slender front counter, three bar seats and the copper-coloured
  // tile panel at its return. The dark roaster sits below the flue.
  k.box(x, 1.041, 0.157, w - 0.279, 0.114, 0.164, '#d4a56e')
  face(k, x, 1.073, 0.244, w - 0.341, 0.017, '#edc28d')
  for (const i of [-1, 0, 1]) {
    const px = x + 0.251 + i * w * 0.235
    k.box(px, 0.496, 0.13, 0.057, 0.469, 0.039, '#735036')
    k.box(px, 0.716, 0.156, 0.403, 0.089, 0.083, '#945f46')
    field(k, px, 0.888, 0.178, 0.532, 0.366, '#785344', '#454548', 0.049)
  }
  const u = x - w / 2 + 0.514
  face(k, u, 1.805, 0.079, 0.832, 1.711, '#9f5741')
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++) {
      const a = u + (i - 2) * 0.153,
        b = 1.167 + j * 0.155
      face(k, a, b, 0.09, 0.146, 0.147, '#e7d6b0')
      quad(
        k,
        [a - 0.071, b, 0.095],
        [a, b - 0.067, 0.095],
        [a + 0.071, b, 0.095],
        [a, b + 0.067, 0.095],
        (i + j) % 2 ? red : '#736043'
      )
    }
  k.box(u, 1.137, 0.176, 0.469, 0.106, 0.134, '#555047')
  k.cyl(u, 1.289, 0.135, 0.117, 0.117, 0.514, '#302c29', 9, 0, 0, Math.PI / 2)
  for (const s of [-1, 1]) face(k, u + s * 0.173, 1.28, 0.255, 0.019, 0.189, '#bc9b75')
  k.box(u - 0.291, 1.969, 0.153, 0.099, 1.381, 0.068, '#989388')
  face(k, u - 0.301, 1.973, 0.193, 0.018, 1.362, '#ded9cd')
  face(k, u + 0.073, 1.805, 0.091, 0.447, 0.113, '#cb9471')
  inscription(k, u + 0.073, 1.805, 0.098, 0.077, 'KENZA', '#422f2b')
  for (let i = 0; i < 4; i++) bulb(k, x - 0.671 + i * 0.476, 2.229 - (i % 2) * 0.087, 0.197, 2.671)
  for (const i of [-1, 1]) {
    const px = x + i * 0.744
    oval(k, px + 0.049, 1.186, 0.184, 0.066, 0.061, '#fff0d5', 8)
    oval(k, px + 0.053, 1.186, 0.187, 0.038, 0.031, '#83694f', 8)
    k.box(px, 1.111, 0.174, 0.168, 0.016, 0.121, '#ead4bf')
    for (const s of [-1, 1])
      quad(
        k,
        [px, 1.118, 0.223],
        [px + s * 0.036, 1.118, 0.181],
        [px + s * 0.059, 1.22, 0.181],
        [px, 1.22, 0.231],
        '#faedd4'
      )
    oval(k, px, 1.22, 0.216, 0.111, 0.013, '#7a5245', 8)
  }
}

function noshe(k: Kit, w: number) {
  const x = -0.563,
    pane = w - 1.656
  windowBay(k, x, pane, 0.278, 2.668, paint, 'cafeWindow:#af8b71', 'plateGlass:#d9e1dc', paint, -0.02)
  k.box(x, 1.446, 0.267, 0.071, 2.402, 0.101, paint)
  k.box(x, 2.719, 0.195, pane, 0.127, 0.223, paint)
  coffeeBar(k, x, pane)
  face(k, x, 0.095, 0.247, pane - 0.028, 0.261, cream)
  inscription(k, x, 0.124, 0.255, 0.114, 'CAMBRIDGE', ink, false, 12)
  face(k, x, -0.01, 0.253, pane, 0.037, red)
  const door = w / 2 - 0.767
  shopEntrance(k, door, 1.126, paint, 'cafeWindow:#80695a', 2.287, 0.378, 0.0085)
  k.box(door, 2.479, 0.145, 1.129, 0.389, 0.253, paint)
  field(k, door, 2.474, 0.298, 0.968, 0.266, '#696664', '#37363b')
  const open = x + pane * 0.338
  face(k, open, 2.058, 0.289, 0.535, 0.246, ink)
  face(k, open, 2.058, 0.292, 0.514, 0.224, cream)
  face(k, open, 2.058, 0.295, 0.496, 0.206, ink)
  inscription(k, open, 2.058, 0.301, 0.129, 'OPEN', cream)
  for (const i of [-1, 1])
    notice(k, x + pane * 0.337 + i * 0.177, 1.707, 0.291, 0.307, 0.281, cream, i < 0 ? '#91643c' : '#7a736c')
  nameboard(k, w)
}

const model: BuildingDetail = {
  id: 'w135037192',
  name: 'Noshe',
  aliases: ['18 Mill Road'],
  view: [1111.35, 282.86, 1104.85, 292.7, 3.97],
  ...millSpiceTerrace(
    {
      front: [1107.8, 294.7],
      wall: 'stock:#cfc4b0',
      offset: 0.154,
      bayWidth: 1.728,
      frame: '#544749',
      cap: '#524f52',
      paint,
      flat: 18,
      flatPaint: paint,
    },
    noshe
  ),
}
export default model
