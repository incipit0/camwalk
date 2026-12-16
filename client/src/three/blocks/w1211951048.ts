import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { bankReturn } from './pettyCuryBoundary'

// https://fmx.co.uk/wp-content/uploads/Cambridge-Petty-Cury.pdf#page=2
// https://fmx.co.uk/wp-content/uploads/Cambridge-Petty-Cury.pdf#page=8
const stone = 'portland:#dec093'
const shade = 'portland:#b09671'
const iron = '#292829'
const white = '#fffdf9'
const amber = '#ed9518'
const letters = { font: 'Arial, sans-serif', weight: 900, height: 1.14, border: false }

function balcony(k: Kit, x: number) {
  // Three shallow bows with iron rails and paired stone corbels.
  for (const s of [-1, 1]) {
    k.box(x + s * 0.587, 6.492, 0.262, 0.214, 0.297, 0.48, shade, -0.234)
    for (const y of [6.798, 7.69]) k.box(x + s * 0.725, y, 0.284, 0.039, 0.035, 0.394, iron)
    for (const z of [0.181, 0.302, 0.423]) k.box(x + s * 0.725, 7.21, z, 0.029, 0.991, 0.029, iron)
  }
  for (let i = -6; i <= 6; i++) {
    const offset = 0.116 * i
    const z = 0.615 - 0.321 * offset * offset
    k.box(x + offset, 6.649, z / 2, 0.125, 0.208, z, stone)
    k.box(x + offset, 7.212, z - 0.039, 0.026, 0.969, 0.031, iron)
    for (const y of [6.798, 7.612, 7.69])
      k.box(x + offset, y, z - 0.039, 0.146, 0.036, 0.045, iron, 0, 0.65 * offset)
  }
}

function upper(k: Kit, w: number) {
  k.box(0, 6.472, -0.346, w, 6.092, 0.814, stone)
  for (const y of [3.548, 9.21, 9.421]) k.box(0, y, 0.085, w, 0.151, 0.423, shade)
  for (const x of [-w * 0.308, 0, w * 0.308]) {
    for (const y of [5.005, 7.881]) {
      const h = y < 6 ? 2.462 : 1.871
      k.box(x, y, 0.079, 1.32, h, 0.067, 'glass:#77787a')
      for (let i = -2; i <= 2; i++) k.box(x + 0.318 * i, y, 0.139, 0.025, h, 0.049, white)
      for (let i = -3; i <= 3; i++)
        k.box(x, y + (h * i) / 6, 0.143, 1.316, i === 1 ? 0.081 : 0.025, 0.048, white)
      for (const s of [-1, 1]) k.box(x + s * 0.697, y, 0.125, 0.136, h + 0.156, 0.195, stone)
      k.box(x, y + h / 2, 0.134, 1.51, 0.119, 0.22, stone)
    }
    balcony(k, x)
    k.ball(x, 8.955, 0.226, 0.239, 0.231, 0.119, shade)
  }
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const x = i * w * 0.303
    for (let j = 0; j < 12; j++) {
      const a = (Math.PI * j) / 6
      k.ball(x + 0.178 * Math.sin(a), 5.976 + 0.214 * Math.cos(a), 0.143, 0.067, 0.073, 0.098, shade)
      k.ball(x + (j % 2 ? 1 : -1) * 0.059, 8.102 + j * 0.081, 0.176, 0.067 + j * 0.007, 0.091, 0.097, shade)
    }
  }
}

function cases(k: Kit, x: number, width: number) {
  const colours = ['#d98168', '#23252e', '#497398', '#83a096', '#e9ddd1', '#bd7266', '#645978']
  k.box(x, 0.306, 0.139, width, 0.613, 0.314, white)
  k.box(x, 0.32, 0.304, width - 0.132, 0.411, 0.041, '#e5e1de')
  for (let row = 0; row < 5; row++) {
    const y = 0.649 + row * 0.345
    k.box(x, y, 0.166, width, 0.035, 0.232, white)
    for (let i = 0; i < 10; i++) {
      const u = x + ((i - 4.5) * width) / 10
      k.box(u, y + 0.157, 0.158, 0.149, 0.265, 0.08, colours[(i + 3 * row) % 7])
      k.box(u - 0.036, y + 0.249, 0.204, 0.048, 0.052, 0.018, iron)
      k.box(u, y + 0.065, 0.202, 0.14, 0.051, 0.016, white)
    }
  }
  k.box(x, 2.426, 0.192, width, 0.042, 0.082, '!#fdfff9')
}

function shop(k: Kit, w: number) {
  const mid = -0.584
  const span = w / 2 - 1.622
  k.box(0, 1.241, 0.031, w, 2.473, 0.086, 'phoneWindow:#abb3c0')
  // The black door on the east belongs to the upstairs accommodation.
  const door = w / 2 - 0.571
  k.box(door, 1.244, 0.15, 1.142, 2.492, 0.321, iron)
  k.box(door, 1.395, 0.32, 0.883, 1.863, 0.048, 'glass:#656152')
  k.box(door - 0.437, 1.108, 0.38, 0.041, 0.31, 0.056, 'metal:#d8c8b6')
  for (const s of [-1, 1]) {
    cases(k, mid + s * (0.956 + span / 2), span)
    for (const d of [0.941, 0.956 + span]) k.box(mid + s * d, 1.236, 0.173, 0.142, 2.472, 0.346, white)
    k.box(mid + s * 0.798, 1.224, 0.175, 0.078, 2.44, 0.361, white, 0, -s * 0.54)
  }
  k.box(0, 2.956, 0.155, w, 1.02, 0.331, white)
  k.box(mid - 1.172, 2.992, 0.343, 0.367, 0.675, 0.063, amber, 0, 0, 0.22)
  k.box(mid - 1.169, 2.992, 0.387, 0.321, 0.646, 0.039, iron)
  k.box(mid - 1.169, 2.996, 0.413, 0.25, 0.528, 0.02, white)
  k.sign(mid - 0.359, 3.047, 0.366, 1.288, 0.397, 'PHONE', white, amber, 0, letters)
  k.sign(mid + 0.813, 3.047, 0.366, 1.046, 0.397, 'BOSS', white, iron, 0, letters)
  k.sign(mid + 0.171, 2.764, 0.367, 2.089, 0.171, 'YOU BREAK WE FIX', white, amber, 0, letters)
  k.at(w / 2 - 0.245, 3.409, 0.814, Math.PI / 2, () => {
    k.box(0, 0, 0, 1.109, 0.72, 0.123, white)
    for (const s of [-1, 1])
      k.sign(0, 0, s * 0.076, 1.043, 0.19, 'PHONEBOSS', white, iron, s < 0 ? Math.PI : 0, letters)
  })
}

export default {
  id: 'w1211951048',
  name: '25 Petty Cury · Phone Boss',
  view: [233.76, -141.27, 233.66, -146.27, 3.11],
  wall: stone,
  roof: 'slate:#858180',
  facade(k, { w, z }) {
    if (z < -148) return false
    k.at(bankReturn / 2, 0, 0, 0, () => {
      upper(k, w - bankReturn)
      shop(k, w - bankReturn)
    })
    return true
  },
} satisfies BuildingDetail
