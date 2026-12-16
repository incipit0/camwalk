import type { BuildingDetail } from './types'
import { cottages } from './laneCottages'

export default {
  id: 'w149032871',
  name: 'Botolph Lane · Whitewashed terrace',
  view: [66.51, 182.18, 67.37, 186.215, 2.355],
  wall: 'plaster:#ede9df',
  roof: 'slate:#968c80',
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 67.37, z - 186.215) > 0.27) return false
    cottages(k, w, h, 3, true)
    return true
  },
} satisfies BuildingDetail
