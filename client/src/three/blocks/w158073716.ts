import type { BuildingDetail } from './types'
import { cottages } from './laneCottages'

export default {
  id: 'w158073716',
  name: '7 Tennis Court Terrace',
  view: [206.3, 305.3, 205.03, 312.88, 2.355],
  wall: 'stock:#ae9c80',
  roof: 'slate:#968c80',
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 205.03, z - 312.88) > 0.27) return false
    cottages(k, w, h, 1, false)
    return true
  },
} satisfies BuildingDetail
