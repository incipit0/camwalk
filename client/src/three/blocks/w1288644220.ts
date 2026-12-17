import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { marketSash } from './marketJoinery'
import { dressForm } from './displayForms'

// 10 Trinity St. The original Trinity Street projection stays on its west
// face. Match the two different openings and turret on the Green St side.
// https://www.whitestuff.com/shop-finder/cambridge (both store photographs)
// https://theedkins.co.uk/jo/walks/listed/martr10.jpg
// Heights above the paving and corbel profiles estimated from the photos.
const limestone = 'portland:#c7ab8b',
  warm = 'portland:#b48f71',
  light = 'portland:#dbc4a0'
const iron = 'metal:#292928'
// Pale gault brick on Green Street, darkened below the stone string.
const gault = 'stock:#fffbee'

// Projecting stone lintels, cast-iron vents and inset display rails on the
// Green Street return. Clothing colours and seasonal arrangements vary.
function sideDisplay(k: Kit, x: number, bay: number) {
  k.at(x, 0, 0, 0, () => {
    k.box(0, 0.546, 0.087, 1.71, 0.294, 0.234, limestone)
    // Each display is fitted directly into the shallow reveal. Keep the
    // opposite street reflected in the glass behind the clothed forms.
    k.box(0, 1.846, 0.036, 1.387, 2.359, 0.058, 'glass:#494849')
    k.box(0, 3.145, 0.073, 1.739, 0.278, 0.134, 'stone:#a1856a')
    for (let i = -4; i <= 4; i++) {
      k.box(i * 0.191, 3.147, 0.147, 0.181, 0.267, 0.097, i % 2 ? warm : limestone, 0, 0, -i * 0.032)
    }
    k.box(0, 3.307, 0.134, 1.83, 0.074, 0.242, limestone)
    k.box(0, 3.364, 0.135, 1.885, 0.041, 0.256, light)
    for (const s of [-1, 1]) {
      k.box(s * 0.751, 1.821, 0.115, 0.151, 2.455, 0.266, limestone)
      k.box(s * 0.653, 1.84, 0.106, 0.05, 2.34, 0.075, iron)
      k.box(s * 0.762, 2.93, 0.157, 0.214, 0.145, 0.275, warm)
    }
    for (const y of [1.03, 2.613]) k.box(0, y, 0.206, 1.398, 0.057, 0.077, iron)
    k.box(0, 0.708, 0.156, 1.349, 0.063, 0.241, light)
    k.box(0, 2.973, 0.133, 0.714, 0.033, 0.071, '!#f8d391')
    k.box(0, 0.258, 0.13, 0.66, 0.161, 0.051, '#39332d')
    for (const j of [-1, 0, 1]) k.box(0, 0.259 + j * 0.049, 0.162, 0.68, 0.013, 0.025, iron)
    if (bay === 1) {
      dressForm(k, -0.089, 0.749, '#365667', 'skirt')
      return
    }
    k.rod(-0.644, 2.472, 0.134, 0.644, 2.472, 0.134, 0.018, 'metal:#ab936b')
    for (const side of [-1, 1]) {
      const fabric = bay === 0 ? (side === 1 ? '#738079' : '#b77959') : side === 1 ? '#657c91' : '#d6be94'
      const u = side * 0.296
      k.rod(u, 2.472, 0.142, u, 2.349, 0.142, 0.009, iron)
      for (const d of [-1, 1]) {
        k.rod(u, 2.351, 0.142, u + d * 0.207, 2.243, 0.142, 0.018, '#ad8867')
        k.box(u + d * 0.194, 2.006, 0.136, 0.111, 0.546, 0.067, fabric, 0, 0, d * 0.179)
      }
      const length = side === 1 ? 0.896 : 1.056
      k.box(u, 2.243 - length / 2, 0.135, 0.346, length, 0.094, fabric)
      k.box(u, 2.238, 0.184, 0.103, 0.051, 0.016, '#e5ddcb')
      k.box(u, 2.243 - length / 2, 0.186, 0.018, length, 0.017, '#d9cebd')
      for (let j = 0; j < 5; j++) k.ball(u, 2.13 - j * 0.159, 0.201, 0.013, 0.013, 0.008, '#523a28')
    }
  })
}
function lancet(k: Kit, x: number, base: number, w: number, h: number, material: string, pointed: boolean) {
  const r = w / 2,
    shoulder = base + h - r * (pointed ? 1.34 : 1)
  const z = 0.115
  k.box(x, (base + shoulder) / 2, 0.059, w, shoulder - base, 0.115, material)
  k.box(x, base - 0.05, z, w + 0.35, 0.123, 0.28, limestone)
  for (const s of [-1, 1]) {
    for (const [dx, depth, tint] of [
      [0.04, 0.143, warm],
      [0.138, 0.198, limestone],
    ] as const) {
      k.box(x + s * (r + dx), (base + shoulder) / 2, 0.09, 0.099, shoulder - base, depth, tint)
    }
    const pivot = pointed ? r * 0.405 : 0
    const arc = (i: number, extra = 0): [number, number, number] => {
      const a = (i / 9) * Math.acos(pivot / (r + pivot))
      return [
        x + s * ((r + pivot + extra) * Math.cos(a) - pivot),
        shoulder + (r + pivot + extra) * Math.sin(a),
        z,
      ]
    }
    for (let i = 0; i < 9; i++) {
      k.tri([x, shoulder, z], arc(i), arc(i + 1), 'glass:#333232')
      for (const d of [0.043, 0.136]) {
        const a = arc(i, d),
          b = arc(i + 1, d)
        k.box(
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          d + 0.054,
          Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.009,
          0.099,
          0.14,
          i === 8 ? light : d < 0.1 ? warm : limestone,
          0,
          0,
          Math.atan2(b[1] - a[1], b[0] - a[0])
        )
      }
    }
  }
  k.box(x, shoulder, z + 0.01, w, 0.059, 0.064, iron)
}

function oriel(k: Kit) {
  // The oriel hangs from the wall on a ribbed bowl, with no column below.
  const courses = [
    [2.7, 0.17, 0.128, 0.16],
    [2.96, 0.62, 0.19, 0.36],
    [3.32, 0.91, 0.62, 0.37],
    [3.55, 0.982, 0.91, 0.1],
    [3.691, 0.95, 0.932, 0.189],
    [3.856, 1.06, 0.951, 0.14],
    [3.937, 1.064, 1.078, 0.062],
    [5.08, 0.958, 0.958, 2.23],
    [6.226, 1.021, 0.991, 0.127],
    [7.026, 0.929, 0.944, 1.52],
    [7.796, 1.027, 0.931, 0.125],
    [7.926, 1.093, 1.039, 0.128],
  ]
  for (const [i, [y, top, bottom, h]] of courses.entries())
    k.cyl(0, y, 0, top, bottom, h, i === 7 || i === 9 ? gault : i % 2 ? warm : limestone, 24)
  for (let i = 0; i <= 21; i++) {
    const a = i * 0.084 - 0.05
    k.rod(
      -0.165 * Math.cos(a),
      2.78,
      0.165 * Math.sin(a),
      -0.837 * Math.cos(a),
      3.346,
      0.837 * Math.sin(a),
      0.023,
      limestone,
      5
    )
    k.ball(-0.949 * Math.cos(a), 3.689, 0.949 * Math.sin(a), 0.036, 0.062, 0.036, warm)
  }
  // Three glazed sides on the projecting quadrant.
  for (const angle of [-1.5, -0.79, -0.08])
    k.at(0, 0, 0, angle, () => {
      k.at(0, 0, 0.899, 0, () => {
        lancet(k, 0, 4.1, 0.363, 1.777, 'glass:#564f4a', false)
        lancet(k, 0, 6.389, 0.327, 1.203, 'glass:#706a63', true)
        for (const y of [5.03, 6.924]) k.box(0, y, 0.139, 0.373, 0.039, 0.051, light)
      })
    })
  k.cyl(0, 9.85, 0, 0.054, 1.081, 3.79, 'slate:#49434a', 24)
  for (let i = 0; i < 14; i++) {
    const r = 1.099 - i * 0.07
    k.cyl(0, 8 + i * 0.258, 0, r - 0.022, r, 0.073, 'slate:#494650', 24)
  }
  k.cyl(0, 11.98, 0, 0.016, 0.041, 0.622, iron, 8)
  k.ball(0, 11.86, 0, 0.079, 0.094, 0.079, iron)
  k.at(0, 0, 0, -0.79, () => {
    k.box(0, 1.69, 0.137, 0.44, 1.9, 0.18, iron)
    k.sign(0, 1.69, 0.241, 1.84, 0.4, 'WHITE STUFF', '#151c24', '#fdf7ea', 0, {
      font: 'Arial',
      tracking: 0.08,
      weight: 600,
      border: false,
      height: 0.59,
      vertical: true,
    })
  })
}

export default {
  id: 'w1288644220',
  name: 'White Stuff',
  aliases: ['10 Trinity Street'],
  view: [48.14, -275.48, 52.86, -270.88, 3.625],
  wall: gault,
  facade(k, { x, z, w, yaw, h }) {
    if (x < 54 && Math.sin(yaw) < -0.9) {
      k.box(0, 0.215, 0.031, w, 0.394, 0.129, 'stock:#c2ad90')
      for (const u of [-1.559, 0.269]) {
        lancet(k, u, 0.558, 1.18, 2.441, 'shopWindow:#a39385', true)
        k.at(u, 0.631, 0.019, 0, () => dressForm(k, 0, 0, u < 0 ? '#982e2f' : '#6a7457', 'breton'))
      }
      lancet(k, 2.078, 0.036, 1.32, 3.103, '#34271b', true)
      for (const s of [-1, 1]) {
        const u = 2.078 + 0.321 * s
        for (const y of [0.565, 1.64]) k.box(u, y, 0.13, 0.552, 0.926, 0.043, '#442e21')
        k.box(u, 1.125, 0.174, 0.314, 0.073, 0.042, 'metal:#bb9157')
      }
      return true
    }
    if (z > -271 || Math.cos(yaw) > -0.8 || w < 17) return false
    const end = w / 2
    k.box(0, 0.197, 0.056, w, 0.391, 0.119, 'stock:#cbbda5')
    k.box(0, 0.559, 0.069, w, 0.096, 0.163, limestone)
    k.box(0, h - 0.11, 0.093, w, 0.236, 0.25, limestone)
    for (let i = 0; i < 58; i++) k.box(0.296 * i - end + 0.201, h - 0.323, 0.14, 0.135, 0.193, 0.176, warm)
    lancet(k, end - 2.058, 0.861, 1.127, 2.61, 'glass:#555753', true)
    k.at(end - 2.058, 1.019, 0.017, 0, () => dressForm(k, 0, 0, '#536c62', 'breton'))
    k.box(end - 2.058, 1.012, 0.136, 1.04, 0.242, 0.039, '#3b3942')
    k.box(end - 2.058, 1.166, 0.151, 0.824, 0.022, 0.033, '#ddc385')
    k.box(end - 2.058, 3.58, 0.103, 0.24, 0.24, 0.092, '#527793', 0, 0, Math.PI / 4)
    for (const [bay, u] of [5.44, 10.44, 14.565].entries()) {
      const x = end - u
      sideDisplay(k, x, bay)
      if (u === 5.44) lancet(k, x, 4.992, 1.101, 2.071, 'sash:#d5c4ab', false)
      else marketSash(k, x, 5.107, 1.887)
    }
    for (const x of [-4.781, 0.577, 4.647]) {
      k.cyl(x, h / 2, 0.142, 0.056, 0.063, h, iron)
      for (let i = 0.51; i < h; i += 2.182) k.cyl(x, i, 0.142, 0.074, 0.074, 0.107, iron)
    }
    // Plate and no-entry disc immediately below the pointed projecting bay.
    k.cyl(end - 0.945, 1.255, 0.246, 0.029, 0.033, 2.486, iron)
    k.cyl(end - 0.945, 2.464, 0.3, 0.312, 0.312, 0.055, 'metal:#f4eee4', 32, Math.PI / 2)
    k.cyl(end - 0.945, 2.464, 0.334, 0.285, 0.285, 0.031, '#ad2126', 32, Math.PI / 2)
    k.box(end - 0.945, 2.464, 0.36, 0.431, 0.103, 0.015, '#f5f4ee')
    return true
  },
  extra(k) {
    k.at(52.54, 0, -272.04, -Math.PI / 2, () => oriel(k))
  },
} satisfies BuildingDetail
