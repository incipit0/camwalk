import type { BuildingDetail } from './types'
import { cottages } from './laneCottages'

export default {
  id: 'w157556302',
  name: 'Tennis Court Terrace · Row houses',
  view: [218.45, 300.4, 222.53, 305.385, 2.355],
  wall: 'stock:#ae9c80',
  roof: 'slate:#968c80',
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 222.53, z - 305.385) > 0.27) return false
    cottages(k, w, h, 6, false)
    return true
  },
} satisfies BuildingDetail
