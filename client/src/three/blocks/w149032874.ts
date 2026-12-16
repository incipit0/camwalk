import type { BuildingDetail } from './types'
import { cottages } from './laneCottages'

export default {
  id: 'w149032874',
  name: 'Botolph Lane · Cottages beside the bookshop',
  view: [53.89, 185.81, 54.39, 190.245, 2.355],
  wall: 'plaster:#ede9df',
  roof: 'slate:#968c80',
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 54.39, z - 190.245) > 0.27) return false
    cottages(k, w, h, 2, true)
    return true
  },
} satisfies BuildingDetail
