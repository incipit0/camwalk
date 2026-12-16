import type { BuildingDetail } from './types'
import { leaded, drain } from './garretWindows'
import { bicycle } from '../furniture'

// North Court. Brown brick walls with tall recessed openings facing the lane.
export default {
  id: 'w165737334',
  name: 'Trinity Hall · North Court',
  view: [-93.72, -231.404, -105.73, -231.68, 2.68],
  wall: 'stock:#ac835e',
  roof: 'slate:#af9280',
  facade(k, { w, h, x, z }) {
    if (x > -86 && z < -218 && w > 13) {
      for (const [u, angle] of [
        [0, 1.34],
        [1.936, 1.64],
        [4.106, 1.39],
      ]) {
        k.at(u, 0.035, 0.629, angle, () => bicycle(k, u > 2 ? '#703631' : '#383938', false))
      }
      k.box(0, 0.466, 0.089, w, 0.963, 0.181, 'rubble:#d6c8a8')
      k.box(0, 0.954, 0.101, w, 0.094, 0.238, 'stone:#c8b798')
      for (const y of [2.064, 5.236, 7.542])
        for (const u of [-4.946, -1.632, 1.632, 4.946])
          leaded(k, u, y, 1.794, y > 7 ? 1.175 : 1.811, 3, 'stone:#c6aa86')
      k.box(0, h - 0.053, 0.154, w, 0.213, 0.334, 'stone:#a59982')
      for (const u of [-6.308, 6.456]) drain(k, u, h)
      return true
    }
    if (w < 48 || z > -230) return false
    k.box(0, 0.516, 0.039, w, 1.042, 0.139, 'stock:#967658')
    k.box(0, 1.061, 0.088, w, 0.102, 0.222, 'stone:#b6a388')
    k.box(0, h - 0.338, 0.138, w, 0.182, 0.297, 'metal:#393431')
    k.box(0, h - 1.039, 0.123, w, 1.263, 0.156, 'glass:#373937')
    for (let i = 0; i < 14; i++) {
      const x = w * ((i + 0.5) / 14 - 0.5)
      k.box(x, h - 1.039, 0.22, 0.134, 1.273, 0.133, 'wood:#614932')
      k.box(x - 1.78, 3.511, 0.078, 0.347, 6.884, 0.269, 'stock:#bc9676')
      if (i % 4 === 1) drain(k, x - 1.497, h - 0.326)
      if (i % 3 !== 0) leaded(k, x, 4.035, 1.337, 2.668, 2, 'stock:#cda77b')
      else if (i === 3 || i === 9) leaded(k, x, 0.575, 1.246, 0.609, 3, 'stone:#9c8265')
    }
    return true
  },
} satisfies BuildingDetail
