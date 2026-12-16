import type { BuildingDetail } from './types'
import { drain, iron } from './garretWindows'
import { sixOverSix, fanDoor } from './gault'
import { yawOf } from '../streetPlan'

// Grade II, c.1800. Council inventory §5.6(x), April 2026 view facing west.
// https://www.greatercambridgeplanning.org/media/fe1ii40k/mill-lane-historic-environment-analysis.pdf#page=43
const dress = 'stone:#b4a487',
  stock = 'stock:#af9e7c'
export default {
  id: 'w1210815327',
  name: '1 Mill Lane',
  view: [26.1, 237.1, 26.64, 240.49, 3.17],
  wall: stock,
  roof: 'slate:#91887c',
  eaves: 10.75,
  facade(k, { a, b, w, x, z, yaw }) {
    if (!((Math.cos(yaw) < -0.8 && z < 244) || (Math.sin(yaw) > 0.8 && x > 35))) return false
    if (x > 35) {
      for (const u of [-1.29, 1.29]) {
        sixOverSix(k, u, 1.81, 1.211, 1.997)
        sixOverSix(k, u, 5.192, 1.217, 2.03)
        sixOverSix(k, u, 8.482, 1.217, 1.351)
      }
    }
    if (a[0] < 21 && b[0] < 22) drain(k, w / 2 - 0.1, 10.51)
    return true
  },
  extra(k, { points }) {
    // Carry the string course around the surveyed quadrant, including the
    // short facets that are too narrow for a full window bay.
    for (let i = 0; i < 9; i++) {
      const p = points[i],
        q = points[i + 1],
        d = Math.hypot(q[0] - p[0], q[1] - p[1])
      k.at(p[0], 0, p[1], yawOf(p, q), () => {
        for (const [y, h, z, m] of [
          [0.18, 0.36, 0.04, 'stock:#605849'],
          [3.467, 0.163, 0.055, dress],
          [10.272, 0.127, 0.128, dress],
          [10.667, 0.181, 0.086, dress],
        ] as const)
          k.box(d / 2, y, z, d + 0.035, h, z * 2 + 0.03, m)
      })
    }
    // The long front has separate survey vertices within the carriage bay.
    k.at(33.05, 0, 237.36, yawOf([33.05, 237.36], [20.27, 243.51]), () => {
      for (const x of [1.335, 4.103, 6.883, 9.701, 12.428]) {
        sixOverSix(k, x, 5.192, 1.184, 2.047)
        sixOverSix(k, x, 8.482, 1.186, 1.369)
      }
      for (const x of [1.335, 6.883]) sixOverSix(k, x, 1.81, 1.231, 2.018)
      fanDoor(k, 4.103, '#242f2b', 'stone:#83765e')
      drain(k, 8.475, 10.6)
      k.box(11.13, 1.647, 0.06, 3.584, 3.294, 0.149, iron)
      for (const s of [-1, 1]) {
        k.box(11.13 + s * 0.827, 1.559, 0.141, 1.571, 3.1, 0.077, '#282c26')
        for (const y of [0.497, 1.501, 2.56]) k.box(11.13 + s * 0.827, y, 0.187, 1.25, 0.821, 0.04, '#35372b')
      }
      k.box(11.13, 3.392, 0.131, 3.98, 0.253, 0.25, dress)
      k.rod(0.104, 3.726, 0.155, 13.95, 3.726, 0.154, 0.025, iron)
    })
  },
} satisfies BuildingDetail
