import type { BuildingDetail } from './types'
import { sash } from './trumpingtonSashes'

// Corner of Trumpington and Pembroke Streets. Photo of the charcoal shop,
// the pair of guarded windows and the unpainted return on Pembroke Street.
// https://www.fitzbillies.com/cdn/shop/files/Fitzbillies-Trumpington-Street-Exterior-Bikes.jpg
const paint = '#2e3033',
  gold = '#f5d98b',
  rail = 'metal:#313236'

export default {
  id: 'w1546255790',
  name: 'Fitzbillies · 51 Trumpington Street',
  view: [32.76, 222.41, 41.545, 219.765, 3.61],
  eaves: 10.47,
  wall: 'stock:#c5ae8a',
  facade(k, { x, w, z }) {
    const front = x < 42 && z > 219 && w > 5.65
    const side = z > 219 && w > 9
    if (!front && !side) return false
    k.box(0, 10.24, 0.082, w, 0.127, 0.246, 'stock:#d4c1a7')
    k.box(0, 10.44, 0.043, w, 0.095, 0.192, 'stone:#d4caba')
    for (const u of side ? [-3.51, -0.4, 2.8] : [-1.48, 0.77]) {
      sash(k, u, 5.26, 0.976, 2.38, side ? 0.33 : 0.714)
      sash(k, u, 8.54, 0.956, 1.96, 0.32)
    }
    if (side) {
      k.box(0, 0.27, 0.026, w, 0.53, 0.143, 'stock:#978573')
      sash(k, -3.37, 1.753, 1.33, 1.79)
      k.box(-3.37, 2.688, 0.181, 1.51, 0.099, 0.436, paint, 0.41)
      for (const u of [-0.37, 2.9]) {
        k.box(u, 1.29, 0.062, 1.394, 2.58, 0.158, paint)
        k.box(u, 1.234, 0.149, 1.076, 2.41, 0.081, '#242827')
        for (const y of [0.51, 1.45]) k.box(u, y, 0.196, 0.807, 0.687, 0.026, '#313334')
        k.box(u, 2.311, 0.199, 0.82, 0.219, 0.085, 'glass:#624b34')
        k.cyl(u, 2.47, 0.057, 0.697, 0.697, 0.15, paint, 18, Math.PI / 2)
      }
      k.rod(-w / 2, 3.46, 0.085, w / 2, 3.46, 0.085, 0.023, rail)
      return true
    }
    k.box(0, 1.522, 0.055, w, 3.055, 0.124, 'cafeWindow:#d0b386')
    k.box(0, 3.305, 0.146, w, 0.535, 0.308, paint)
    k.box(0, 3.593, 0.169, w + 0.023, 0.094, 0.396, rail)
    k.sign(-0.52, 3.299, 0.306, 1.587, 0.469, 'Fitzbillies', paint, gold, 0, {
      font: '"Segoe Script", cursive',
      height: 0.85,
      border: false,
    })
    k.sign(0.82, 3.286, 0.306, 1.064, 0.159, 'COFFEE SHOP', paint, gold, 0, {
      font: 'Arial, sans-serif',
      height: 0.74,
      border: false,
    })
    for (const s of [-1, 1]) {
      k.sign(s * (w / 2 - 0.382), 3.299, 0.306, 0.536, 0.402, '51', paint, gold, 0, { border: false })
      for (const u of [0.687, w / 2 - 0.168]) {
        k.box(s * u, 1.521, 0.175, 0.255, 3.042, 0.368, paint)
        k.box(s * u, 0.219, 0.213, 0.285, 0.437, 0.407, paint)
      }
      const center = s * 1.711
      k.box(center, 0.337, 0.161, 1.832, 0.676, 0.264, paint)
      k.box(center, 0.668, 0.211, 1.875, 0.069, 0.351, rail)
      k.box(center, 0.912, 0.156, 1.688, 0.398, 0.062, '#353634')
      k.box(center, 1.121, 0.189, 1.711, 0.042, 0.124, '#896349')
      k.box(center, 1.301, 0.215, 0.257, 0.341, 0.052, '#c7b593')
      for (const u of [-0.411, 0.347]) {
        k.rod(center + u, 3.04, 0.159, center + u, 2.551, 0.159, 0.011, rail)
        k.cyl(center + u, 2.461, 0.166, 0.047, 0.171, 0.181, 'metal:#b6904f')
        k.ball(center + u, 2.362, 0.167, 0.056, 0.051, 0.056, 'light:#f9dba2')
      }
    }
    k.cyl(w / 2 - 0.06, 1.757, 0.119, 0.195, 0.195, 3.51, paint)
    k.box(0, 1.538, 0.147, 1.112, 3.02, 0.085, paint)
    k.box(0, 1.272, 0.204, 0.934, 2.082, 0.049, 'glass:#6d5236')
    k.sign(0, 2.659, 0.212, 0.964, 0.499, '51', paint, gold, 0, { border: false })
    k.rod(0.366, 0.852, 0.304, 0.366, 1.388, 0.304, 0.022, 'metal:#c59952')
    const foot = k.scope === 'district' ? 0.14 : 0
    k.box(0, 0.069 - foot / 2, 0.267, 1.226, 0.139 + foot, 0.426, 'stone:#b9a98d')
    return true
  },
} satisfies BuildingDetail
