import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// 39–41 Petty Cury turns the corner into 1 Market Hill. Keep the west
// elevation supplied by MarketPhoto, add its other two faces and the roof.
// https://greatercambridgeplanning.org/media/cnffqdfc/market-hill.pdf#page=3
// https://www.opticalexpress.co.uk/clinic-finder/south-of-england/cambridge-petty-cury
const brick = 'brick:#eaab8e',
  dress = 'portland:#d5c9aa',
  chalk = 'plaster:#f3efdf'
const warm = 'stone:#bdab89',
  tile = 'slate:#bb9d91',
  lead = 'metal:#4f4946'
const cream = '#fbf6e6',
  blue = '#193769'
const sides = [-1, 1]
function lettering(k: Kit, x: number, span: number, text: string, y = 3.076) {
  // Fix the letters to the uninterrupted fascia, clear of the pilaster
  // returns at z = 0.435. Transparent glyphs retain the natural shadow.
  k.sign(x, y, 0.454, span, 0.462, text, 'transparent', blue, 0, {
    height: 0.788,
    weight: 700,
    tracking: 0.014,
    pixelsPerMetre: 416,
    font: 'Arial, sans-serif',
    border: false,
  })
}
function glazing(k: Kit, x: number, y: number, w: number, h: number, n: number) {
  k.box(x, y, 0.072, w + 0.064, h + 0.173, 0.122, warm)
  k.box(x, y, 0.155, w, h, 0.051, 'glass:#5f6e78')
  for (const p of [-0.5, 0.305, 0.5]) k.box(x, y + p * h, 0.204, w + 0.036, 0.067, 0.062, cream)
  for (let i = 0; i <= n; i++) k.box(x + w * (i / n - 0.5), y, 0.194, 0.063, h + 0.116, 0.089, cream)
  k.box(x, y + h / 2 + 0.097, 0.199, w + 0.279, 0.126, 0.224, dress)
  k.box(x, y - h / 2 - 0.103, 0.169, w + 0.269, 0.176, 0.324, dress)
  for (const s of sides) {
    const u = x + s * (w / 2 + 0.071)
    k.box(u, y, 0.143, 0.127, h + 0.227, 0.21, dress)
    k.box(u, y + h / 2 + 0.046, 0.234, 0.215, 0.124, 0.224, warm)
  }
}

function oriel(k: Kit, x: number) {
  k.at(x, 0, 0, 0, () => {
    k.box(0, 7.769, 0.204, 2.02, 7.575, 0.41, dress)
    for (const s of sides) {
      k.at(s * 1.144, 0, 0.228, s * 0.745, () => {
        k.box(0, 7.738, 0.001, 0.541, 7.486, 0.039, dress)
        for (const y of [5.65, 9.58]) glazing(k, 0, y, 0.396, 2.573, 1)
      })
      k.box(s * 0.981, 4.097, 0.24, 0.127, 0.73, 0.468, warm, 0.263)
    }
    k.at(0, 0, 0.398, 0, () => {
      for (const y of [5.65, 9.58]) glazing(k, 0, y, 1.705, 2.573, 3)
      for (const y of [4.095, 7.314, 8.06, 11.112]) k.box(0, y, 0.088, 2.433, 0.113, 0.434, warm)
      for (let j = -3; j <= 3; j++) {
        const u = j * 0.288
        k.box(u, 7.685, 0.054, 0.236, 0.423, 0.112, dress)
        k.box(u, 7.697, 0.141, 0.146, 0.146, 0.079, warm, 0, 0, 0.784)
      }
    })
  })
}

function gable(k: Kit, x: number, half: number, height: number) {
  k.at(x, 0, 0, 0, () => {
    const top = 12 + height
    k.tri([-half, 12, 0.048], [half, 12, 0.048], [0, top, 0.048], brick)
    for (const s of sides) {
      const u = s * half
      k.tri([u, 12, 0], [0, top, 0], [0, top, -3.248], tile, [
        [0, 0],
        [3.78, 0],
        [3.78, 3.248],
      ])
      k.tri([u, 12, 0], [u, 12, -3.248], [0, top, -3.248], tile, [
        [0, 0],
        [0, 3.248],
        [3.78, 3.248],
      ])
      k.rod(u, 11.988, 0.132, 0, top + 0.06, 0.132, 0.109, cream)
      k.rod(u, 12.122, 0.168, 0, top + 0.158, 0.168, 0.057, lead)
    }
    glazing(k, 0, 12 + 0.201 * height, half * 0.893, 0.32 * height, 3)
    k.cyl(0, top + 0.205, 0.085, 0.028, 0.08, 0.369, lead)
    k.ball(0, top + 0.4, 0.083, 0.064, 0.062, 0.075, warm)
  })
}

function shop(k: Kit, w: number, corner: boolean) {
  k.box(0, 1.326, 0.108, w, 2.591, 0.15, 'shopWindow:#b9b6ab')
  k.box(0, 0.125, 0.159, w, 0.25, 0.24, lead)
  k.box(0, 3.078, 0.193, w, 1.037, 0.456, '#f5f5f1')
  for (const y of [2.593, 3.532]) k.box(0, y, 0.244, w + 0.096, 0.092, 0.483, chalk)
  const edge = w / 2
  for (const x of corner
    ? [-edge + 0.18, edge - 0.18]
    : [-edge + 0.155, -4.402, -1.386, 1.386, 4.402, edge - 0.155]) {
    k.box(x, 1.394, 0.183, 0.241, 2.603, 0.311, chalk)
    k.box(x, 0.241, 0.204, 0.319, 0.482, 0.362, dress)
    k.box(x, 2.47, 0.211, 0.328, 0.203, 0.423, cream)
    if (Math.abs(x) !== 4.402) k.box(x, 3.061, 0.366, 0.232, 0.831, 0.138, cream)
  }
  if (corner) {
    lettering(k, 0, 1.812, 'Optical &', 3.246)
    lettering(k, 0, 1.265, 'Laser', 2.855)
  } else {
    lettering(k, 0, 1.429, '39 – 41')
    k.box(0, 1.354, 0.229, 2.462, 2.451, 0.123, 'glass:#596362')
    k.box(0, 1.331, 0.32, 0.084, 2.319, 0.084, lead)
    for (const s of sides) {
      lettering(k, s * 3.943, 3.602, 'Optical Express')
      k.box(s * 0.108, 1.13, 0.369, 0.039, 0.537, 0.046, lead)
      k.box(s * 3.059, 1.341, 0.232, 0.78, 1.286, 0.089, '#e9e8e1')
      k.box(s * 3.059, 1.551, 0.29, 0.647, 0.679, 0.065, '#62979d')
      for (let j = 0; j < 3; j++) k.box(s * 3.059, 1.096 - 0.082 * j, 0.299, 0.537, 0.039, 0.093, blue)
      for (const x of [2.9, 5.38]) k.box(s * x, 2.276, 0.251, 2.114, 0.054, 0.121, lead)
    }
  }
}

export default {
  id: 'w1211948487',
  name: 'Optical Express · 39–41 Petty Cury',
  view: [148.13, -116.812, 148.85, -124.196, 5.12],
  wall: brick,
  roof: tile,
  facade(k, { w, z, yaw }) {
    if (Math.sin(yaw) < -0.9) {
      for (const s of sides) gable(k, s * 2.414, 2.125, 2.945)
      return true
    }
    if (z < -126) return true
    const corner = w < 4
    shop(k, w, corner)
    for (const y of [3.683, 4.506, 7.322, 8.16, 11.018, 11.69, 11.927])
      k.box(0, y, 0.064, w + 0.191, y === 11.69 ? 0.453 : 0.149, y > 11 ? 0.329 : 0.231, dress)
    for (const s of sides) {
      for (let i = 0; i < 19; i++) {
        const width = i % 2 ? 0.24 : 0.398
        k.box(s * (w / 2 - width / 2), 3.907 + i * 0.386, 0.061, width, 0.378, 0.163, dress)
      }
    }
    for (const y of [5.754, 9.484]) {
      k.box(0, y, 0.071, 1.143, 1.267, 0.142, 'brick:#c58161')
      k.cyl(0, y, 0.19, 0.303, 0.339, 0.107, brick, 14, Math.PI / 2)
      for (const s of sides) k.box(s * 0.306, y + 0.696, 0.153, 0.794, 0.104, 0.135, warm, 0, 0, -s * 0.443)
      if (!corner) for (const s of sides) glazing(k, s * 2.027, y, 0.996, 2.147, 1)
    }
    if (corner) gable(k, 0, 1.279, 1.428)
    else
      for (const s of sides) {
        oriel(k, s * 4.873)
        gable(k, s * 3.646, 2.761, 3.018)
      }
    return true
  },
} satisfies BuildingDetail
