import type { BuildingDetail } from './types'
import { cottages } from './laneCottages'

export default {
  id: 'w1546255796',
  name: 'Botolph Lane · East cottages',
  view: [74.99, 179.64, 75.69, 183.82, 2.355],
  wall: 'plaster:#ede9df',
  roof: 'slate:#968c80',
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 75.69, z - 183.82) > 0.27) return false
    cottages(k, w, h, 2, true)
    return true
  },
} satisfies BuildingDetail
