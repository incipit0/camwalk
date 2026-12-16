import type { BuildingDetail } from './types'
import { collegeWall, drain, fired } from './garretWindows'
import { nameplate } from '../Wayfinding'

// Blomfield's two-storey red brick range over a basement.
export default {
  id: 'w166155936',
  name: 'Trinity College · Bishop’s Hostel',
  view: [-98.485, -232.55, -108.04, -235.24, 2.269],
  wall: fired,
  extra(k) {
    nameplate(
      k,
      [-82.47, -232.08],
      [-82.09, -238.4],
      1.334,
      1.473,
      0.115,
      1.806,
      0.231,
      'Garret Hostel Lane',
      true
    )
  },
  facade(k, { w, h, x, z }) {
    if (z < -237.4 || (w < 33 && x < -84)) return false
    collegeWall(k, w, h, w > 33 ? 10 : 2, true, 2)
    if (w < 7) drain(k, w / 2 - 0.173, h)
    return true
  },
} satisfies BuildingDetail
