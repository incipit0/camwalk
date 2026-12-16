import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// https://www.whittard.com/pages/stores/whittard-cambridge
// https://fmx.co.uk/wp-content/uploads/Cambridge-Petty-Cury.pdf#page=1
const cream = '#faf6ea'
const teal = '#245369'
const slate = 'slate:#857c79'
const gold = 'metal:#bb9652'
const serif = { font: 'Georgia, serif', weight: 700, height: 1, border: false }

function sash(k: Kit, x: number, y: number, w: number, h: number, lights: number) {
  k.box(x, y, 0.056, w, h, 0.097, 'glass:#52585b')
  for (let i = 0; i <= lights; i++) {
    const full = !i || i === lights || (lights === 2 && i === 1)
    k.box(x + w * (i / lights - 0.5), y, 0.133, full ? 0.083 : 0.028, h, 0.085, cream)
  }
  for (let i = -3; i <= 3; i++) {
    const full = i === 0 || Math.abs(i) === 3
    if (lights > 2 || full) k.box(x, y + (i * h) / 6, 0.143, w, full ? 0.081 : 0.027, 0.083, cream)
  }
  k.box(x, y - h / 2 - 0.084, 0.101, w + 0.228, 0.105, 0.294, '#c2b9a9')
}

function bay(k: Kit, x: number) {
  // Leaded lights on the three faces of each projecting oriel.
  k.box(x, 4.974, 0.246, 1.539, 2.267, 0.491, cream)
  k.at(x, 0, 0.439, 0, () => sash(k, 0, 4.991, 1.393, 1.992, 4))
  for (const s of [-1, 1]) {
    k.at(x + s * 0.862, 0, 0.256, s * 1.13, () => sash(k, 0, 4.991, 0.421, 1.992, 1))
    const edge = x + s * 1.074
    const ridge = x + s * 0.742
    k.tri([edge, 6.129, 0.792], [ridge, 6.73, 0], [edge, 6.129, 0], slate)
    k.tri([edge, 6.129, 0.792], [ridge, 6.73, 0], [x, 6.129, 0.792], slate)
    k.tri([x, 6.129, 0.792], [ridge, 6.73, 0], [x, 6.73, 0], slate)
    k.rod(edge, 6.129, 0.792, ridge, 6.73, 0, 0.026, '#484346')
  }
  k.box(x, 6.087, 0.359, 2.181, 0.092, 0.876, cream)
  k.box(x, 3.799, 0.348, 2.047, 0.136, 0.782, cream)
}

function tea(k: Kit, x: number) {
  const tins = ['#bd7775', '#253e5b', '#80aca3', '#e0b47d', '#36778b']
  k.box(x, 0.334, 0.173, 1.779, 0.666, 0.347, teal)
  k.box(x, 0.332, 0.353, 1.523, 0.424, 0.04, '#173f56')
  for (let r = 0; r < 3; r++) {
    const y = 0.686 + r * 0.341
    k.box(x, y, 0.191, 1.684, 0.042, 0.291, '#b28553')
    for (let i = r; i < 7 - r; i++) {
      const u = x + (i - 3) * 0.214
      const color = tins[(i + r + (x < 0 ? 0 : 2)) % tins.length]
      k.cyl(u, y + 0.151, 0.204, 0.09, 0.09, 0.267, color)
      k.cyl(u, y + 0.284, 0.204, 0.094, 0.094, 0.032, gold)
      k.box(u, y + 0.147, 0.294, 0.117, 0.106, 0.012, cream)
      k.box(u, y + 0.159, 0.304, 0.085, 0.016, 0.011, teal)
    }
  }
  k.box(x, 2.601, 0.212, 1.716, 0.037, 0.102, '!#fce1b5')
}

export default {
  id: 'w1211951041',
  name: '24 Petty Cury · Whittard of Chelsea',
  view: [242.08, -144.12, 240.395, -148.885, 3.18],
  wall: 'brick:#d49977',
  roof: slate,
  facade(k, { w, h, z }) {
    if (z < -150) return false
    k.box(0, h - 0.126, 0.133, w, 0.161, 0.284, '#473632')
    k.box(0, 1.375, 0.023, w, 2.75, 0.079, 'shopWindow:#ad926f')
    k.box(0, 3.217, 0.151, w, 1.012, 0.318, teal)
    for (const y of [2.701, 3.729]) k.box(0, y, 0.186, w, 0.086, 0.406, '#183e53')
    k.sign(0, 3.226, 0.327, 3.392, 0.727, 'Whittard', teal, cream, 0, serif)
    for (const s of [-1, 1]) {
      bay(k, s * 1.336)
      sash(k, s * 1.329, 7.921, 1.237, 1.583, 2)
      tea(k, s * 1.883)
      for (const dx of [0.984, w / 2 - 0.111]) k.box(s * dx, 1.38, 0.178, 0.162, 2.76, 0.373, teal)
      k.box(s * 0.471, 1.238, 0.069, 0.919, 2.474, 0.08, 'glass:#524538')
      k.rod(s * 0.137, 0.908, 0.218, s * 0.137, 1.566, 0.218, 0.022, gold)
      for (const y of [0.918, 1.556]) k.box(s * 0.137, y, 0.164, 0.039, 0.038, 0.126, gold)
    }
    k.box(0, 1.238, 0.12, 0.058, 2.487, 0.106, teal)
    for (const y of [0.081, 2.479]) k.box(0, y, 0.108, 1.86, 0.144, 0.121, teal)
    k.at(0, 3.808, 1.01, Math.PI / 2, () => {
      k.box(0.231, 0.508, 0, 1.658, 0.047, 0.076, '#292926')
      k.ball(0, 0, 0, 0.746, 0.331, 0.082, '#152951')
      for (const s of [-1, 1]) {
        k.box(s * 0.336, 0.378, 0, 0.033, 0.279, 0.049, '#292926')
        k.at(0, 0, s * 0.069, s < 0 ? Math.PI : 0, () => {
          k.sign(0, 0.062, 0.023, 1.192, 0.242, 'Whittard', '#152951', cream, 0, serif)
          k.sign(0, -0.124, 0.023, 0.921, 0.127, 'Tea & Coffee', '#152951', cream, 0, serif)
        })
      }
    })
    return true
  },
} satisfies BuildingDetail
