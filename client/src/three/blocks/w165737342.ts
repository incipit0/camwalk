import type { BuildingDetail } from './types'
import { collegeWall, fired, leaded, stone } from './garretWindows'

// Thornton's projecting oriel and mullioned range face the slipway.
// https://www.geograph.org.uk/photo/7360795
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=1
export default {
  id: 'w165737342',
  name: 'Trinity Hall · Thornton Building',
  view: [-224.193, -217.152, -213.183, -219.631, 3.42],
  wall: fired,
  roof: 'slate:#a5806b',
  facade(k, { w, h, z, x }) {
    if (z > -214 || x > -198 || w < 10) return false
    collegeWall(k, w, h, w > 16 ? 5 : 3, false, 2)
    for (const y of [0.636, 3.049, 6.293]) k.box(0, y, 0.125, w, 0.101, 0.281, stone)
    if (w > 16) {
      k.box(0, 5.741, 0.273, 3.674, 4.846, 0.632, fired)
      for (const y of [3.28, 6.067, 8.137]) k.box(0, y, 0.363, 3.834, 0.167, 0.78, stone)
      k.at(0, 0, 0.622, 0, () => {
        leaded(k, 0, 4.607, 2.777, 1.812, 5)
        leaded(k, 0, 7.071, 2.777, 1.403, 5)
      })
      for (const s of [-1, 1]) k.box(s * 1.527, 3.126, 0.313, 0.268, 0.326, 0.561, stone, -0.37)
    }
    return true
  },
} satisfies BuildingDetail
