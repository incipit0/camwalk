import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { blade, drain, ivory } from '../GreenBend'

// Bevan Hostel. The 1948 block sits in front of the Trinity College court
// outline. Preserve its long parapet, brown brick and two upper floors.
// https://greatercambridgeplanning.org/media/iqkh5sid/green-street.pdf#page=4
// https://www.geograph.org.uk/photo/7416908 (Feb 2023, the cafe's brick
// stallrisers, recessed entrance, blue joinery and two projecting signs).
// Door, sign and confections (p. 23). Display layout is an approximation.
// https://indiecambridge.com/wp-content/uploads/2025/07/The-Indie-16-Digital.pdf#page=23
// Goldrush has a timber fascia with dark letters, left entrance, stepped
// brickwork, display rail and large leaf planting. Salon paint is estimated.
// https://www.love-cambridge.com/hidden-gems/meet-the-owners/meet-david/
// https://cloudandcocambridge.co.uk/contact-us
const blue = '#a2c7d0'
const brick = 'stock:#b89874'
const metal = 'metal:#393436'
const timber = '#955a39'
const salon = '#31303e'

function upstairs(k: Kit, w: number, h: number) {
  k.box(0, h / 2, 0.017, w, h, 0.106, brick)
  for (const y of [3.34, h - 0.34, h - 0.053]) k.box(0, y, 0.122, w, 0.107, 0.189, 'portland:#c8b69d')
  for (let i = 0; i < 8; i++) {
    const x = ((i - 3.5) * w) / 8
    for (const y of [5.264, 8.541]) {
      const tall = y < 6 ? 1.894 : 1.642
      k.box(x, y, 0.09, 1.675, tall + 0.21, 0.135, 'stock:#6e5548')
      k.box(x, y, 0.143, 1.541, tall + 0.102, 0.078, ivory)
      k.box(x, y, 0.179, 1.424, tall, 0.04, 'glass:#536067')
      for (const d of [-1, 1]) k.box(x + d * 0.346, y, 0.203, 0.047, tall, 0.049, ivory)
      k.box(x, y + tall * 0.218, 0.21, 1.46, 0.046, 0.063, ivory)
      k.box(x, y - tall / 2 - 0.091, 0.206, 1.76, 0.126, 0.274, 'portland:#d0bfa5')
    }
  }
}

function cafe(k: Kit, w: number) {
  const cocoa = '#4c3027'
  const half = w / 2
  // One continuous room image behind the entrance and both windows.
  k.box(0, 1.385, 0.112, w - 0.24, 2.606, 0.076, 'cafeWindow:#d7c8ac')
  for (const side of [-1, 1]) {
    // Pair of deep projecting display windows with the door in between.
    const a = half - 1.046
    const x = side * (a / 2 + 0.948)
    k.box(x, 0.313, 0.207, a, 0.602, 0.375, 'stock:#cbab89')
    k.box(x, 0.483, 0.313, a + 0.037, 0.052, 0.236, brick)
    k.box(x, 0.656, 0.308, a + 0.153, 0.118, 0.318, blue)
    for (const d of [-1, 1]) {
      k.box(x + d * (a / 2 - 0.053), 1.671, 0.242, 0.104, 2.165, 0.298, blue)
      k.box(x + d * (a / 2 - 0.056), 1.692, 0.389, 0.04, 2.142, 0.034, ivory)
    }
    k.box(x, 2.493, 0.24, a, 0.123, 0.275, blue)
    k.box(x, 2.667, 0.295, a, 0.27, 0.068, cocoa)
    k.sign(x, 2.668, 0.333, a - 0.062, 0.218, 'C A F E   a u   C H O C O L A T', blue, cocoa, 0, {
      weight: 600,
      height: 0.798,
    })
    k.box(x, 2.874, 0.234, a + 0.035, 0.134, 0.431, brick)
    const u = side * (half - 0.641)
    blade(k, u, 2.848, 1.043, 0.592, '', cocoa, blue, 0.472)
    for (const s of [-1, 1]) {
      // The outer board has a dark timber border and a smaller text strip.
      const z = 1.09,
        yaw = (s * Math.PI) / 2
      k.sign(u + s * 0.046, 3.014, z, 0.968, 0.183, 'CAFÉ au', blue, cocoa, yaw, { height: 0.82 })
      k.sign(u + s * 0.046, 2.831, z, 0.968, 0.183, 'CHOCOLAT', blue, cocoa, yaw, { height: 0.76 })
      k.sign(u + s * 0.046, 2.681, z, 0.968, 0.118, 'COFFEE · CHOCOLATES · CRÊPES', cocoa, ivory, yaw, {
        font: 'Arial',
        height: 0.57,
      })
    }
  }
  k.box(0, 0.066, 0.214, 1.875, 0.108, 0.46, 'stone:#948371')
  for (const x of [-0.876, 0, 0.876]) k.box(x, 1.26, 0.193, 0.156, 2.39, 0.12, ivory)
  k.box(0, 0.361, 0.194, 1.832, 0.496, 0.12, ivory)
  k.box(0, 2.373, 0.194, 1.832, 0.151, 0.12, ivory)
  for (const sign of [-1, 1]) k.box(sign * 0.073, 1.484, 0.261, 0.058, 0.466, 0.023, 'metal:#8b7c6e')
  k.sign(-0.466, 1.837, 0.188, 0.371, 0.149, 'OPEN', '#cfb485', cocoa)
  k.box(0, 2.956, 0.159, 1.911, 0.916, 0.186, brick)
  k.sign(0, 2.618, 0.268, 1.881, 0.214, 'CAFÉ au CHOCOLAT', blue, cocoa, 0, { height: 0.678 })
  k.sign(0, 2.466, 0.268, 1.881, 0.091, 'COFFEE   ·   CHOCOLATES   ·   CRÊPES', cocoa, ivory, 0, {
    height: 0.59,
    font: 'Arial',
  })
  // A pair of brass-edged glass shelves on the left.
  for (const x of [-4.482, -1.647]) k.rod(x, 0.721, 0.259, x, 1.406, 0.259, 0.015, 'metal:#b49367')
  for (let tier = 0; tier < 2; tier++) {
    const y = 0.891 + tier * 0.374
    k.box(-3.064, y, 0.261, 3.107, 0.024, 0.206, 'glass:#b3ccbe')
    k.box(-3.064, y, 0.364, 3.107, 0.018, 0.025, 'metal:#b49367')
    for (let i = 0; i < 8; i++) {
      const u = -4.329 + i * 0.363
      const pink = (i + tier) % 3 === 1
      k.cyl(u, y + 0.023, 0.26, 0.139, 0.106, 0.022, ivory)
      k.cyl(u, y + 0.078, 0.26, 0.102, 0.103, 0.101, pink ? '#eda2a3' : i % 2 ? cocoa : '#bb7438')
      k.cyl(u, y + 0.134, 0.26, 0.106, 0.102, 0.017, pink ? '#fff3d5' : i % 2 ? '#cf9861' : '#f1d78d')
      k.ball(u + 0.016, y + 0.151, 0.26, 0.024, 0.019, 0.027, pink ? '#b3454a' : cocoa)
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = 1.52 + i * 0.183
    k.box(x, 0.869, 0.245, 0.146, 0.301, 0.114, i % 2 ? cocoa : blue)
    k.box(x, 0.872, 0.313, 0.088, 0.105, 0.025, ivory)
  }
  for (const x of [3.2, 4.212]) {
    k.cyl(x, 0.792, 0.259, 0.137, 0.092, 0.156, '#b07458')
    for (const sign of [-1, 1])
      k.ball(x + sign * 0.059, 0.953, 0.237, 0.116, 0.124, 0.084, sign > 0 ? '#536c39' : '#7a8544')
  }
}

// No. 14 is a hair salon. The stations, lighting and product display are
// inferred, not a surveyed plan of the interior.
function salonDisplay(k: Kit, pane: number, door: number) {
  const brass = 'metal:#b19062'
  const oak = '#835738'
  const leather = '#49352d'
  const shelf = pane - 1.424
  k.box(shelf, 1.588, 0.198, 0.821, 1.863, 0.023, '#5e493c')
  for (const side of [-1, 1]) k.box(shelf + side * 0.421, 1.588, 0.245, 0.052, 1.863, 0.137, oak)
  for (let row = 0; row < 4; row++) {
    const y = 0.796 + row * 0.423
    k.box(shelf, y, 0.244, 0.839, 0.049, 0.135, oak)
    k.box(shelf, y - 0.029, 0.278, 0.772, 0.012, 0.015, '!#ffda9b')
    for (let i = 0; i < 6; i++) {
      const x = shelf + (i - 2.5) * 0.125
      const h = i < 3 ? 0.221 : 0.156
      const tint = ['#a06438', ivory, '#6c837c', '#c99886'][(row + (i < 3 ? 1 : 0)) % 4]
      k.cyl(x, y + 0.025 + h / 2, 0.257, 0.037, 0.041, h, tint, 8)
      k.cyl(x, y + h + 0.044, 0.257, 0.021, 0.021, 0.039, metal, 8)
      k.box(x, y + 0.024 + h / 2, 0.295, 0.052, 0.067, 0.008, tint === ivory ? '#ad8f73' : ivory)
    }
  }
  for (const u of [pane - 0.267, pane + 1.091]) {
    k.cyl(u, 1.766, 0.209, 0.438, 0.438, 0.041, brass, 36, Math.PI / 2)
    k.cyl(u, 1.766, 0.233, 0.409, 0.409, 0.019, 'glass:#b4b9b7', 36, Math.PI / 2)
    k.box(u, 1.19, 0.236, 1.122, 0.062, 0.141, oak)
    k.box(u, 1.132, 0.219, 1.037, 0.067, 0.065, '#583b29')
    k.box(u, 0.91, 0.276, 0.49, 0.343, 0.075, leather)
    k.cyl(u, 0.699, 0.277, 0.046, 0.046, 0.089, 'metal:#aca8a0')
    for (const s of [-1, 1]) {
      k.ball(u + s * 0.227, 0.912, 0.277, 0.068, 0.168, 0.044, leather)
      k.box(u + s * 0.318, 0.821, 0.278, 0.071, 0.065, 0.088, metal)
    }
    k.rod(u + 0.54, 2.52, 0.252, u + 0.54, 2.033, 0.252, 0.008, metal)
    k.cyl(u + 0.54, 2.037, 0.252, 0.031, 0.046, 0.078, brass)
    k.ball(u + 0.54, 1.936, 0.252, 0.082, 0.082, 0.082, '!#ffe4b1')
  }
  k.box(door, 1.46, 0.201, 1.075, 2.124, 0.022, 'glass:#575858')
  for (const y of [0.917, 1.397]) k.rod(door + 0.319, y, 0.207, door + 0.319, y, 0.288, 0.021, brass)
  k.sign(door, 2.369, 0.218, 0.42, 0.217, '14', 'transparent', ivory, 0, { height: 0.81 })
  k.sign(door, 1.653, 0.218, 0.837, 0.154, 'Cloud & Co', 'transparent', ivory, 0, { height: 0.8 })
}

function single(k: Kit, w: number, vintage: boolean) {
  const paint = vintage ? timber : salon
  const ink = vintage ? '#121824' : ivory
  const door = vintage ? -1 : 1
  const gap = 1.203
  const x = (door * (w - gap)) / 2
  const pane = (-door * gap) / 2
  k.box(0, 1.501, 0.141, w, 2.843, 0.088, vintage ? 'retailWindow:#ebe1c8' : 'plaster:#c4b39f')
  k.box(0, 2.886, 0.18, w, 0.501, 0.228, paint)
  k.box(0, 3.175, 0.223, w, 0.074, 0.318, paint)
  k.box(0, 2.581, 0.195, w, 0.122, 0.246, paint)
  k.box(pane, 0.322, 0.205, w - gap, 0.571, 0.22, vintage ? brick : paint)
  k.box(pane, 0.616, 0.255, w - gap, 0.092, 0.24, paint)
  for (const dx of [-w / 2 + 0.059, w / 2 - 0.059, x - (door * gap) / 2]) {
    k.box(dx, 1.35, 0.189, 0.139, 2.706, 0.235, paint)
    k.box(dx, 0.332, 0.222, 0.19, 0.597, 0.234, paint)
  }
  k.box(x, 0.121, 0.232, gap, 0.174, 0.338, 'stone:#978b7a')
  k.box(x, 0.299, 0.212, gap - 0.111, 0.216, 0.084, paint)
  k.box(x, 2.18, 0.224, gap, 0.086, 0.121, paint)
  k.rod(x + door * 0.319, 0.917, 0.288, x + door * 0.319, 1.397, 0.288, 0.024, 'metal:#bd9365')
  k.sign(0, 2.9, 0.299, w - 0.327, 0.431, vintage ? 'Goldrush' : 'Cloud & Co', paint, ink, 0, {
    height: vintage ? 0.943 : 0.682,
    tracking: 0.063,
    raised: true,
    weight: vintage ? 700 : 400,
  })
  if (vintage) {
    k.box(pane, 0.362, 0.271, w - gap, 0.069, 0.177, brick)
    k.cyl(-0.79, 0.809, 0.258, 0.152, 0.123, 0.306, 'metal:#6a7a70')
    for (const s of [-1, 1]) {
      k.rod(-0.79, 0.881, 0.264, -0.79 + s * 0.132, 1.362, 0.27, 0.017, '#324f2f')
      for (let n = 0; n < 3; n++)
        k.ball(
          -0.79 + s * (0.108 + 0.05 * (n % 2)),
          1.018 + 0.173 * n,
          0.296,
          0.11,
          0.154,
          0.053,
          n === 2 ? '#768442' : '#497141'
        )
    }
    k.rod(pane - 1.62, 2.091, 0.228, pane + 1.62, 2.091, 0.228, 0.015, metal)
    for (const [i, colour] of ['#a26436', '#542a25', '#947c5f', '#596381', '#b89777'].entries()) {
      const u = pane + (i - 2) * 0.59
      k.rod(u, 2.078, 0.215, u, 1.923, 0.215, 0.012, metal)
      for (const side of [-1, 1])
        k.box(u + side * 0.181, 1.693, 0.22, 0.164, 0.354, 0.057, colour, 0, 0, side * 0.425)
      k.box(u, 1.431, 0.244, 0.433, 0.861, 0.061, colour, 0, 0, 0.036 * (i - 2))
      k.box(u, 1.811, 0.274, 0.146, 0.131, 0.031, '#d3b797')
    }
  } else {
    salonDisplay(k, pane, x)
  }
}

export default {
  id: 'w1288648570',
  name: 'Cafe au Chocolat',
  aliases: ['16 Green Street', '17 Green Street', '16-17 Green Street', 'Café au Chocolat', 'Bevan Hostel'],
  view: [93.56, -283.13, 90.78, -288.11, 2.391],
  wall: brick,
  facade(k, { w, h, yaw }) {
    if (w < 20 || Math.cos(yaw) < 0.8) return false
    upstairs(k, w, h)
    k.at(-w / 4, 0, 0, 0, () => cafe(k, w / 2 - 0.025))
    k.at(w / 8, 0, 0, 0, () => single(k, w / 4 - 0.035, true))
    k.at((3 * w) / 8, 0, 0, 0, () => single(k, w / 4 - 0.035, false))
    for (const x of [-w / 2 + 0.038, 0.002, w / 2 - 0.078]) drain(k, x, h)
    return true
  },
} satisfies BuildingDetail
