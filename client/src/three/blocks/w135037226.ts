import type { Kit } from '../kit'
import {
  bevel,
  consoleBracket,
  handle,
  oval,
  panel,
  quad,
  smallPrint,
  strip,
} from '../regional/millGuestJoinery'
import { millOrielShop } from '../regional/millOrielParade'
import type { Point } from '../regional/millParadeRoof'
import type { BuildingDetail } from './types'

// Use the documented Bike Shed frontage of October 2024 for this named
// destination. The April 2026 panorama reads 'The Retro Shed'. See record.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=fZFMP5ja6DN8uqZ6wqCcrg&heading=231&pitch=11&fov=75
// https://millroadtraders.wordpress.com/2014/11/18/the-bike-shed/
const red = '#d84223',
  scarlet = '#ef5428',
  shadow = '#7f251e',
  dark = '#202524',
  chrome = 'metal:#babdb8',
  cream = '#f4f3e4'
const wordmark = {
  font: 'Arial,sans-serif',
  weight: 900,
  height: 1.226,
  tracking: 0.067,
  border: false,
  raised: true,
}
const print = { font: 'Arial,sans-serif', weight: 700, height: 0.952, border: false }
function ring(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  w: number,
  color: string,
  segments: number,
  start = 0,
  end = 2 * Math.PI
) {
  const point = (a: number, rad: number): Point => [x + Math.cos(a) * rad, y + Math.sin(a) * rad, z]
  let outer = point(start, r),
    inner = point(start, r - w)
  for (let i = 1; i <= segments; i++) {
    const a = start + ((end - start) * i) / segments
    const rim = point(a, r),
      edge = point(a, r - w)
    quad(k, outer, rim, edge, inner, color)
    outer = rim
    inner = edge
  }
}

function cycle(k: Kit, basket: boolean) {
  const frame = basket ? '#ae2b26' : '#adc655',
    axle = 0.497,
    tire = 0.337
  for (const x of [-0.535, 0.535]) {
    // Tyre, machined rim and alternating silver spokes. All of the very
    // thin detail fits between the interior backing and the plate glass.
    const z = 0.155
    ring(k, x, axle, z, tire, 0.039, dark, 24)
    ring(k, x, axle, z + 0.003, tire - 0.039, 0.014, chrome, 24)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      strip(
        k,
        x - 0.018 * Math.cos(a),
        axle + 0.017 * Math.sin(a),
        x + 0.288 * Math.cos(a),
        axle + 0.288 * Math.sin(a),
        z - (i % 2 ? 0.011 : 0.007),
        0.004,
        i % 2 ? chrome : '#babbb5'
      )
    }
    oval(k, x, axle, z + 0.007, 0.029, 0.029, chrome, 6)
    if (basket) ring(k, x, axle, z + 0.009, 0.362, 0.017, '#c9bba5', 9, 0.297, 2.969)
  }
  // Sloping step-through on the town side, diamond frame opposite.
  const bar = (x: number, y: number, u: number, v: number, w: number, color = frame) => {
    const z = color === frame ? 0.179 : color === dark ? 0.184 : 0.174
    strip(k, x, y, u, v, z, w, color)
  }
  bar(-0.535, axle, -0.063, 0.453, 0.024)
  bar(-0.535, axle, -0.184, 0.882, 0.022)
  bar(-0.063, 0.453, -0.206, 0.979, 0.038)
  bar(-0.206, 0.979, -0.235, 1.095, 0.026, '#d9d7ca')
  bar(-0.063, 0.453, 0.399, 0.849, 0.041)
  bar(-0.184, 0.882, 0.363, basket ? 0.734 : 0.941, 0.032)
  if (basket) bar(0.363, 0.734, 0.411, 0.794, 0.033)
  bar(0.326, 1.112, 0.459, 0.68, 0.046)
  bar(0.459, 0.68, 0.535, axle, 0.024)
  bar(0.326, 1.112, 0.287, 1.193, 0.021, '#e2ded3')
  bar(0.287, 1.193, 0.138, 1.212, 0.034, dark)
  // Loop of brake housing under the bars and the rear brake on the stay.
  bar(0.173, 1.202, 0.272, 1.032, 0.009, dark)
  bar(0.272, 1.032, 0.458, 1.012, 0.009, dark)
  bar(0.458, 1.012, 0.489, 0.932, 0.009, dark)
  bar(0.489, 0.932, 0.432, 0.827, 0.009, dark)
  for (const side of [-1, 1]) {
    bar(0.418 + side * 0.039, 0.86, 0.399, 0.827, 0.024, dark)
    bar(-0.312 + side * 0.039, 0.783, -0.312, 0.741, 0.022, dark)
  }
  k.box(-0.266, 1.097, 0.176, 0.225, 0.048, 0.071, dark, 0, 0, -0.048)
  oval(k, -0.063, 0.453, 0.186, 0.092, 0.092, chrome, 10)
  oval(k, -0.063, 0.453, 0.19, 0.067, 0.067, dark, 8)
  for (const s of [-1, 1]) {
    strip(k, -0.535, axle + s * 0.04, -0.063, 0.453 + s * 0.09, 0.19, 0.009, dark)
    strip(k, -0.063, 0.453, -0.063 + 0.092 * s, 0.453 + 0.104 * s, 0.192, 0.017, chrome)
    panel(k, -0.063 + 0.092 * s, 0.453 + 0.104 * s, 0.196, 0.09, 0.023, dark)
  }
  if (basket) {
    const straw = '#b88353',
      wicker = '#72533a'
    for (const s of [-1, 1]) bar(0.535, axle, 0.566 + s * 0.141, 0.918, 0.012, chrome)
    quad(k, [0.421, 0.884, 0.187], [0.719, 0.884, 0.187], [0.778, 1.148, 0.187], [0.37, 1.148, 0.187], straw)
    for (let i = -4; i <= 4; i++)
      strip(k, 0.57 + 0.037 * i, 0.885, 0.57 + 0.048 * i, 1.148, 0.19, 0.012, wicker)
    for (let i = 0; i < 6; i++) panel(k, 0.57, 0.907 + 0.04 * i, 0.194, 0.301 + 0.018 * i, 0.013, '#d4a36b')
    panel(k, 0.57, 1.147, 0.201, 0.425, 0.025, wicker)
  }
}

function display(k: Kit, x: number, w: number, s: number) {
  k.at(x, 0, 0, 0, () => {
    k.box(0, 1.374, 0.039, w, 2.553, 0.062, 'retailWindow:#8f886e')
    panel(k, 0, 2.35, 0.083, w, 0.509, '#332d26')
    panel(k, 0.101, 2.513, 0.088, 1.113, 0.027, '!#ffedb6')
    // Hang two spares in the open half of the display. The other
    // half is occupied by the jacket and the paper transfer.
    for (const i of [0, 1]) {
      const u = i * 0.541
      panel(k, u, 2.191, 0.094, 0.022, 0.379, '#989583')
      ring(k, u, 1.791 + i * 0.115, 0.105, 0.338, 0.039, '#2f2d27', 16)
    }
    if (s < 0) {
      // High-visibility jacket hanging from the rail behind the cycle.
      panel(k, -0.523, 1.73, 0.119, 0.476, 0.719, '#d7de39')
      for (const side of [-1, 1]) {
        strip(k, -0.523 + 0.203 * side, 2.039, -0.523 + 0.349 * side, 1.492, 0.122, 0.146, '#becd30')
        strip(k, -0.523 + 0.163 * side, 2.095, -0.523 + 0.097 * side, 1.456, 0.126, 0.052, '#dcdcc6')
      }
      panel(k, -0.523, 1.53, 0.13, 0.462, 0.062, '#eeeeda')
      panel(k, -0.523, 1.714, 0.134, 0.021, 0.717, dark)
    }
    k.box(0, 0.053, 0.122, w, 0.212, 0.218, red)
    k.box(0, 0.136, 0.164, w, 0.047, 0.176, shadow)
    // Top of stall board is exactly under the tyres.
    cycle(k, s > 0)
    k.box(0, 1.382, 0.229, w - 0.066, 2.429, 0.014, 'plateGlass:#c7cdc4')
    for (let i = -2; i <= 2; i++) panel(k, (i * w) / 5, 1.386, 0.24, 0.008, 2.386, '#aaa892')
    for (let i = 0; i < 5; i++) panel(k, 0, 0.529 + i * 0.396, 0.241, w - 0.052, 0.009, '#aaa892')
    for (const side of [-1, 1]) k.box(side * (w / 2 - 0.026), 1.367, 0.178, 0.066, 2.536, 0.154, red)
    k.sign(
      0,
      2.388,
      0.25,
      w - 0.14,
      0.204,
      s < 0 ? 'SAME DAY CYCLE REPAIRS' : 'SPARES AND',
      'transparent',
      cream,
      0,
      print
    )
    smallPrint(k, 0, 2.182, 0.25, s < 0 ? 1.42 : 1.548, 0.139, s < 0 ? 'CYCLE SALES' : 'ACCESSORIES', cream)
    const u = -s * 0.496
    panel(k, u, 1.532, 0.206, 0.519, 0.621, '#e9dfc0')
    panel(k, u, 1.653, 0.211, 0.496, 0.312, s < 0 ? '#3e6864' : '#2f766e')
    oval(k, u - 0.068, 1.676, 0.213, 0.108, 0.108, s < 0 ? '#aa372b' : '#edb547')
    if (s > 0) {
      for (const j of [-1, 1]) ring(k, u + j * 0.081, 1.624, 0.215, 0.071, 0.012, '#e1dab3', 9)
      strip(k, u - 0.081, 1.624, u + 0.028, 1.705, 0.218, 0.015, '#f5edce')
      strip(k, u + 0.028, 1.705, u + 0.081, 1.624, 0.218, 0.015, '#f5edce')
      panel(k, u, 1.753, 0.218, 0.377, 0.034, '#e5bd5e')
    } else {
      panel(k, u + 0.111, 1.665, 0.216, 0.129, 0.178, '#c6d5d1')
      panel(k, u - 0.088, 1.658, 0.216, 0.113, 0.029, '#ecd7bc')
      panel(k, u - 0.088, 1.694, 0.216, 0.085, 0.029, '#ecd7bc')
    }
    panel(k, u + 0.076, 1.528, 0.212, 0.265, 0.067, '#c45328')
    for (let i = 0; i < 4; i++) panel(k, u, 1.439 - 0.053 * i, 0.215, 0.384 - (i % 2) * 0.068, 0.021, dark)
  })
}

function cycleShop(k: Kit, w: number) {
  const flat = (w - 1.04) / 2
  // Keep the side entrance under its own fanlight and the shop entrance
  // in the centre of the two display panes.
  k.box(flat, 1.735, 0.047, 1.034, 3.532, 0.095, '#47443f')
  bevel(k, flat, 1.092, 0.135, 0.831, 2.215, 0.039, '#2e403c', '#162021')
  for (const s of [-1, 1]) {
    k.box(flat + 0.459 * s, 1.493, 0.112, 0.101, 3.028, 0.207, '#e2ded0')
    bevel(k, flat + 0.183 * s, 0.542, 0.151, 0.292, 0.693, 0.016, '#27312f', '#56625a')
    panel(k, flat + 0.183 * s, 1.575, 0.148, 0.278, 0.852, 'glass:#7d9392')
  }
  k.box(flat, 1.093, 0.182, 0.277, 0.071, 0.051, 'metal:#b99b68')
  panel(k, flat, 2.631, 0.109, 0.822, 0.711, 'glass:#91a1a7')
  smallPrint(k, flat, 2.504, 0.137, 0.319, 0.188, '26', '#f0eada')
  for (const y of [2.248, 3.007]) k.box(flat, y, 0.134, 0.879, 0.089, 0.144, '#e2ded0')
  consoleBracket(k, w / 2 - 0.135, 0.251, '#ebe8d9', '#bcb4a6')
  k.at(-0.52, 0, 0, 0, () => {
    const span = w - 1.04,
      pane = (span - 1.584) / 2
    k.box(0, 1.736, 0.015, span - 0.012, 3.537, 0.039, red)
    for (const s of [-1, 1]) {
      const x = s * (span / 2 - 0.111)
      k.box(x, 1.312, 0.136, 0.213, 2.682, 0.246, scarlet)
      bevel(k, x, 1.313, 0.279, 0.169, 2.491, 0.024, red, shadow)
      k.box(x, 0.181, 0.151, 0.22, 0.447, 0.265, shadow)
      display(k, s * (0.585 + pane / 2), pane, s)
    }
    k.box(0, 1.344, 0.053, 1.17, 2.735, 0.075, shadow)
    k.box(0.033, 1.128, 0.102, 0.989, 2.208, 0.021, 'retailWindow:#8c917f')
    k.box(0, 1.19, 0.129, 0.849, 1.889, 0.011, 'plateGlass:#cedad5')
    for (const s of [-1, 1]) k.box(s * 0.49, 1.118, 0.144, 0.094, 2.248, 0.106, red)
    for (const y of [0.134, 2.19, 2.612]) k.box(0, y, 0.151, 1.118, y < 1 ? 0.225 : 0.104, 0.114, red)
    panel(k, 0, 2.39, 0.13, 1.018, 0.307, 'glass:#8b918c')
    for (let i = -9; i <= 9; i++) panel(k, i * 0.052, 2.394, 0.146, 0.007, 0.308, '#b4b3a9')
    for (let i = -2; i <= 2; i++) panel(k, 0, 2.394 + i * 0.054, 0.147, 1.008, 0.007, '#b4b3a9')
    handle(k, -0.478, 1.088, 0.197, 0.371, chrome)
    k.sign(0, 1.531, 0.149, 0.618, 0.139, 'THE BIKE SHED', shadow, cream, 0, print)

    k.box(0, 3.058, 0.131, span - 0.021, 0.789, 0.239, scarlet)
    for (const y of [2.68, 3.428]) k.box(0, y, 0.162, span - 0.017, 0.072, 0.331, red)
    k.box(0, 3.499, 0.145, span - 0.01, 0.082, 0.393, dark)
    for (const x of [-1, 1])
      for (const y of [2.864, 3.081, 3.298]) k.box(x * (span / 2 - 0.117), y, 0.276, 0.191, 0.194, 0.052, red)
    k.sign(0.245, 3.049, 0.267, 4.832, 0.607, 'BIKE SHED', 'transparent', cream, 0, wordmark)
    smallPrint(k, -2.495, 3.186, 0.261, 0.463, 0.159, 'THE', cream)
    smallPrint(k, -2.476, 2.895, 0.261, 0.528, 0.073, '26 MILL ROAD', cream)
    k.box(span / 2 - 0.129, 3.295, 0.318, 0.203, 0.239, 0.107, '#ede9db')
    panel(k, span / 2 - 0.129, 3.295, 0.376, 0.137, 0.056, '#33446b')
  })
}
const model: BuildingDetail = {
  id: 'w135037226',
  name: 'The Bike Shed',
  aliases: ['26 Mill Road'],
  view: [1126.6, 292.8, 1121.85, 303.85, 3.97],
  ...millOrielShop(26, [1124.8, 305.8], cycleShop),
}
export default model
