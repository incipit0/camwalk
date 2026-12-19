import type { MarketStall } from '@camwalk/shared'
import type { Kit } from './kit'
import { marketBoard } from './MarketBoards'

const enamel = {
  bakery: '#903525',
  coffee: '#153e52',
  grill: '#742638',
  juice: '#24553b',
  wraps: '#14645e',
}
const cream = '#fff1ce',
  timber = '#874625',
  chrome = 'metal:#cbc6b9',
  iron = 'metal:#272a29'

// The middle of the worktop is a serving space. Equipment stays to the
// sides, with the hot cup and griddle on the customer's right.
export function marketCounter(k: Kit, stall: MarketStall, w: number) {
  const colour = enamel[stall.kind]
  k.box(0, 2.24, 0.025, 2.42, 0.36, 0.048, timber)
  k.sign(0, 2.24, 0.052, 2.38, 0.324, stall.name.toUpperCase(), colour, cream)
  for (const x of [-1.06, 1.06]) {
    k.box(x, 2.2, -0.105, 0.042, 0.045, 0.23, iron)
    k.rod(x, 2.2, -0.21, x, 1.92, -0.32, 0.014, iron, 4)
    k.cyl(x, 1.885, -0.32, 0.044, 0.143, 0.091, 'metal:#ba7d36', 8)
    k.cyl(x, 1.838, -0.32, 0.105, 0.105, 0.038, '!#ffdfa4', 8)
  }
  // A pair of shallow stock shelves behind the trader. Leave a clear
  // working space in the middle, even in the narrow double-fronted rows.
  for (const side of [-1, 1]) {
    const x = 0.91 * side
    for (const end of [-1, 1]) k.box(x + 0.37 * end, 1.04, -1.49, 0.037, 1.58, 0.044, timber)
    for (const y of [1.16, 1.51]) {
      k.box(x, y, -1.36, 0.79, 0.042, 0.31, timber)
      for (let i = 0; i < 3; i++) {
        const u = x + (i - 1) * 0.231
        const h = 0.222 + 0.017 * Math.sin(6 * y + i * 4 + side)
        const paper = i === 1 ? '#f8dca1' : '#c28950'
        k.box(u, y + 0.021 + h / 2, -1.36, 0.186, h, 0.164, paper)
        k.box(u, y + 0.022 + h, -1.36, 0.194, 0.03, 0.12, '#ad713d')
        k.box(u, y + 0.13, -1.276, 0.108, 0.078, 0.009, colour)
        k.box(u, y + 0.136, -1.27, 0.065, 0.016, 0.006, cream)
      }
    }
  }
  marketBoard(k, stall)
  counters[stall.kind](k, w)
}

function bakery(k: Kit, w: number) {
  // An open oak case under the pastry trays, with a row of iced buns
  // behind the brass rail. Keep the top clear for the handover.
  const width = w - 0.08
  k.box(0, 1.07, -0.738, width, 0.344, 0.08, '#593324')
  k.box(0, 0.928, -0.466, width, 0.06, 0.624, timber)
  k.box(0, 1.254, -0.466, width, 0.026, 0.624, '#e3ba85')
  for (const side of [-1, 0, 1]) k.box((width / 2 - 0.03) * side, 1.1, -0.466, 0.06, 0.284, 0.624, timber)
  k.box(0, 1.005, -0.157, width, 0.016, 0.016, 'metal:#dfa153')
  k.box(0, 1.225, -0.193, width, 0.032, 0.026, timber)
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * (width - 0.24) * 0.1
    k.cyl(x, 1.025, -0.366, 0.113, 0.113, 0.134, i % 3 ? '#af5720' : '#d3792d', 8)
    k.cyl(x, 1.095, -0.366, 0.108, 0.108, 0.022, cream, 8)
    k.cyl(x, 1.115, -0.366, 0.033, 0.033, 0.023, '#982322', 6)
  }
  for (const side of [-1, 1]) {
    k.box(0.811 * side, 1.281, -0.448, 0.832, 0.028, 0.507, iron)
    k.box(0.811 * side, 1.295, -0.448, 0.806, 0.006, 0.487, cream)
    for (let i = 0; i < 6; i++) {
      const x = (0.553 + (i % 3) * 0.254) * side,
        z = i < 3 ? -0.33 : -0.565
      if (side < 0) {
        k.cyl(x, 1.343, z, 0.107, 0.107, 0.093, '#bf6523', 8)
        // Pipe a spiral of icing across the bun.
        const icing = (j: number, r: number): [number, number, number] => [
          x + (r + j * 0.004) * Math.sin(j * 0.56),
          1.392,
          z + (r + j * 0.004) * Math.cos(j * 0.56),
        ]
        for (let j = 0; j < 19; j++) {
          k.tri(icing(j, 0), icing(j, 0.02), icing(j + 1, 0), cream)
          k.tri(icing(j + 1, 0), icing(j, 0.02), icing(j + 1, 0.02), cream)
        }
      } else {
        k.ball(x, 1.346, z, 0.092, 0.06, 0.081, '#d27c25')
        for (const s of [-1, 1]) {
          k.ball(x + s * 0.077, 1.337, z + 0.028, 0.044, 0.045, 0.072, '#e69532')
          k.box(x + s * 0.027, 1.4, z, 0.011, 0.009, 0.089, '#64301f', 0, 0.22)
        }
      }
    }
  }
}

function juice(k: Kit) {
  // Two press dispensers, with brass taps over the drip tray.
  k.box(-0.82, 0.927, -0.557, 0.82, 0.058, 0.643, iron)
  for (const [i, x] of [-1.01, -0.626].entries()) {
    k.cyl(x, 1.047, -0.6, 0.141, 0.141, 0.185, chrome, 8)
    k.cyl(x, 1.313, -0.6, 0.174, 0.174, 0.35, i ? '#d7ad37' : '#ff8410', 8)
    for (const y of [1.149, 1.49]) k.cyl(x, y, -0.6, 0.181, 0.181, 0.036, iron, 8)
    k.box(x, 1.167, -0.373, 0.046, 0.043, 0.168, 'metal:#d2a453')
    k.box(x, 1.145, -0.303, 0.031, 0.146, 0.032, iron)
    k.box(x, 1.372, -0.425, 0.118, 0.079, 0.018, cream)
    k.cyl(x, 1.372, -0.414, 0.03, 0.03, 0.01, i ? '#739827' : '#f66c07', 8, Math.PI / 2)
  }
  for (const [i, x] of [0.606, 1.026].entries()) {
    k.box(x, 0.971, -0.565, 0.407, 0.146, 0.68, timber)
    k.box(x, 1.032, -0.224, 0.407, 0.075, 0.024, '#cb9256')
    for (let j = 0; j < 8; j++) {
      const a = x + (j >= 6 ? 0 : j % 2 ? 0.094 : -0.094)
      const z = j >= 6 ? -0.457 - (j - 6) * 0.203 : -0.353 - Math.floor(j / 2) * 0.204
      const y = j >= 6 ? 1.223 : 1.102
      k.ball(a, y, z, 0.096, 0.097, 0.096, i ? (j % 3 ? '#93b431' : '#c92b16') : '#ff8913')
      if (j >= 6) k.box(a + 0.035, y + 0.1, z, 0.093, 0.011, 0.049, '#447427', 0, j, 0.23)
    }
  }
}

function coffee(k: Kit) {
  const copper = 'metal:#bc653b'
  k.box(-0.82, 1.17, -0.747, 0.775, 0.537, 0.252, copper)
  k.box(-0.82, 1.355, -0.59, 0.819, 0.199, 0.616, copper)
  k.box(-0.82, 0.935, -0.59, 0.804, 0.073, 0.627, iron)
  k.box(-0.82, 0.976, -0.437, 0.759, 0.014, 0.282, chrome)
  for (const x of [-1.028, -0.634]) {
    k.cyl(x, 1.236, -0.434, 0.086, 0.086, 0.072, chrome, 8)
    k.rod(x, 1.218, -0.434, x - 0.12, 1.19, -0.198, 0.027, iron, 8)
    k.cyl(x, 1.36, -0.28, 0.058, 0.058, 0.015, cream, 8, Math.PI / 2)
    k.box(x, 1.36, -0.27, 0.012, 0.068, 0.01, '#362726', 0, 0, x * 2)
    k.cyl(x, 1.534, -0.56, 0.095, 0.095, 0.16, cream, 8)
  }
  k.box(0.82, 0.916, -0.57, 0.815, 0.036, 0.539, timber)
  for (const [x, z, count] of [
    [0.551, -0.61, 5],
    [0.82, -0.48, 1],
    [1.086, -0.608, 3],
  ]) {
    k.cyl(x, 0.992 + count * 0.012, z, 0.08, 0.08, 0.116 + count * 0.024, cream, 8)
    k.cyl(x, 0.997, z, 0.083, 0.083, 0.069, enamel.coffee, 8)
    for (let i = 0; i < count; i++) k.cyl(x, 1.068 + i * 0.024, z, 0.088, 0.088, 0.011, cream, 8)
    if (count === 1) k.cyl(x, 1.075, z, 0.071, 0.071, 0.005, '#ab6139', 8)
  }
}

function wraps(k: Kit) {
  for (const [i, x] of [-1.024, -0.605].entries()) {
    k.box(x, 0.959, -0.551, 0.403, 0.122, 0.665, chrome)
    k.box(x, 1.019, -0.551, 0.361, 0.011, 0.62, i ? '#7e9d3d' : '#6a3311')
    for (let j = 0; j < 8; j++) {
      const a = x + (j % 2 ? 0.08 : -0.08)
      const z = -0.328 - Math.floor(j / 2) * 0.148
      if (i) k.box(a, 1.047, z, 0.135, 0.062, 0.11, j % 3 ? '#a3bc3a' : '#d3311f', 0, j, 0.17)
      else k.ball(a, 1.055, z, 0.077, 0.075, 0.077, '#a85b1c')
    }
  }
  for (let i = 0; i < 5; i++)
    k.cyl(0.595, 0.914 + i * 0.029, -0.527, 0.182, 0.182, 0.031, i % 2 ? '#d8a965' : '#ffe5ab', 8)
  for (const z of [-0.409, -0.692]) {
    k.cyl(1.017, 1.043, z, 0.113, 0.113, 0.29, '#dfac61', 8)
    k.cyl(1.017, 1.099, z, 0.094, 0.094, 0.288, cream, 8)
    k.cyl(1.017, 1.008, z, 0.116, 0.116, 0.068, enamel.wraps, 8)
    k.ball(0.983, 1.243, z, 0.061, 0.056, 0.057, '#668629')
    k.ball(1.047, 1.242, z + 0.019, 0.045, 0.046, 0.043, '#bd2816')
  }
}

function grill(k: Kit) {
  k.box(0.82, 0.961, -0.563, 0.82, 0.126, 0.677, chrome)
  k.box(0.82, 1.026, -0.563, 0.84, 0.035, 0.695, iron)
  k.box(0.82, 1.113, -0.899, 0.84, 0.177, 0.028, iron)
  for (const x of [0.576, 0.82, 1.064]) {
    k.cyl(x, 0.965, -0.209, 0.041, 0.041, 0.04, iron, 8, Math.PI / 2)
    for (const z of [-0.48, -0.734]) {
      k.cyl(x, 1.064, z, 0.102, 0.102, 0.048, '#572914', 8)
      if (x < 1) k.box(x, 1.092, z, 0.177, 0.012, 0.174, '#ffc024', 0, z)
    }
  }
  k.box(-0.827, 0.918, -0.55, 0.848, 0.04, 0.653, timber)
  for (const z of [-0.372, -0.648]) {
    for (const x of [-0.572, -0.85]) {
      k.cyl(x, 0.961, z, 0.124, 0.124, 0.046, '#e6ab55', 8)
      if (z > -0.4) {
        k.cyl(x, 1.01, z, 0.124, 0.124, 0.055, '#572914', 8)
        k.box(x, 1.045, z, 0.208, 0.019, 0.208, x < -0.6 ? '#ffc024' : '#8da837', 0, 0.52)
      }
      k.ball(x, z > -0.4 ? 1.089 : 1.019, z, 0.128, 0.079, 0.127, '#d5812f')
    }
    const sauce = z < -0.4 ? '#edb422' : '#c62318'
    k.cyl(-1.115, 1.08, z, 0.076, 0.076, 0.284, sauce, 8)
    k.cyl(-1.115, 1.221, z, 0.052, 0.052, 0.043, cream, 8)
    k.cyl(-1.115, 1.274, z, 0.016, 0.016, 0.071, sauce, 8)
  }
}

const counters = { bakery, juice, coffee, grill, wraps }
