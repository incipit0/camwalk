import type { BuildingDetail } from './types'
import { cottages } from './laneCottages'

export default {
  id: 'w1546255795',
  name: 'Botolph Lane · Shuttered cottage',
  view: [59.56, 184.2, 60.08, 188.4, 2.355],
  wall: 'plaster:#ede9df',
  roof: 'slate:#968c80',
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 60.08, z - 188.4) > 0.27) return false
    cottages(k, w, h, 1, true)
    return true
  },
} satisfies BuildingDetail
