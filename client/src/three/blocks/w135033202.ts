import type { Kit } from '../kit'
import { ivory, sans, slate } from '../regional/millCoopShops'
import { panel, slates } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import { glazedDoor, pot, room, surround, windmillShop } from '../regional/millWindmillRow'
import type { BuildingDetail } from './types'

// Existing block plan and elevations on BBS 13504/08c and 06c, November
// 2013, pp. 97 & 99. Keep to No 56's half of the shared roof.
// https://democracy.cambridge.gov.uk/documents/g2391/Public%20reports%20pack%2010th-Apr-2014%2019.00%20East%20Area%20Committee.pdf?T=10#page=99
// https://capturingcambridge.org/wp-content/uploads/2015/09/The-Mill-in-Mill-Road-first_edn_rev-2015-09-24.pdf#page=27
const stock = 'stock:#cfc09e',
  paint = '#188a8e',
  edge = '#63b7b3',
  dark = '#12565e',
  trim = '#e9e7dc',
  shadow = '#685c50'

function upstairs(k: Kit, w: number) {
  const front = 2.115,
    back = 9.32,
    ridge = 5.684,
    height = 5.294,
    peak = 8.064
  const limits = (depth: number) => [-w / 2 - 0.022 * depth, w / 2 - 0.004 * depth]
  const [a, b] = limits(front),
    [l, r] = limits(ridge),
    [c, d] = limits(back)
  // Orient the bond along the sloping party walls on the two returns.
  function side(p: Point, q: Point, s: Point) {
    k.tri(
      p,
      q,
      s,
      stock,
      [p, q, s].map(([, y, z]) => [-z, y])
    )
  }
  for (const [x, y, z] of [
    [a, l, c],
    [b, r, d],
  ]) {
    side([x, 3.565, -front], [z, 3.565, -back], [x, height, -front])
    side([z, 3.565, -back], [z, height, -back], [x, height, -front])
    side([x, height, -front], [z, height, -back], [y, peak, -ridge])
  }
  for (const [x, y, z, s] of [
    [a, b, front, 1],
    [c, d, back, -1],
  ]) {
    const mid = (x + y) / 2,
      width = y - x,
      drip = height - (0.094 * (peak - height)) / Math.abs(z - ridge)
    panel(k, mid, (3.57 + height) / 2, -z, width, height - 3.57, stock)
    slates(k, [x, drip, -z + s * 0.094], [y, drip, -z + s * 0.094], [r, peak, -ridge], slate, [l, peak, -ridge])
    k.box(mid, height - 0.041, -z + s * 0.06, width, 0.125, 0.188, '#494643')
    k.box(mid, height - 0.148, -z + s * 0.025, width, 0.087, 0.069, shadow)
    for (const pos of s > 0 ? [0.174, 0.622] : [0.232, 0.724]) {
      const u = x + width * pos,
        y0 = height - 0.811
      k.at(u, y0, -z, s > 0 ? 0 : Math.PI, () => {
        panel(k, 0, 0.017, 0.012, 1.111, 1.269, shadow)
        panel(k, 0, 0, 0.019, 1.048, 1.193, trim)
        for (const j of [-1, 1]) {
          panel(k, j * 0.239, 0, 0.026, 0.398, 1.026, j > 0 ? 'glass:#b1c0c2' : 'glass:#95abb7')
          panel(k, j * 0.464, 0, 0.03, 0.014, 1.104, '#bfb7a9')
        }
        k.box(0, 0, 0.036, 0.055, 1.171, 0.059, trim)
        k.box(0, -0.647, 0.061, 1.216, 0.088, 0.206, '#b7a896')
      })
    }
  }
  k.box((l + r) / 2, peak, -ridge, r - l, 0.112, 0.138, '#635c56')
  const stack = r - 0.327
  k.box(stack, 8.106, -ridge, 0.632, 1.602, 0.765, stock)
  for (const y of [8.111, 8.764, 8.901]) k.box(stack, y, -ridge, 0.697, 0.086, 0.855, '#9e7254')
  k.box(stack, 8.987, -ridge, 0.735, 0.092, 0.879, '#9b9185')
  for (const s of [-1, 1]) pot(k, stack + s * 0.176, 9.021, -ridge)
}

// October 2010 shows the splayed return, 56 above the door, the two
// opening lights in the prismatic glass and the low granite stall riser.
// https://capturingcambridge.org/mill-road-area/mill-road/56-mill-road/
// October 2024 confirms the 4-high layout. By April 2026 the lettering
// and frame are teal and the sign tray is white.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=EfhalqHyEBhF4dTlho0TEg&heading=258&pitch=10
// https://www.google.com/maps/@?api=1&map_action=pano&pano=pvJ2yjfgDhL-BJsuU7FSsw&heading=232&pitch=7
function prism(k: Kit, span: number, cols: number) {
  const step = span / cols
  panel(k, 0, 2.488, 0, span, 0.493, 'glass:#9daea9')
  for (let i = 0; i < cols; i++) {
    const u = step * (i - cols / 2)
    if (i % 8) panel(k, u, 2.489, 0.012, 0.013, 0.494, '#6a7978')
    else if (i > 0) k.box(u, 2.488, 0.018, 0.042, 0.519, 0.036, dark)
    if (i % 3 === 1) panel(k, u + 0.018, 2.488, 0.008, 0.008, 0.478, '#adb5ae')
    if (cols === 24) {
      // Broken highlights convey the fluting of the individual blocks.
      const y = 2.263 + ((i * 7 + Math.floor(i / 5)) % 4) * 0.121
      panel(k, u + step * 0.504, y, 0.011, step * 0.671, 0.012, '#c3c7b9')
    }
  }
  for (const j of [-1, 0, 1]) panel(k, 0, 2.488 + j * 0.121, 0.016, span, 0.015, '#75817c')
  if (cols === 24)
    for (const s of [-1, 1]) {
      const x = step * (s * 8 + 0.5)
      panel(k, x, 2.548, 0.024, step + 0.014, 0.137, '#bdc2ba')
      panel(k, x, 2.548, 0.031, step - 0.019, 0.102, '#687f80')
    }
  k.box(0, 2.218, 0.021, span, 0.066, 0.091, dark)
}

// Layers of boxed stock, a screen and paper adverts stand behind the
// display glass. Use colour and linework without historic product copy.
function display(k: Kit, width: number) {
  const colours = ['#3293a1', '#807db6', '#de8d4e', '#5e9d80', '#3873a4']
  for (const s of [-1, 1]) panel(k, -0.072 + s * (width / 2 - 0.151), 1.116, 0.061, 0.051, 1.394, '#e1e1d7')
  for (let j = 0; j < 3; j++) {
    const y = 0.627 + 0.457 * j
    k.box(-0.072, y, 0.137, width - 0.194, 0.033, 0.198, '#cbc7b7')
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.298 - 0.079,
        h = 0.219 + 0.044 * ((i * 5 + j) % 4)
      panel(k, x, y + 0.018 + h / 2, 0.182, 0.245, h, i % 3 ? '#ebe5dd' : '#cdcdbf')
      panel(k, x, y + h - 0.077, 0.191, 0.247, 0.081, colours[(i + 2 * j) % 5])
    }
  }
  panel(k, 0, 0.726, 0.261, 0.038, 0.598, '#bdbdb8')
  k.box(0, 1.424, 0.299, 1.195, 0.846, 0.092, trim)
  panel(k, 0, 1.425, 0.352, 1.132, 0.782, '#748887')
  for (const [x, y, w, h, colour] of [
    [-0.939, 1.366, 0.938, 0.633, '#bd4479'],
    [0.933, 1.148, 0.796, 1.235, '#cb7139'],
    [-1.011, 0.719, 0.65, 0.495, '#4383ac'],
    [0.133, 0.746, 0.471, 0.524, '#41977d'],
  ] as const) {
    panel(k, x, y, 0.494, w, h, trim)
    panel(k, x, y + h * 0.128, 0.501, w - 0.027, h * 0.717, colour)
    const tall = h > w
    for (const i of [-1, 0, 1])
      panel(
        k,
        x + (tall ? 0 : -0.12 * w),
        y + h * (0.154 + i * 0.095),
        0.509,
        w * (i ? 0.436 : 0.54),
        h * 0.033,
        ivory
      )
    if (tall) {
      for (const s of [-1, 1])
        panel(k, x, y + h * (0.354 + s * 0.031), 0.511, w * (s > 0 ? 0.275 : 0.467), h * 0.025, trim)
    } else {
      panel(k, x + w * 0.293, y + 0.117 * h, 0.512, 0.231 * w, 0.094 * h, trim)
      panel(k, x + w * 0.293, y + 0.117 * h, 0.515, 0.073 * w, 0.373 * h, trim)
    }
    panel(k, x, y - h * 0.339, 0.509, w * 0.759, h * 0.055, colour)
  }
}

function pharmacy(k: Kit, w: number) {
  const door = 0.768 - w / 2,
    left = door + 0.536,
    corner = left + 0.417,
    right = w / 2 - 0.219,
    width = right - corner,
    span = Math.hypot(corner - left, 0.356)
  surround(k, w, 0.219, 3.56, paint, edge, true)
  k.box(0, 3.14, 0.226, w - 0.532, 0.609, 0.06, '#f6f6ed')
  for (const s of [-1, 1]) panel(k, 0, 3.141 + 0.264 * s, 0.262, w - 0.517, 0.025, paint)
  k.sign(-0.188, 3.148, 0.268, w - 1.393, 0.387, 'PETERSFIELD PHARMACY', 'transparent', '#10757a', 0, {
    ...sans,
    height: 1.044,
  })
  const cross = w / 2 - 0.536
  for (const [u, h] of [
    [0.365, 0.132],
    [0.127, 0.372],
  ])
    panel(k, cross, 3.146, 0.269 + h * 0.011, u, h, paint)
  room(k, 0, w - 0.415, 2.734, 'shopWindow:#72908c')
  glazedDoor(k, door, 1.093, paint, 1, 0.543)
  panel(k, door, 2.527, 0.127, 0.972, 0.394, dark)
  k.sign(door, 2.527, 0.138, 0.553, 0.283, '56', 'transparent', ivory, 0, { ...sans, height: 1.129 })
  panel(k, door, 0.278, 0.161, 0.818, 0.332, dark)
  panel(k, door, 0.278, 0.168, 0.782, 0.291, paint)
  panel(k, door, 0.477, 0.176, 0.194, 0.053, '#b8ac8e')
  for (let j = 0; j < 3; j++) {
    const x = door + (j - 1) * 0.257
    for (let i = 0; i < (j === 1 ? 4 : 2); i++) {
      const y = 1.936 - i * 0.254
      panel(k, x, y, 0.114, 0.237, 0.232, trim)
      panel(k, x, y + 0.038, 0.121, 0.19, 0.083, ['#5280b4', '#cb774a', '#3c9384'][(i + j) % 3])
      panel(k, x, y - 0.057, 0.121, 0.144, 0.021, dark)
    }
  }
  k.at((left + corner) / 2, 0, 0.35, -Math.atan2(0.356, corner - left), () => {
    prism(k, span, 5)
    k.box(0, 2.741, -0.046, span + 0.012, 0.079, 0.125, paint)
    k.box(0, 0.176, -0.024, span, 0.432, 0.074, 'portland:#abaeae')
    k.box(0, 0.394, -0.013, span + 0.025, 0.062, 0.132, dark)
    k.box(0, 1.311, 0, span, 1.799, 0.013, 'plateGlass:#b7d4d3')
    panel(k, 0, 1.518, -0.041, span - 0.122, 0.812, ivory)
    for (let j = 0; j < 5; j++)
      panel(
        k,
        0,
        1.226 + j * 0.146,
        -0.034,
        span - 0.152,
        0.114,
        ['#457692', '#c45652', '#40878b', '#d28740', '#3e769c'][j]
      )
  })
  k.at((right + corner) / 2, 0, 0.528, 0, () => {
    prism(k, width, 24)
    k.box(0, 0.174, -0.263, width + 0.021, 0.426, 0.574, 'portland:#abaeae')
    k.box(0, 0.399, -0.224, width + 0.058, 0.063, 0.606, dark)
    k.box(0, 1.316, 0, width, 1.792, 0.012, 'plateGlass:#c5d5d2')
    for (const s of [-1, 1]) k.box(s * (width / 2 - 0.018), 1.542, 0.002, 0.082, 2.405, 0.113, paint)
    k.box(0, 2.747, -0.187, width + 0.067, 0.058, 0.492, paint)
  })
  k.box(right + 0.013, 1.545, 0.301, 0.082, 2.383, 0.506, dark)
  k.at((right + corner) / 2, 0, 0, 0, () => display(k, width))
}

const model: BuildingDetail = {
  id: 'w135033202',
  name: 'Petersfield Pharmacy',
  aliases: ['56 Mill Road'],
  view: [1239.17, 364.3, 1234.3, 371.95, 3.35],
  ...windmillShop([1236.4, 373.4], stock, 3.603, (k, w) => {
    upstairs(k, w)
    pharmacy(k, w)
  }),
}
export default model
