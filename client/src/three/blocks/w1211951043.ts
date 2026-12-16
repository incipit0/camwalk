import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { bankReturn } from './pettyCuryBoundary'

// https://www.nationwide.co.uk/branches/cambridge/26-27-petty-cury
// https://fmx.co.uk/wp-content/uploads/Cambridge-Petty-Cury.pdf#page=9
const stock = 'stock:#e9d2ad'
const blue = '#003494'
const white = '#fffefa'
const steel = 'metal:#bbc0bc'
const letter = { font: 'Arial, sans-serif', height: 1, weight: 900, border: false }

function mark(k: Kit, x: number, y: number, z: number, r: number) {
  const red = '#f53225'
  // The sun is cut away by the roof pitch.
  for (let i = 0; i < 15; i++) {
    const a = (i * Math.PI) / 12
    const b = ((i + 1) * Math.PI) / 12
    k.tri(
      [x, y, z],
      [x + r * Math.cos(a), y + r * Math.sin(a), z],
      [x + r * Math.cos(b), y + r * Math.sin(b), z],
      red
    )
  }
  k.tri([x, y - r * 0.63, z], [x + r * 1.29, y - r * 0.63, z], [x + r * 0.65, y, z], red)
  k.box(x + r * 0.65, y - r * 1.024, z - 0.009, r * 1.29, r * 0.8, 0.019, red)
}

function cashpoint(k: Kit, x: number) {
  const navy = '#092659'
  k.box(x, 1.348, 0.17, 0.932, 1.534, 0.17, navy)
  mark(k, x - 0.29, 1.915, 0.269, 0.043)
  k.sign(x + 0.059, 1.912, 0.269, 0.545, 0.125, 'nationwide', navy, white, 0, letter)
  k.box(x, 1.32, 0.26, 0.805, 1.023, 0.141, steel)
  k.box(x, 1.563, 0.33, 0.674, 0.326, 0.067, '#1c252b')
  k.box(x, 1.566, 0.37, 0.583, 0.214, 0.031, 'glass:#394559')
  k.box(x - 0.065, 1.235, 0.368, 0.445, 0.261, 0.039, '!#91afc1', -0.26)
  k.box(x + 0.294, 1.297, 0.362, 0.112, 0.076, 0.069, '!#50cc85')
  k.box(x, 1.004, 0.358, 0.398, 0.077, 0.06, '#222632')
  k.box(x, 0.915, 0.388, 0.757, 0.084, 0.236, steel)
}

function upper(k: Kit, w: number, h: number) {
  k.box(0, (h + 3.78) / 2, -0.286, w, h - 3.78, 0.68, stock)
  k.box(0, h, 0.024, w, 0.12, 0.269, steel)
  for (const x of [0.126 * w, 0.337 * w]) {
    for (const y of [6.016, 9.776]) {
      k.box(x, y, 0.206, 1.004, 2.338, 0.401, y > 8 ? 'glass:#859aa4' : 'glass:#756b65')
      for (const s of [-1, 1]) {
        k.box(x, y + s * 0.97, 0.224, 1.024, 0.498, 0.458, steel)
        k.box(x + s * 0.489, y, 0.422, 0.044, 1.554, 0.044, '#dbd9d5')
      }
      if (y < 8) {
        for (let i = 0; i < (x < 2 ? 9 : 3); i++)
          k.box(x + 0.414 - i * 0.1, y, 0.421, 0.083, 1.41, 0.02, '#ede4dc', 0, 0.28)
        k.box(x + 0.339, y, 0.446, 0.062, 1.441, 0.035, '#9c3040')
      }
    }
  }
  // Zinc canopy above the raised brick relief on the Boots side.
  const cx = -w * 0.268
  k.box(cx, 9.536, 0.367, 3.937, 0.137, 0.793, steel)
  for (let i = -3; i <= 3; i++) {
    k.box(cx + i * 0.553, 9.472, 0.405, 0.041, 0.144, 0.774, '#766d60')
    for (let j = 0; j < 5; j++) {
      const t = i * 2.4 + j * 1.7
      k.box(
        cx + i * 0.51,
        5.027 + j * 0.574 + 0.21 * Math.sin(t),
        0.09,
        0.615,
        0.121,
        0.086,
        stock,
        0,
        0,
        Math.sin(t) * 0.9
      )
    }
  }
}

function branch(k: Kit, w: number) {
  k.box(0, 1.33, 0.036, w, 2.66, 0.079, 'shopWindow:#807363')
  k.box(-w * 0.352, 1.33, 0.082, w * 0.236, 2.66, 0.082, 'glass:#89acab')
  cashpoint(k, -w * 0.348)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.164), 1.33, 0.106, 0.326, 2.66, 0.223, '#dcdad3')
    k.box(0.893 + s * 0.761, 1.33, 0.127, 0.093, 2.66, 0.157, '#434749')
    k.box(0.893 + s * 0.423, 1.26, 0.094, 0.758, 2.525, 0.068, 'glass:#484846')
  }
  for (const y of [0.062, 2.551]) k.box(0.893, y, 0.16, 1.577, 0.104, 0.105, steel)
  k.box(0.893, 1.297, 0.141, 0.036, 2.537, 0.085, steel)
  k.box(-0.864, 1.276, 0.124, 0.917, 1.17, 0.073, '#163f58')
  k.sign(-0.864, 1.452, 0.18, 0.841, 0.146, 'Going, going,', '#163f58', white, 0, letter)
  k.sign(-0.864, 1.304, 0.18, 0.841, 0.151, 'nowhere.', '#163f58', '#ff6549', 0, letter)
  for (const y of [0.896, 1.516])
    for (let x = -2.144; x < 4.435; x += 0.103)
      k.cyl(x, y, 0.214, 0.027, 0.027, 0.013, '#bec9c8', 8, Math.PI / 2)
  k.box(0, 3.208, 0.14, w, 1.144, 0.287, blue)
  mark(k, -1.594, 3.266, 0.301, 0.223)
  k.sign(0.317, 3.212, 0.302, 3.227, 0.604, 'nationwide', blue, white, 0, letter)
  k.at(-w / 2 + 0.373, 3.196, 0.68, Math.PI / 2, () => {
    k.box(0, 0, 0, 0.801, 0.781, 0.103, blue)
    for (const s of [-1, 1]) k.at(0, 0, 0.063 * s, s < 0 ? Math.PI : 0, () => mark(k, -0.02, 0.046, 0, 0.209))
  })
}

export default {
  id: 'w1211951043',
  name: '26–27 Petty Cury · Nationwide',
  view: [224.21, -138.63, 225.15, -143.09, 3.28],
  wall: stock,
  roof: 'slate:#a9a6a3',
  facade(k, { w, h, z }) {
    if (z < -145) return false
    k.at(bankReturn / 2, 0, 0, 0, () => {
      upper(k, w + bankReturn, h)
      branch(k, w + bankReturn)
    })
    return true
  },
} satisfies BuildingDetail
