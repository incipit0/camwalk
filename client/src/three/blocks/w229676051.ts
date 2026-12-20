import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// 28 Petty Cury, the three-bay side entrance. SidneyBoots owns the east front.
// https://www.boots.com/stores/85-cambridge-petty-cury-cb2-3nd
// https://www.greatercambridgeplanning.org/media/4trlgflb/petty-cury.pdf#page=2
// https://fmx.co.uk/wp-content/uploads/Cambridge-Petty-Cury.pdf#page=2
// https://www.hrhretail.com/wp-content/uploads/2019/10/Cambridge-30-31-Petty-Cury-FINAL-October-2019.pdf#page=4
const stone = 'portland:#ffeac6'
const moulding = '#d4b990'
const relief = '#ae926c'
const navy = '#102366'
const bronze = '#85452b'
const chalk = '#fffdf2'
const iron = 'metal:#29282c'
const sides = [-1, 1]
const label = { font: 'Arial, sans-serif', height: 0.924, border: false }
const script = { font: '"Brush Script MT", "Segoe Script", cursive', height: 0.966, border: false }

function tablet(k: Kit, rx: number, ry: number) {
  k.box(0, 0, 0, rx * 1.91, ry * 1.167, 0.094, navy)
  k.ball(0, 0, 0, rx, ry, 0.066, navy)
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    const b = a + Math.PI / 16
    k.rod(
      rx * Math.cos(a),
      ry * Math.sin(a),
      0.067,
      rx * Math.cos(b),
      ry * Math.sin(b),
      0.067,
      0.027,
      '!#fff7e5'
    )
  }
  k.sign(0, 0, 0.079, rx * 1.694, ry * 1.121, 'Boots', navy, chalk, 0, script)
}

function mullions(k: Kit, x: number, y: number, h: number, count: number) {
  const pitch = 0.698
  const width = count * pitch
  k.box(x, y, 0.103, width, h, 0.067, 'glass:#57565a')
  for (let i = 0; i < count; i++) {
    const u = x + (i + 0.5 - count / 2) * pitch
    for (const s of sides) k.box(u + s * 0.092, y, 0.149, 0.019, h, 0.033, iron)
    for (let j = -2; j <= 2; j++) k.box(u, y + (j * h) / 6, 0.166, pitch, 0.021, 0.031, iron)
  }
  for (let i = 0; i <= count; i++) k.box(x + (i - count / 2) * pitch, y, 0.178, 0.159, h, 0.316, stone)
  for (const dy of [-0.5, 0.177, 0.5]) k.box(x, y + dy * h, 0.198, width + 0.159, 0.133, 0.317, moulding)
  k.box(x, y - h / 2 - 0.091, 0.202, width + 0.334, 0.102, 0.413, stone)
  k.box(x, y + h / 2 + 0.104, 0.226, width + 0.447, 0.107, 0.469, stone)
}

function gable(k: Kit, x: number, y: number) {
  const peak = y + 1.842
  k.tri([x - 1.63, y, 0.092], [x + 1.63, y, 0.092], [x, peak, 0.092], stone)
  for (const s of sides) {
    const edge = x + s * 1.63
    k.tri([edge, y, 0.087], [x, peak, 0.087], [x, peak, -1.79], 'slate:#8e8374')
    k.tri([edge, y, 0.087], [x, peak, -1.79], [edge, y, -1.79], 'slate:#8e8374')
    k.box(x + s * 0.815, y + 0.921, 0.142, 2.553, 0.138, 0.26, moulding, 0, 0, -s * 0.847)
  }
  k.box(x, peak, 0.109, 0.213, 0.235, 0.222, moulding)
  k.cyl(x, peak + 0.306, 0.109, 0.044, 0.114, 0.453, stone, 8)
  k.ball(x, peak + 0.552, 0.109, 0.097, 0.106, 0.097, moulding)
}

function upper(k: Kit, w: number) {
  // The survey's eaves are over the lower shop floor behind this taller street wall.
  const parapet = 10.97
  k.box(0, (parapet + 3.72) / 2, -0.187, w, parapet - 3.72, 0.521, stone)
  for (const [y, depth, height] of [
    [3.87, 0.685, 0.291],
    [4.095, 0.773, 0.167],
    [4.227, 0.819, 0.103],
    [5.224, 0.314, 0.119],
    [7.988, 0.321, 0.134],
    [10.889, 0.353, 0.18],
  ])
    k.box(0, y, depth / 2, w, height, depth, moulding)
  for (const i of [-1, 0, 1]) {
    const x = i * 4.582
    gable(k, x, parapet)
    mullions(k, x, 9.713, 1.396, 3)
    mullions(k, x, 6.537, 2.088, i ? 3 : 4)
    if (i) {
      k.sign(x, 4.758, 0.099, 3.914, 0.529, i < 0 ? 'DISPENSING' : 'CHEMISTS', '#e0c59f', bronze, 0, {
        font: 'Georgia, serif',
        weight: 400,
        tracking: 0.113,
        height: 0.857,
        border: false,
      })
    }
  }
  k.box(0, 4.849, 0.196, 3.029, 1.15, 0.354, stone)
  k.sign(0, 4.854, 0.391, 2.187, 0.989, 'Boots', '#e0c59f', bronze, 0, script)
  for (const s of sides) {
    const x = s * 1.536
    k.box(x, 4.855, 0.269, 0.567, 0.99, 0.424, relief)
    for (const y of [4.394, 5.284]) k.box(x, y, 0.333, 0.661, 0.125, 0.546, stone)
    k.ball(x, 4.873, 0.49, 0.222, 0.269, 0.129, moulding)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      k.ball(x + Math.cos(a) * 0.221, 4.874 + Math.sin(a) * 0.291, 0.512, 0.069, 0.08, 0.063, stone)
    }
    k.box(s * 2.23, 4.876, 0.198, 0.317, 1.16, 0.298, moulding)
    k.ball(s * 2.23, 5.479, 0.215, 0.148, 0.175, 0.152, stone)
  }
}

function cosmetics(k: Kit, x: number) {
  const colours = ['#ecc680', '#c95c68', '#789fa9', '#e6dcd4', '#484065']
  k.box(x, 0.319, 0.258, 1.668, 0.637, 0.278, '#f3ede0')
  k.box(x, 1.091, 0.172, 1.616, 1.063, 0.081, '#373437')
  for (let j = 0; j < 3; j++) {
    const y = 0.644 + j * 0.324
    k.box(x, y, 0.301, 1.668, 0.052, 0.222, chalk)
    k.box(x, y - 0.026, 0.414, 1.67, 0.023, 0.019, '!#ffdeba')
    for (let i = -4; i <= 4; i++) {
      const u = x + i * 0.175
      const n = (i + 4 + j * 3) % colours.length
      const h = 0.137 + n * 0.019
      k.box(u, y + h / 2 + 0.024, 0.294, 0.105, h, 0.101, colours[n])
      k.box(u, y + h + 0.047, 0.296, 0.077, 0.047, 0.078, n % 2 ? 'metal:#be915c' : chalk)
      k.box(u, y + 0.092, 0.351, 0.078, 0.038, 0.012, chalk)
    }
  }
  k.sign(x, 1.861, 0.232, 1.617, 0.517, 'No7', '#221f24', chalk, 0, { height: 0.983, border: false })
}

const id = 'w229676051'
export default {
  id,
  name: 'Boots · Petty Cury',
  view: [211.59, -133.6, 213.69, -138.99, 3.31],
  facade(k, face) {
    const { w, x, z } = face
    if (Math.hypot(x - 213.69, z + 138.985) > 0.1) return false
    upper(k, w)
    // Petty Cury is about half a metre higher than the Sidney Street
    // entrance. Share that rise between the doors and fascia, up to
    // the fixed stone string course. Keep the three gables level.
    const step = streetThreshold(k, id, face, 0, 0.273)
    const lift = (step * 2) / 3
    const scale = (1.137 - lift) / 1.137
    const foot = k.scope === 'district' ? 0.08 : 0
    k.box(0, 1.351 + lift / 2, 0.034, w, 2.702 + lift, 0.097, 'retailWindow:#eee9ea')
    k.box(0, 3.194 + lift / 2, 0.123, w, 1.137 - lift, 0.277, navy)
    k.at(0, 3.19 + lift / 2, 0.281, 0, () => tablet(k, 0.83 * scale, 0.501 * scale))
    for (const s of sides) {
      k.sign(
        s * 4.341,
        3.19 + lift / 2,
        0.279,
        3.062,
        0.608,
        s < 0 ? 'pharmacy' : 'beauty',
        navy,
        chalk,
        0,
        label
      )
      const cross = s * 6.163
      k.box(cross, 3.191 + lift / 2, 0.286, 0.177, 0.629, 0.044, '!#11be6c')
      k.box(cross, 3.191 + lift / 2, 0.291, 0.629, 0.177, 0.044, '!#11be6c')
      for (const x of [s * 2.31, s * (w / 2 - 0.314)]) {
        const base = streetThreshold(k, id, face, x, 0.674)
        k.box(x, 1.904, 0.311, 0.616, 3.808, 0.652, stone)
        for (let j = -2; j <= 2; j++)
          k.box(x + j * 0.103, 2.07 + base / 2, 0.643, 0.041, 2.983 - base, 0.036, moulding)
        for (const y of [0.317, 0.459, 3.593, 3.693])
          k.box(x, y < 1 ? y + base : y, 0.347, 0.648, 0.093, 0.715, moulding)
        k.box(x, 0.157 + base - foot / 2, 0.341, 0.647, 0.314 + foot, 0.697, relief)
        k.box(x, 1.339 + base, 0.674, 0.294, 0.135, 0.029, 'metal:#534136')
      }
      k.box(s * 0.988, 1.286 + (step + lift) / 2, 0.124, 1.969, 2.573 + lift - step, 0.063, 'glass:#615353')
      k.box(s * 0.996, 1.268 + (step + lift) / 2, 0.183, 0.069, 2.527 + lift - step, 0.077, iron)
      k.box(s * 1.47, 1.429 + step, 0.197, 0.862, 0.109, 0.037, navy)
      k.box(s * 0.494, 1.428 + step, 0.199, 0.89, 0.078, 0.04, '#e2ceaa')
      const stall = streetThreshold(k, id, face, s * 4.637, 0.46)
      k.box(s * 4.637, 0.148 + stall - foot / 2, 0.229, 4.059, 0.296 + foot, 0.484, iron)
      k.at(0, stall, 0, 0, () => cosmetics(k, s * 4.437))
      for (const x of [3.455, 5.405])
        k.box(s * x, 1.468 + (lift + stall) / 2, 0.425, 0.069, 2.339 + lift - stall, 0.098, iron)
      k.box(s * 4.644, 2.373 + lift, 0.262, 4.119, 0.042, 0.236, '!#fff2c7')
    }
    k.box(0, 1.293 + (step + lift) / 2, 0.186, 0.048, 2.587 + lift - step, 0.058, iron)
    k.box(0, 2.517 + lift, 0.191, 4.015, 0.228, 0.17, iron)
    k.box(0, 0.035 + step - foot / 2, 0.273, 4.009, 0.07 + foot, 0.571, 'metal:#a7a194')
    k.box(-6.951, 3.381, 0.873, 0.08, 0.08, 0.626, iron)
    for (const s of sides)
      k.at(-6.951 + s * 0.079, 3.193, 1.413, (s * Math.PI) / 2, () => tablet(k, 0.591, 0.309))
    return true
  },
} satisfies BuildingDetail
