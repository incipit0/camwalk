import type { BuildingDetail } from './types'
import { collegeWall, fired, iron, leaded, stone } from './garretWindows'
import { yawOf, length } from '../streetPlan'
import type { Vec2 } from '../../geo'

// Thornton's projecting oriel and mullioned range face the slipway.
// https://www.geograph.org.uk/photo/7360795
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=1
export default {
  id: 'w165737342',
  name: 'Trinity Hall · Thornton Building',
  view: [-224.193, -217.152, -213.183, -219.631, 3.42],
  wall: fired,
  roof: 'slate:#a5806b',
  extra(k) {
    const a: Vec2 = [-229.47, -213.66],
      b: Vec2 = [-211.01, -225.82]
    const d = length(a, b) - 0.36
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      // Two cast iron rails separate path and cobbled slip, with ball collars.
      k.box(d / 2, 0.065, -1.93, d, 0.149, 0.176, 'stone:#a69d8c')
      for (const y of [0.438, 0.903]) k.rod(0, y, -1.93, d, y, -1.93, 0.027, iron)
      for (let i = 0; i <= 10; i++) {
        const x = (d * i) / 10
        k.cyl(x, 0.526, -1.93, 0.049, 0.071, 0.838, iron)
        k.cyl(x, 0.201, -1.93, 0.087, 0.088, 0.125, iron)
        for (const y of [0.438, 0.903]) k.ball(x, y, -1.93, 0.077, 0.087, 0.077, iron)
      }
      // The two short posts and single taller lamp at the head of the slip.
      for (const s of [-1, 1]) {
        k.cyl(d - 1.628, 0.413, s * 0.969, 0.072, 0.095, 0.827, 'stone:#7b786a', 8)
        k.cyl(d - 1.628, 0.817, s * 0.969, 0.075, 0.09, 0.054, iron, 8)
      }
      k.cyl(d + 0.407, 1.947, -1.959, 0.043, 0.084, 3.899, iron)
      k.cyl(d + 0.407, 0.711, -1.959, 0.109, 0.144, 1.423, iron)
      k.cyl(d + 0.407, 3.977, -1.959, 0.183, 0.131, 0.413, 'glass:#e8e2d4', 6)
      k.cyl(d + 0.407, 4.253, -1.959, 0.052, 0.24, 0.175, iron, 6)
    })
  },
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
