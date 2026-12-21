import type { BuildingDetail } from './types'
import { panel } from '../wallPanel'
import { drain } from './garretWindows'
import { courtWindow, laneLamp } from './laneWindows'

// The short red brick return separates the buff window bays of Angel
// Court from the long rubble range. Its two-light openings are taller.
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf#page=1
export default {
  id: 'w151179441',
  name: 'Trinity College · Great Court at Angel Court',
  view: [-6.7, -263.02, -2.714, -266.248, 3.687],
  facade(k, { w, h, x, z, yaw }) {
    if (Math.cos(yaw) < 0.941 || x < -7 || x > 1 || z < -267 || z > -266) return false
    panel(k, 0, h / 2, 0.027, w + 0.003, h, 'brick:#d19c7e')
    k.box(0, 0.126, 0.013, w, 0.508, 0.114, 'stock:#ad866a')
    for (const y of [0.391, h - 0.18]) k.box(0, y, 0.047, w, 0.116, 0.153, 'stone:#cdbb98')
    for (let i = -1; i <= 1; i++) {
      const u = (i * w) / 3
      courtWindow(k, u, 1.287, 2.175, 2, 0.56, 'stone:#d0ae81')
      courtWindow(k, u, 4.772, 2.393, 2, 0.56, 'stone:#d0ae81')
    }
    for (const x of [-w / 2 + 0.199, 1.436, w / 2 - 0.231]) drain(k, x, h)
    laneLamp(k, -1.511, 4.168)
    return true
  },
} satisfies BuildingDetail
