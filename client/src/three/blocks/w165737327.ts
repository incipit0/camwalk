import type { BuildingDetail } from './types'
import { iron } from './garretWindows'

// Jerwood Library. Projecting oak bays on a brick plinth at the river edge.
// https://www.cambridge2000.com/cambridge2000/html/0007/P7211825.html
const oak = '#a8a18f',
  warm = 'brick:#e3af87'
export default {
  id: 'w165737327',
  name: 'Trinity Hall · Jerwood Library',
  view: [-239.82, -207.33, -228.5, -210.91, 5.1],
  wall: warm,
  roof: 'slate:#a88e77',
  facade(k, { w, h, x, z }) {
    const river = x < -230
    if (!river && (x > -225 || z > -208)) return false
    const width = Math.min(w - 0.383, 6.85)
    k.box(0, 0.215, 0.048, w, 0.451, 0.16, 'stone:#b1a999')
    for (const s of [-1, 1]) k.box(s * width * 0.265, 1.668, 0.043, 0.514, 1.096, 0.133, 'glass:#31352e')
    k.box(0, 6.463, 0.171, width, 6.413, 0.434, oak)
    for (const y of [4.397, 7.344, 9.278]) {
      const height = y > 9 ? 1.047 : 1.749
      k.box(0, y, 0.426, width - 0.1, height, 0.162, 'glass:#526263')
      for (let i = 0; i < 7; i++)
        k.box((width - 0.067) * (i / 6 - 0.5), y, 0.522, 0.093, height + 0.061, 0.138, oak)
      k.box(0, y - height / 2 - 0.073, 0.483, width + 0.063, 0.12, 0.269, iron)
    }
    k.box(0, h - 0.21, 0.214, w, 0.125, 0.581, iron)
    return true
  },
} satisfies BuildingDetail
