import type { BuildingDetail } from './types'
import { drain } from './garretWindows'

// Red-brick laboratory frontage from the southern end of Free School Lane.
// https://www.geograph.org.uk/photo/3895492
export default {
  id: 'w131111124',
  name: 'Old Physical Chemistry · Free School Lane',
  view: [117.866, 149.03, 119.23, 146.117, 3.421],
  wall: 'brick:#be9882',
  facade(k, { w, h, x, yaw }) {
    if (Math.sin(yaw) > -0.516 || x > 131) return false
    const n = Math.ceil(w / 4.04)
    const count = h > 8 ? 3 : 2
    k.box(0, 0.354, 0.096, w, 0.725, 0.206, 'brick:#93725d')
    k.box(0, h - 0.127, 0.123, w, 0.139, 0.287, 'metal:#453e33')
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      const span = Math.min(2.258, (w / n) * 0.731)
      for (let j = 0; j < count; j++) {
        const y = (h * (j + 0.63)) / count
        k.box(u, y, 0.062, span + 0.201, 1.984, 0.148, 'stone:#d1baa0')
        k.box(u, y, 0.153, span, 1.791, 0.117, 'glass:#6a6c63')
        for (let m = -1; m <= 1; m++) k.box(u + m * span * 0.243, y, 0.208, 0.052, 1.805, 0.082, '#d4c8af')
        k.box(u, y + 0.344, 0.215, span, 0.082, 0.083, '#dbd0b6')
        k.box(u, y - 0.968, 0.176, span + 0.354, 0.121, 0.215, 'stone:#ccbda6')
      }
    }
    drain(k, -w / 2 + 0.143, h)
    return true
  },
} satisfies BuildingDetail
