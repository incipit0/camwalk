import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { drain, iron } from './garretWindows'

// The two-bay and three-bay houses are one mapped terrace. These photographs
// show the rectangular and arched door heads, lifted sashes and brick pilasters.
// https://www.theedkins.co.uk/jo/walks/listed/marpem4.jpg
// https://www.theedkins.co.uk/jo/walks/listed/marpem5.jpg
const ivory = '#ede9dc',
  gault = 'stock:#babaac',
  slate = 'slate:#b2b3ad',
  green = '#15352c'

function sash(k: Kit, u: number, y: number, h: number, rows: number, lift: number, glass: string) {
  const w = 1.223,
    bottom = y - h / 2,
    head = y + h / 2
  k.box(u, y, 0.027, w + 0.166, h + 0.112, 0.066, '#393835')
  k.box(u, y, 0.064, w, h, 0.036, glass)
  k.box(u, bottom - 0.056, 0.134, w + 0.232, 0.113, 0.311, ivory)
  for (const s of [-1, 1]) {
    k.box(u + s * (w / 2 + 0.038), y, 0.104, 0.078, h + 0.079, 0.159, '#cec6b4')
    // The curtains remain visible behind the glazing bars.
    k.box(u + s * (w / 2 - 0.047), y, 0.088, 0.093, h - 0.02, 0.007, '#9b9482')
  }
  // Flat arch of gauged brick over the white sash box.
  k.box(u, head + 0.18, 0.014, w + 0.179, 0.286, 0.037, 'stock:#c9beaa')
  for (let i = -7; i <= 7; i++)
    k.rod(u + i * 0.093, head + 0.032, 0.038, u + i * 0.118, head + 0.32, 0.038, 0.008, '#675c4e', 4)
  k.box(u, head, 0.104, w + 0.135, 0.083, 0.147, ivory)
  if (lift) k.box(u, bottom + lift / 2, 0.093, w - 0.014, lift, 0.016, '#242324')
  for (const upper of [true, false]) {
    const lo = upper ? y : bottom + lift,
      hi = upper ? head : Math.min(y + lift, head),
      depth = upper ? 0.113 : 0.148
    for (const s of [-1, 1]) k.box(u + (s * w) / 6, (lo + hi) / 2, depth, 0.023, hi - lo, 0.041, ivory)
    for (let j = 1; j < rows; j++) k.box(u, lo + ((hi - lo) * j) / rows, depth, w, 0.025, 0.038, ivory)
    k.box(u, upper ? lo : hi, depth, w, 0.061, 0.067, ivory)
  }
  k.box(u, bottom + lift, 0.148, w, 0.076, 0.08, ivory)
}

function entry(k: Kit, u: number, fan: boolean) {
  k.at(u, 0, 0, 0, () => {
    k.box(0, 1.461, 0.044, 1.494, 2.923, 0.092, '#2d2821')
    if (fan) {
      k.cyl(0, 2.577, 0.077, 0.752, 0.752, 0.083, '#635849', 28, Math.PI / 2)
      k.cyl(0, 2.577, 0.118, 0.638, 0.638, 0.078, 'glass:#484336', 28, Math.PI / 2)
      for (const s of [-1, 1]) {
        k.rod(0.203 * s, 2.647, 0.163, 0.406 * s, 3.069, 0.163, 0.018, ivory, 5)
        k.box(s * 0.794, 2.578, 0.156, 0.389, 0.163, 0.293, ivory)
      }
      for (let i = 0; i <= 16; i++) {
        const a = (Math.PI * i) / 16
        k.rod(
          0.77 * Math.cos(a),
          2.577 + 0.766 * Math.sin(a),
          0.031,
          Math.cos(a),
          2.577 + Math.sin(a),
          0.031,
          0.013,
          '#746654',
          5
        )
        if (i < 16) {
          const b = (Math.PI * (i + 1)) / 16
          k.rod(
            0.237 * Math.cos(a),
            2.577 + 0.137 * Math.sin(a),
            0.164,
            0.237 * Math.cos(b),
            2.577 + 0.137 * Math.sin(b),
            0.164,
            0.014,
            ivory,
            5
          )
        }
      }
    } else k.box(0, 2.751, 0.09, 1.134, 0.301, 0.042, 'glass:#584d45')
    k.box(0, 1.402, 0.11, 1.218, 2.327, 0.107, green)
    k.box(0, 2.567, 0.176, 1.218, 0.086, 0.083, '#dad2bd')
    for (const s of [-1, 1]) {
      k.box(0.618 * s, 1.401, 0.135, 0.069, 2.395, 0.148, '#c4bda7')
      for (const y of [0.965, 2.013]) {
        k.box(s * 0.268, y, 0.171, 0.442, 0.901, 0.034, '#0d211d')
        k.box(s * 0.268, y, 0.193, 0.361, 0.813, 0.029, '#1b3e32')
      }
    }
    k.box(0, 1.35, 0.216, 0.281, 0.056, 0.042, 'metal:#b3935a')
    k.ball(0.433, 1.306, 0.21, 0.042, 0.041, 0.046, 'metal:#bf9954')
    const foot = k.scope === 'district' ? 0.18 : 0
    k.box(0, 0.15 - foot / 2, 0.176, 1.489, 0.278 + foot, 0.403, 'stone:#bdb099')
    k.box(0, 0.31, 0.125, 1.289, 0.083, 0.296, ivory)
  })
}

export default {
  id: 'w149032884',
  name: 'Pembroke Street · north terrace',
  view: [71, 214.8, 68.805, 208.18, 3.29],
  wall: gault,
  roof: slate,
  eaves: 9.898,
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 68.805, z - 208.18) > 0.24) return false
    k.box(0, 0.351, 0.029, w, 0.739, 0.075, 'stock:#887e6d')
    k.box(0, h - 0.051, 0.091, w, 0.12, 0.257, 'stone:#968b79')
    k.box(0, h - 0.543, 0.099, w, 0.149, 0.275, 'stock:#9a8e7d')
    for (let i = 1; i < 106; i++) k.box(w * (i / 106 - 0.5), h - 0.675, 0.091, 0.082, 0.116, 0.148, gault)
    for (const u of [-8.251, -2.081, -1.446, 1.744, 5.151, 8.24]) {
      k.box(u, 4.538, 0.057, 0.499, 9.082, 0.096, gault)
      k.box(u, 0.273, 0.089, 0.541, 0.544, 0.133, 'stock:#978975')
      k.box(u, 9.012, 0.074, 0.616, 0.132, 0.192, 'stone:#a0927f')
      k.box(u, 9.113, 0.112, 0.698, 0.076, 0.221, 'stone:#bcad92')
    }
    entry(k, -6.961, false)
    entry(k, 3.45, true)
    for (const u of [-6.961, -3.484, 0, 3.45, 6.899]) {
      if (u !== -6.961 && u !== 3.45) {
        sash(k, u, 2.096, 2.094, 2, 0, u === 0 ? 'glass:#9c9587' : 'glass:#928d81')
        k.box(u, 0.223, 0.085, 1.231, 0.228, 0.052, '#353532')
        k.box(u, 0.051, 0.25, 1.382, 0.026, 0.387, 'grate:#564f47')
        for (let j = -6; j <= 6; j++) k.box(u + j * 0.089, 0.22, 0.127, 0.023, 0.229, 0.033, iron)
      }
      sash(k, u, 5.041, 2.103, 3, u === 0 ? 0.571 : 0, u < 0 ? 'glass:#676a68' : 'glass:#606261')
      sash(k, u, 7.842, 1.503, 2, u === 0 ? 0.285 : 0, u === 3.45 ? 'glass:#828783' : 'glass:#686a66')
      // Lead-cheeked dormers rise just behind the dentilled parapet.
      k.box(u, h + 0.393, -0.887, 1.582, 1.126, 1.282, slate)
      k.box(u, h + 0.431, -0.214, 1.415, 0.891, 0.101, ivory)
      k.box(u, h + 0.456, -0.154, 1.259, 0.76, 0.027, 'glass:#767973')
      k.box(u, h + 0.969, -0.809, 1.714, 0.101, 1.484, iron)
      k.box(u, h + 0.456, -0.132, 1.315, 0.036, 0.042, ivory)
      for (const i of [-1, 0, 1])
        k.box(u + i * 0.313, h + 0.441, -0.129, i ? 0.035 : 0.084, 0.809, 0.052, ivory)
    }
    k.rod(-w / 2, 3.813, 0.142, w / 2, 3.813, 0.142, 0.022, iron)
    for (const u of [-8.516, -1.783, 8.551]) drain(k, u, h - 0.327)
    return true
  },
} satisfies BuildingDetail
