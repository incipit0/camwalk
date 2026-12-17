import type { BuildingDetail } from './types'
import { drain } from './garretWindows'
import { sash } from './trumpingtonSashes'

// Glazed link and two contrasting walls of Laundress Lane.
// https://www.geograph.org.uk/photo/7362969
export default {
  id: 'w136330947',
  name: 'Mill Lane Studio',
  view: [-99.34, 263.2, -97.18, 264.59, 2.766],
  wall: 'plaster:#dfae93',
  facade(k, { w, h, z, yaw }) {
    if (!(Math.sin(yaw) < -0.84 || z > 264)) return false
    if (w > 21 && Math.sin(yaw) < -0.92) {
      k.box(0, h / 2, -0.015, w, h, 0.131, 'stock:#c2b7a3')
      k.box(0, 0.221, 0.043, w, 0.459, 0.026, 'stock:#958775')
      for (let i = 0; i < 8; i++) {
        const x = w * ((i + 0.5) / 8 - 0.5)
        for (const y of [2.834, 5.334, 7.774]) sash(k, x, y, 1.081, 1.396)
      }
      drain(k, w / 2 - 0.129, h)
      return true
    }
    const narrow = w < 3.4
    const n = Math.max(1, Math.floor(w / 3.034))
    k.box(0, 0.208, 0.044, w, 0.469, 0.133, 'stock:#a89a84')
    k.box(0, h - 0.154, 0.139, w, 0.152, 0.316, 'metal:#40382f')
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      if (narrow) {
        k.box(u, 1.152, 0.073, 1.077, 2.318, 0.146, '#344036')
        for (let j = -3; j <= 3; j++) k.box(u + j * 0.14, 1.127, 0.158, 0.129, 2.203, 0.043, '#435143')
        k.box(u, 2.327, 0.132, 1.247, 0.123, 0.235, 'stone:#bcab8e')
        k.box(u + 0.321, 1.084, 0.211, 0.181, 0.032, 0.081, 'metal:#b5a26c')
      } else sash(k, u, 2.092, 1.252, 1.454)
      sash(k, u, 4.956, 1.29, 1.582)
      sash(k, u, 7.702, 1.242, 1.492)
    }
    drain(k, w / 2 - 0.129, h)
    return true
  },
} satisfies BuildingDetail
