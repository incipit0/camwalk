import type { BuildingDetail } from './types'

// Curved entrance building below the Fisher gables. The outer curve
// follows the surveyed wall segments rather than a rectangular footprint.
// https://www.cambridge2000.com/cambridge2000/html/2013/P40660377e.html
const lead = 'metal:#6b6c65',
  frame = 'metal:#252826',
  masonry = 'brick:#f3dcca'
export default {
  id: 'w221854771',
  name: 'Queens’ College Porters’ Lodge',
  view: [-162, 249, -175, 246, 1.549],
  wall: masonry,
  roof: lead,
  eaves: 3.176,
  facade(k, { w, x, z, yaw }) {
    k.box(0, 0.083, 0.055, w, 0.164, 0.156, 'stone:#ad9d87')
    k.box(0, 3.172, 0.076, w + 0.068, 0.141, 0.267, lead)
    if (Math.sin(yaw) < 0.1 || x < -178) return true
    if (w > 8) {
      for (const [u, width, y, h] of [
        [-3.561, 1.845, 1.408, 1.473],
        [-1.579, 0.472, 1.381, 1.688],
        [2.156, 4.492, 1.195, 2.307],
      ]) {
        k.box(u, y, 0.042, width, h, 0.093, frame)
        k.box(u, y, 0.088, width - 0.083, h - 0.082, 0.028, u > 0 ? 'glass:#384344' : 'glass:#615856')
        k.box(u, y + h / 2 + 0.136, 0.057, width + 0.104, 0.269, 0.137, 'brick:#e2c6a4')
        if (u > 0) {
          for (let i = -3; i <= 3; i++) k.box(u + i * 0.587, y, 0.125, 0.028, h, 0.048, frame)
          for (let j = 0; j < 4; j++) k.box(u, y + (j - 1.5) * 0.516, 0.14, width, 0.027, 0.062, frame)
        }
      }
    } else if (z < 239 && w > 2.1) k.box(0, 1.71, 0.07, w - 0.19, 1.39, 0.082, 'glass:#505252')
    return true
  },
} satisfies BuildingDetail
