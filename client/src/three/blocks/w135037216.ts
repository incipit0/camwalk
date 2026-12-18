import type { Kit } from '../kit'
import { bevel, consoleBracket, disc, handle } from '../regional/millGuestJoinery'
import { smallPrint } from '../regional/millLettering'
import { millOrielShop } from '../regional/millOrielParade'
import { ellipse, panel, quad, strip } from '../regional/millPanels'
import type { BuildingDetail } from './types'

// The frontage and window treatments are based on the east end of the
// parade in October 2024 and April 2026. L100 shows a single opening leaf,
// a counter on the viewer's left and a fruit stand on the right.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=XQSSeZoPhIIX0vRU2pIYiQ&heading=246.52&pitch=-7&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=9MJFbkVf530SselkJ_60Fw&heading=218&pitch=11&fov=80
// https://democracy.cambridge.gov.uk/documents/s49973/Appendix%202%20-%20Plans.pdf
const black = '#232224',
  white = '#eeeae1',
  silver = 'metal:#cec9c3',
  putty = '#b2a997',
  wood = '#ac7846',
  fruit = ['#d9ad3f', '#a13730', '#7e9840', '#dc762a', '#8c3734', '#55834a']

function fascia(k: Kit, w: number) {
  k.box(0, 3.098, 0.121, w - 0.507, 0.711, 0.227, black)
  for (const y of [2.769, 3.429]) k.box(0, y, 0.16, w - 0.519, 0.055, 0.331, '#373638')
  k.box(0, 3.494, 0.145, w - 0.462, 0.09, 0.407, '#706e67')
  // Circular badge, simplified basket and two-line strapline.
  const x = -w / 2 + 0.809
  ellipse(k, x, 3.102, 0.241, 0.314, 0.314, white, 24)
  ellipse(k, x, 3.125, 0.246, 0.246, 0.212, '#b02e25', 22)
  for (const s of [-1, 1]) strip(k, x, 3.258, x + s * 0.118, 3.124, 0.253, 0.02, white)
  quad(
    k,
    [x - 0.122, 3.018, 0.25],
    [x + 0.122, 3.018, 0.25],
    [x + 0.153, 3.126, 0.25],
    [x - 0.153, 3.126, 0.25],
    white
  )
  for (let i = -2; i <= 2; i++) panel(k, x + i * 0.046, 3.072, 0.255, 0.018, 0.069, '#b73929')
  k.sign(-0.812, 3.108, 0.253, 5.576, 0.582, 'BROTHERS', 'transparent', white, 0, {
    font: 'Georgia,serif',
    weight: 800,
    tracking: 0.064,
    height: 1.23,
    raised: true,
  })
  for (const s of [-1, 1])
    k.sign(
      w / 2 - 1.675,
      3.117 + s * 0.134,
      0.256,
      2.421,
      0.25,
      s > 0 ? 'Your International' : 'Supermarket',
      black,
      white,
      0,
      {
        weight: 600,
        height: 1.08,
        tracking: 0.014,
      }
    )
  k.box(0, 2.756, 0.195, w - 0.581, 0.088, 0.414, silver)
  k.box(0, 2.622, 0.35, w - 0.739, 0.184, 0.033, black)
  k.sign(
    0,
    2.619,
    0.372,
    w - 1.249,
    0.168,
    'ORGANIC PRODUCTS    •    GROCERY    •    FRESH FRUIT & VEG    •    BAKERY',
    'transparent',
    white,
    0,
    { font: 'Arial,sans-serif', height: 0.87, tracking: 0.061 }
  )
  // Short perpendicular sign above the entrance and its cantilever.
  k.box(0, 3.994, 0.587, 0.054, 0.054, 1.146, black)
  k.box(0, 3.722, 0.792, 0.091, 0.504, 0.719, black)
  k.box(0, 3.788, 0.053, 0.103, 0.573, 0.113, black)
  for (const s of [-1, 1])
    k.at(s * 0.052, 3.722, 0.791, (s * Math.PI) / 2, () => {
      smallPrint(k, 0, 0, 0, 0.672, 0.118, 'BROTHERS', white)
    })
}

function entrance(k: Kit) {
  k.box(0, 1.286, 0.034, 1.704, 2.622, 0.067, black)
  // Align the aisle in the shared retail panorama with the clear leaf.
  // Carry the backing behind both jambs, keeping the door on its axis.
  k.box(0.05, 1.207, 0.082, 1.694, 2.358, 0.019, 'retailWindow:#867960')
  // Foreshorten the ribbed entrance mat into the aisle. Paint it on
  // the room side of the glass to leave the threshold clear.
  quad(k, [-0.46, 0.106, 0.096], [0.46, 0.106, 0.096], [0.271, 0.866, 0.096], [-0.271, 0.866, 0.096], '#524d44')
  quad(
    k,
    [-0.392, 0.108, 0.099],
    [0.392, 0.108, 0.099],
    [0.226, 0.804, 0.099],
    [-0.226, 0.804, 0.099],
    '#6d6659'
  )
  for (const y of [0.285, 0.466, 0.608, 0.725]) panel(k, 0, y, 0.102, 0.826 - 0.48 * y, 0.011, '#4b453d')
  k.box(0, 1.187, 0.121, 0.901, 2.248, 0.011, 'plateGlass:#c3c2bd')
  for (const s of [-1, 1]) {
    k.box(s * 0.45, 1.169, 0.123, 0.069, 2.305, 0.083, silver)
    k.box(s * 0.821, 1.281, 0.139, 0.064, 2.604, 0.136, silver)
    quad(
      k,
      [s * 0.784, 0.044, 0.104],
      [s * 0.855, 0.044, 0.251],
      [s * 0.855, 2.557, 0.251],
      [s * 0.784, 2.557, 0.104],
      '#74716d'
    )
  }
  for (const y of [0.081, 2.309]) k.box(0, y, 0.14, 1.591, 0.095, 0.083, silver)
  handle(k, -0.378, 1.132, 0.168, 0.623, silver)
  // Printed produce strip on the return beside the single leaf.
  panel(k, 0.641, 1.183, 0.15, 0.29, 2.089, '#35402a')
  for (let i = 0; i < 11; i++) {
    const u = 0.647 + ((i % 2) - 0.5) * 0.075,
      v = 0.265 + i * 0.182
    disc(k, u, v, 0.154 + (i % 2) * 0.004, 0.107, fruit[i % fruit.length], 0.003, i === 0 || i === 10 ? 6 : 8)
    if (i % 2) strip(k, u - 0.057, v + 0.042, u - 0.014, v + 0.064, 0.161, 0.022, '#e6b671')
  }
  panel(k, -0.646, 1.446, 0.151, 0.26, 0.349, white)
  for (let i = 0; i < 4; i++) panel(k, -0.646, 1.52 - i * 0.044, 0.155, 0.187, 0.013, '#61605a')
}

function provisions(k: Kit, w: number) {
  // A few irregular runs of packets, jars and price cards behind the
  // window. Use the shared deeper interior in the gaps between the bays.
  const step = (w - 0.151) / 10
  for (let j = 0; j < 3; j++) {
    const y = 0.551 + j * 0.42
    k.box(0, y, 0.122, w - 0.104, 0.063, 0.157, wood)
    panel(k, 0, y + 0.014, 0.204, w - 0.096, 0.021, '#d3a676')
    for (let i = 0; i < 10; i++) {
      const x = step * (i - 4.5),
        d = (Math.floor(i / 3) + j * 2) % 7,
        h = 0.198 + (((i % 3) * 7 + j * 4) % 5) * 0.026
      const pigment = d === 6 ? '#c7ad80' : fruit[d]
      panel(k, x, y + 0.034 + h / 2, 0.164, step - 0.021, h, pigment)
      if (i % 3 === 2) panel(k, x + step * 0.399, y + 0.033 + h / 2, 0.168, 0.029, h, '#725438')
      if ((i + j) % 3) {
        panel(k, x - 0.011, y + 0.067 + h / 2, 0.171, step - 0.077, 0.078, '#dac895')
        if (i % 2) panel(k, x - 0.021, y + 0.067 + h / 2, 0.175, 0.133, 0.023, pigment)
      } else {
        panel(k, x, y + 0.044 + h, 0.172, step - 0.059, 0.031, '#f0e2bf')
        panel(k, x, y, 0.209, 0.123, 0.05, white)
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * w * 0.255
    k.box(x, 1.809, 0.101, w * 0.459, 0.21, 0.087, '#805631')
    for (let i = 0; i < 7; i++) {
      const u = x + (i - 3) * 0.194
      disc(k, u, 1.965, 0.139 + (i % 2) * 0.005, 0.111, fruit[(i + s + 1) % fruit.length], 0.055)
      if (i % 2) disc(k, u - 0.079, 1.884, 0.157, 0.094, fruit[(i + s + 2) % fruit.length], 0.046)
      strip(k, u - 0.061, 1.993, u - 0.026, 2.016, 0.148, 0.023, '#ddad6c')
    }
    for (const y of [1.764, 1.83]) panel(k, x, y, 0.168, w * 0.454, 0.036, '#cf9764')
  }
}

function counter(k: Kit, w: number) {
  k.box(0, 0.74, 0.109, w - 0.12, 0.509, 0.134, '#807469')
  k.box(0, 1.031, 0.11, w - 0.063, 0.061, 0.167, silver)
  panel(k, 0, 1.164, 0.134, w - 0.136, 0.185, '!#d6bb88')
  const step = (w - 0.139) / 4
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * step
    panel(k, x, 0.824, 0.185, step - 0.025, 0.621, j % 2 ? '#674236' : '#4f392f')
    ellipse(k, x, 0.839, 0.19, 0.342, 0.225, '#e0d2b0', 10)
    for (let i = -1; i <= 1; i += 2) {
      const u = x + 0.101 * i,
        y = 0.831 + 0.067 * Math.cos(i + j)
      ellipse(k, u, y, 0.199 + i * 0.003, 0.159, 0.106, j % 2 ? '#a64631' : '#ca8353', 7)
      for (let n = -1; n <= 1; n += 2)
        strip(
          k,
          u - 0.067 + n * 0.042,
          y - 0.03 - n * 0.013,
          u - 0.004 + n * 0.042,
          y + 0.04 - n * 0.013,
          0.211,
          0.013,
          j % 2 ? '#e4b494' : '#9b492f'
        )
      strip(k, u - 0.04, y + 0.075, u + 0.034, y + 0.074, 0.213, 0.017, '#618437')
    }
    panel(k, x, 1.176, 0.15, step - 0.096, 0.065, '#96543b')
  }
  panel(k, -0.253, 1.626, 0.117, 0.832, 0.535, '#908170')
  panel(k, -0.253, 1.626, 0.131, 0.738, 0.43, '#2f2d29')
  panel(k, -0.253, 1.332, 0.152, 0.163, 0.163, '#68635a')
  k.box(0, 1.277, 0.105, w - 0.13, 0.064, 0.151, silver)
}

function supermarket(k: Kit, w: number) {
  const width = (w - 2.294) / 2
  entrance(k)
  for (const s of [-1, 1]) {
    const post = s * (w / 2 - 0.149)
    k.box(post, 1.358, 0.12, 0.287, 2.766, 0.223, white)
    bevel(k, post, 1.578, 0.25, 0.188, 1.983, 0.018, putty, white)
    panel(k, post, 1.576, 0.255, 0.125, 1.881, '#e6dfd1')
    k.box(post, 0.24, 0.139, 0.302, 0.548, 0.262, putty)
    consoleBracket(k, post, 0.273, white, putty)
    k.at(s * (0.852 + width / 2), 0, 0, 0, () => {
      // The checkout looks past a shelf end. The stock on the other
      // side hides most of the internal shelving beyond the fruit stand.
      const offset = s < 0 ? -0.052 : 0.016
      k.box(offset, 1.506, 0.035, width + 0.024, 2.169, 0.061, 'retailWindow:#514d3c')
      k.box(0, 0.182, 0.107, width, 0.481, 0.218, putty)
      for (const i of [-1, 1]) k.box((i * width) / 4, 0.193, 0.221, width / 2 - 0.081, 0.325, 0.026, white)
      ellipse(k, -s * width * 0.286, 0.185, 0.238, 0.135, 0.133, black, 12)
      for (let i = -2; i <= 2; i++)
        panel(k, -s * width * 0.286, 0.185 + 0.037 * i, 0.241, 0.218 - 0.027 * Math.abs(i), 0.01, '#5a5853')
      k.box(0, 0.441, 0.119, width, 0.089, 0.263, silver)
      if (s > 0) provisions(k, width)
      else counter(k, width)
      k.box(0, 1.518, 0.238, width - 0.062, 2.079, 0.013, 'plateGlass:#d5d9cf')
      for (const u of [-1, 0, 1]) k.box(u * (width / 2 - 0.021), 1.49, 0.182, 0.051, 2.156, 0.165, silver)
      k.box(0, 2.287, 0.185, width, 0.044, 0.171, silver)
      for (const u of [-1, 1]) panel(k, u * width * 0.221, 2.407, 0.111, 1.149, 0.027, '!#fce9bf')
    })
  }
  fascia(k, w)
}
const model: BuildingDetail = {
  id: 'w135037216',
  name: 'Brothers',
  aliases: ['28 Mill Road', 'Brothers supermarket'],
  view: [1135.3, 298.51, 1128.8, 308.35, 3.97],
  ...millOrielShop(28, [1132.8, 310.9], supermarket),
}
export default model
