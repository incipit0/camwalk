import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import {
  casements,
  dormerSlope,
  face,
  oval,
  quad,
  rail,
  stroke,
  twoLights,
} from '../regional/coventGardenJunction'
import type { BuildingDetail } from './types'

// Lucy Walker's 2017 view records the empty fixing holes in the old board,
// the two distinct roof slopes, two-pot stack and the smaller western dormer.
// https://capturingcambridge.org/mill-road-area/mill-road/38-mill-road-mezereon-cottage/
// The later photograph shows the fit-out, including the display branches.
// https://www.hoteles.com/go/england/great-restaurants-cambridge
// April 2026 Street View still shows the old pale fascia.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=fR4cDqdtkxDSaE-AbTDyjw&heading=224&pitch=11
const green = '#273632',
  iron = 'metal:#4d4a45',
  brass = 'metal:#d6ad68',
  stock = 'stock:#c6bda3',
  lead = 'metal:#a4a19a'

function cottage(k: Kit, w: number) {
  // Stop ends close the gutter above the two breaks in the eaves.
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.009), 6.157, 0.079, 0.026, 0.17, 0.248, iron)
  const x = -w / 2 + 0.532
  k.box(x, 7.902, -2.397, 0.693, 1.84, 0.884, stock)
  k.box(x, 7.459, -2.397, 0.823, 0.166, 1.156, lead, 0.536)
  for (const [y, width] of [
    [8.693, 0.768],
    [8.815, 0.848],
    [8.923, 0.89],
  ])
    k.box(x, y, -2.397, width, 0.125, width + 0.174, stock)
  for (const s of [-1, 1]) {
    k.cyl(x + 0.141 * s, 9.192, -2.395, 0.101, 0.115, 0.452, '#a26145', 8)
    k.cyl(x + 0.141 * s, 9.397, -2.395, 0.115, 0.115, 0.05, '#744638', 8)
  }
  // Raised verge between the two former premises. The right parapet
  // and gabled dormer terminate at the pitch of the main roof.
  k.rod(-0.395, 6.224, 0, -0.425, 8.611, -4.07, 0.087, iron)
  k.tri([w / 2 - 0.108, 7.614, -2.375], [w / 2 - 0.108, 8.969, -4.08], [w / 2 - 0.108, 7.614, -5.781], stock, [
    [0, 0],
    [1.705, 1.355],
    [3.406, 0],
  ])
  k.box(w / 2 - 0.108, 8.279, -3.22, 0.186, 0.127, 2.197, stock, 0.674)
  k.at(1.24, 0, -1.156, 0, () => {
    const eave = 7.942,
      apex = 8.561
    k.tri([-0.574, eave, 0], [0.574, eave, 0], [0, apex, 0], '#a89a80')
    for (const s of [-1, 1]) {
      const edge = s * 0.575
      k.tri([edge, 6.747, 0], [edge, eave, 0], [edge, eave, -1.88], '#958b72')
      dormerSlope(k, s * 0.649, 7.89, apex, 0.078, -1.875, -2.914, 'slate:#747574')
      k.box(s * 0.317, 8.236, 0.05, 0.963, 0.082, 0.121, iron, 0, 0, -s * 0.785)
      twoLights(k, s * 0.279, 7.39, 0.517, 1.04, '#9d9990')
    }
    k.box(0, 7.372, -0.041, 1.156, 1.185, 0.083, '#5c584e')
    k.box(0, 6.826, 0.058, 1.237, 0.126, 0.211, lead, 0.3)
  })
  k.at(-1.589, 0, 0, 0, () => casements(k, 1.668, 3, 5.711, 3.792))
  for (const u of [0.218, 1.901]) {
    twoLights(k, u, 4.891, 0.821, 1.632)
    k.box(u, 4.012, 0.088, 0.957, 0.083, 0.202, iron)
    face(k, u, 5.79, 0.021, 1.004, 0.124, '#746658')
  }
  // The two short lines of tooling indicate the scale of the small,
  // weathered namestone between the sash windows, below the eaves.
  face(k, 1.074, 5.661, 0.019, 0.488, 0.167, '#95876c')
  for (const y of [5.631, 5.691])
    for (let i = 0; i < 8; i++) face(k, 0.919 + i * 0.044, y, 0.026, 0.028, 0.018, '#716553')
  k.box(-w / 2 + 0.061, 5.519, 0.102, 0.146, 0.062, 0.062, iron, 0, 0, -0.15)
  for (const x of [-0.653, -0.289]) {
    k.box(x, 4.273, 0.024, 0.039, 1.009, 0.058, '#e4d4ae')
    for (const y of [3.862, 4.686]) face(k, x, y, 0.057, 0.049, 0.021, '#9e8865')
  }
  k.rod(-w / 2 + 0.117, 4.084, 0.101, -w / 2 + 0.667, 3.903, 0.064, 0.013, iron)
  k.box(-2.697, 3.719, 0.031, 0.162, 0.129, 0.089, '#34475b')
  k.tri([-2.892, 3.647, 0.079], [-2.502, 3.647, 0.079], [-2.697, 3.918, 0.079], '#266080')
  face(k, -2.697, 3.734, 0.091, 0.163, 0.035, '#e3decf')
}

function paperBag(k: Kit, x: number, y: number, w: number, z: number, tone: string) {
  const h = w * 1.244
  face(k, x, y, z, w, h, tone)
  const l = x - w / 2
  quad(
    k,
    [l, y - h / 2, z],
    [l - 0.044, y - h / 2 + 0.012, z - 0.089],
    [l - 0.044, y + h / 2 + 0.014, z - 0.089],
    [l, y + h / 2, z],
    '#a48a60'
  )
  const r = x + w / 2
  quad(
    k,
    [r, y - h / 2, z],
    [r - 0.044, y - h / 2 + 0.012, z - 0.089],
    [r - 0.044, y + h / 2 + 0.014, z - 0.089],
    [r, y + h / 2, z],
    '#826447'
  )
  quad(
    k,
    [l, y + h / 2, z],
    [r, y + h / 2, z],
    [r - 0.044, y + h / 2 + 0.014, z - 0.089],
    [l - 0.044, y + h / 2 + 0.014, z - 0.089],
    '#624e37'
  )
  face(k, x + 0.019, y + 0.018, z + 0.007, w * 0.47, h * 0.327, '#ebd3a7')
  face(k, x + 0.022, y + 0.015, z + 0.014, w * 0.274, 0.012, '#806345')
  for (const s of [-1, 1])
    stroke(k, x + s * w * 0.28, y + h / 2 - 0.015, x, y + h / 2 + 0.102, z + 0.006, 0.009, '#b08e57')
}

// A string of warm points and different kraft bags sit on each bare
// branch, within the two glazed returns. The timber bases hide the feet.
function display(k: Kit, x: number, width: number, side: number) {
  const stem = x + side * 0.102
  stroke(k, stem, 0.23, stem + side * 0.08, 1.391, 0.254, 0.041, '#5e4231')
  stroke(k, stem + side * 0.08, 1.379, stem - side * 0.134, 2.464, 0.254, 0.032, '#5e4231')
  for (const [i, y] of [0.568, 0.954, 1.319, 1.771, 2.024].entries()) {
    const branch = side * (i % 2 === 0 ? -1 : 1)
    const u = stem + (i < 3 ? ((y - 0.23) * 0.08) / 1.161 : 0.08 - ((y - 1.379) * 0.214) / 1.085) * side
    const tip = x + branch * width * 0.411
    quad(
      k,
      [u, y - 0.015, 0.254],
      [tip, y + 0.353, 0.274],
      [tip, y + 0.371, 0.274],
      [u, y + 0.015, 0.254],
      '#755137'
    )
    stroke(k, (u + tip) / 2, y + 0.184, (u + tip) / 2 - branch * 0.067, y + 0.423, 0.265, 0.014, '#6d5034')
    for (let j = 1; j < 5; j++) {
      const t = j / 4
      face(k, u + (tip - u) * t, y + 0.368 * t, 0.279, j % 2 ? 0.016 : 0.027, 0.027, '!#ffd485')
    }
    if (i % 2 === 0 || i === 3) {
      const size = i === 2 ? 0.144 : 0.23
      const bx = u * 0.29 + tip * 0.71
      quad(
        k,
        [bx - 0.005, y + 0.26, 0.268],
        [bx + 0.005, y + 0.26, 0.268],
        [bx + 0.005, y + 0.136, 0.352],
        [bx - 0.005, y + 0.136, 0.352],
        '#b78d58'
      )
      paperBag(k, bx, y + 0.042 - size * 0.622, size, 0.346, i === 2 ? '#c8a675' : '#d7bb8e')
    }
  }
  const edge = x - side * (width / 2 - 0.009)
  k.box(x, 0.102, 0.258, width, 0.296, 0.542, green)
  k.box(x, 0.259, 0.271, width + 0.012, 0.035, 0.546, '#48504b')
  k.box(edge, 1.459, 0.319, 0.016, 2.397, 0.373, 'plateGlass:#dedfcc')
  k.box(x, 1.462, 0.508, width - 0.032, 2.395, 0.013, 'plateGlass:#c2d0c8')
  k.box(edge, 1.462, 0.509, 0.018, 2.409, 0.024, lead)
  k.box(x + side * (width / 2 - 0.036), 1.35, 0.267, 0.077, 2.751, 0.543, green)
}

// The open-plan room is continuous across the windows. Fit a small counter
// and table behind the glass, ahead of the shared parallax backdrop.
// https://www.squaremeal.co.uk/restaurants/vanderlyle_25364
function shop(k: Kit, w: number) {
  const door = -0.886
  k.box(0, 1.313, -0.702, w - 0.022, 2.735, 1.51, 'restaurantWindow:#4a382b')
  for (const [x, width] of [
    [-2.179, 1.218],
    [0.946, 1.27],
  ]) {
    face(k, x, 0.211, 0.061, width - 0.064, 0.299, '#352d24')
    face(k, x, 0.596, 0.066, width, 0.632, x < 0 ? '#2b413a' : '#7a4540')
    face(k, x, 0.89, 0.071, width + 0.048, 0.058, '#b39164')
    if (x < 0) {
      // The illustrated display has a small timber wine rack under
      // the left sill. The bottles lie on their sides in crossed bays.
      for (const s of [-1, 1]) {
        const center = x + s * 0.278
        face(k, center, 0.573, 0.074, 0.531, 0.51, '#41362d')
        for (const d of [-1, 1]) {
          stroke(k, center + d * 0.262, 0.338, center - d * 0.262, 0.825, 0.082, 0.024, '#96734b')
          for (const i of [-1, 1])
            oval(
              k,
              center + d * 0.177,
              0.571 + i * 0.051,
              0.088,
              0.064,
              0.067,
              i === 1 ? '#604531' : '#ac8b60',
              7
            )
        }
      }
    } else {
      for (let i = -3; i <= 3; i++) face(k, x + i * 0.171, 0.576, 0.073, 0.014, 0.539, '#633d39')
      face(k, x, 0.316, 0.076, width, 0.028, '#b08167')
    }
    for (const d of [-0.276, 0.123, 0.357]) {
      face(k, x + d, 1.018, 0.085, 0.057, 0.206, '#385043')
      face(k, x + d, 1.149, 0.085, 0.022, 0.056, '#516553')
      face(k, x + d, 1.015, 0.093, 0.049, 0.078, '#e7d8ae')
    }
  }
  // Off-centre double leaf and three full height sidelights.
  k.box(-0.167, 1.35, 0.269, 0.202, 2.735, 0.554, green)
  k.box(door, 1.361, 0.117, 1.255, 2.585, 0.013, 'plateGlass:#bccec6')
  k.box(0.676, 1.361, 0.119, 1.475, 2.585, 0.013, 'plateGlass:#c3cfcc')
  for (const x of [-1.527, door, -0.27, -0.066, 0.417, 0.913, 1.406]) {
    rail(k, x, 1.344, 0.115, 0.048, 2.691, 0.068, green)
    face(k, x - 0.016, 1.339, 0.152, 0.009, 2.55, '#5d695d')
  }
  for (const y of [0.128, 2.181]) rail(k, -0.061, y, 0.125, 2.968, 0.071, 0.071, green)
  face(k, door + 0.321, 0.129, 0.166, 0.312, 0.042, '#b0aaa0')
  for (const s of [-1, 1]) {
    const u = door + s * 0.061
    k.box(u, 1.203, 0.196, 0.025, 0.372, 0.031, brass)
    for (const y of [1.033, 1.373]) k.box(u, y, 0.166, 0.026, 0.028, 0.076, brass)
    const width = w / 2 - (s < 0 ? 1.541 : 1.419)
    display(k, (s * (w - width)) / 2, width, s)
  }
  k.box(-0.059, 0.028, 0.274, 2.98, 0.095, 0.563, 'stone:#b7ab98')
  k.box(0, 2.756, 0.279, w, 0.197, 0.58, green)
  for (const x of [-0.846, 0.676, 1.218]) {
    k.box(x, 2.652, 0.339, 0.118, 0.017, 0.106, brass)
    k.box(x, 2.634, 0.342, 0.079, 0.021, 0.072, '!#ffe8af')
  }
  k.box(0, 3.165, 0.246, w - 0.018, 0.653, 0.554, '#d7d7d2')
  for (let j = 1; j < 69; j++) face(k, (j / 69 - 0.5) * w, 3.161, 0.528, 0.008, 0.624, '#c8c5bf')
  k.sign(-0.064, 3.156, 0.546, 3.978, 0.539, 'BARNEYS', 'transparent', '#bdb8ad', 0, {
    weight: 900,
    tracking: 0.303,
    height: 1.212,
    border: false,
  })
  for (let i = 0; i < 7; i++)
    for (const s of [-1, 1]) {
      if ((i === 1 && s < 0) || (i === 6 && s > 0)) continue
      face(k, -1.689 + 0.539 * i + s * 0.072, 3.151 + s * 0.078, 0.551, 0.019, 0.018, '#81796c')
    }
  k.box(0, 3.513, 0.254, w, 0.065, 0.593, lead)
  k.box(w / 2 - 0.319, 3.142, 0.537, 0.157, 0.216, 0.091, '#eee7cd')
  face(k, w / 2 - 0.319, 3.084, 0.593, 0.113, 0.05, '#2c3642')
}
function vanderlyle(k: Kit, w: number) {
  cottage(k, w)
  shop(k, w)
}
const model: BuildingDetail = {
  id: 'w135037190',
  name: 'Vanderlyle',
  aliases: ['38 Mill Road', '40 Mill Road', '38–40 Mill Road', 'Barneys'],
  view: [1177.6, 323.62, 1166.35, 332.95, 3.72],
  ...coventShop({ front: [1168.9, 334.4], wall: stock, eaves: 6.164, ridge: 8.594, end: 'both' }, vanderlyle),
}
export default model
