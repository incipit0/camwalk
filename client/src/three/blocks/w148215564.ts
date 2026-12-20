import { leaded } from './garretWindows'
import { battlements, brick, dress, pointed, shade } from './queensLane'
import type { BuildingDetail } from './types'

// The old library range returns to the north-east corner in a narrow
// projecting stair. The projecting face belongs to QUEENS017.
// https://www.greatercambridgeplanning.org/media/hovnqyd5/queen-s-land-and-king-s-lane.pdf#page=1
// https://theedkins.co.uk/jo/walks/laqueensb.jpg
export default {
  id: 'w148215564',
  name: 'Queens’ College Library east end',
  view: [-77.63, 159.09, -84.81, 160.435, 4.2],
  facade(k, { x, w, h, yaw }) {
    if (Math.sin(yaw) < 0.94 || x < -86) return false
    if (w < 3) {
      k.box(0, h + 0.914, -0.816, w, 2.01, 1.647, brick)
      for (const y of [1.083, 4.749, 8.316, 10.157]) k.box(0, y, 0.045, w + 0.06, 0.117, 0.183, shade)
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.084), 5.134, 0.024, 0.147, 10.45, 0.095, dress)
      for (const y of [3.271, 6.622, 9.13]) leaded(k, 0, y, 0.504, 0.962, 1, dress)
      battlements(k, 0, w, 10.414, -0.087)
      // The north return is only 1.50 m long, below normal wall dispatch.
      // Its two arched openings are visible looking back down the lane.
      k.at(w / 2 + 0.004, 0, -0.751, Math.PI / 2, () => {
        for (const y of [3.41, 6.204]) pointed(k, 0, y, 1.032, 1.48, 2)
        leaded(k, 0, 9.356, 0.612, 0.793, 1, dress)
        battlements(k, 0, 1.468, 10.414, -0.088)
      })
    } else {
      // The parapet stands above the eaves. The top of the wall stays
      // level while the line of the street rises towards the library.
      k.box(0, h + 0.62, -0.143, w, 1.313, 0.371, brick)
      battlements(k, 0, w, h + 1.357, -0.082)
      k.box(0, 0.584, 0.038, w, 0.114, 0.125, dress)
      k.box(0, 4.234, 0.038, w, 0.107, 0.151, shade)
      for (const s of [-1, 1]) {
        pointed(k, s * 1.788, 1.165, 1.595, 2.226, 2)
        pointed(k, s * 1.788, 5.066, 1.943, 2.547, 3)
      }
    }
    return true
  },
} satisfies BuildingDetail
