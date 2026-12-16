import type { BuildingDetail } from './types'
import { collegeWall, fired, stone } from './garretWindows'

export default {
  id: 'w165737340',
  name: 'Trinity Hall · Latham range',
  view: [-192.29, -237.89, -185.31, -235.01, 3.262],
  wall: fired,
  facade(k, { w, h, x, z }) {
    if (x > -180 || z > -231) return false
    collegeWall(k, w, h, Math.max(1, Math.round(w / 3)), false, 4)
    k.box(0, 3.082, 0.121, w, 0.141, 0.299, stone)
    return true
  },
} satisfies BuildingDetail
