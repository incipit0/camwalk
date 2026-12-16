import type { BuildingDetail } from './types'
import { leaded, stone, iron } from './garretWindows'

// Waterhouse's 1883 lecture rooms turn the corner into Senate House Passage.
export default {
  id: 'w137017426',
  name: 'Gonville and Caius · Bateman Auditorium',
  view: [-83.622, -185.717, -78.807, -184.07, 3.347],
  wall: 'stock:#c7ad8b',
  roof: 'slate:#887f7a',
  facade(k, { w, h, x, z }) {
    if (x > -78 && z < -182) return false
    k.box(0, 0.223, 0.076, w, 0.487, 0.193, stone)
    for (const y of [0.612, h / 2 - 0.029, h - 0.586, h - 0.164]) k.box(0, y, 0.142, w, 0.149, 0.318, stone)
    const count = Math.round(w / 4.776)
    for (let i = 0; i < count; i++) {
      const u = w * ((i + 0.5) / count - 0.5)
      k.box(u - (w / count) * 0.457, h / 2, 0.084, 0.433, h, 0.212, 'stock:#d6c4a4')
      // High sills on the passage leave space for the street plate below.
      const sill = z > -181 && w > 20 ? 2.21 : h * 0.263 - 1.466
      const top = Math.max(sill + 1.4, h / 2 - 0.49)
      leaded(k, u, (sill + top) / 2, 2.768, top - sill, 4)
      leaded(k, u, h * 0.731, 2.768, 2.932, 4)
    }
    k.rod(w / 2 - 0.22, 0, 0.199, w / 2 - 0.22, h, 0.199, 0.064, iron)
    return true
  },
} satisfies BuildingDetail
