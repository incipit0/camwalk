import type { BuildingDetail } from './types'
import { yawOf, length } from '../streetPlan'
import { city } from '../../geo'

// The old brewery sits behind the tall, partly infilled wall of the slip.
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=1
const stock = 'stock:#baa887',
  cap = 'stone:#97876c'
export default {
  id: 'w166155989',
  name: 'Trinity College · Old Brewhouse',
  view: [-221.072, -219.215, -219.58, -224.75, 3.26],
  wall: 'stock:#bdac8f',
  roof: 'slate:#a09479',
  extra(k) {
    const border = city.walls.find((f) => f.id === 'w779386754')
    if (!border) return
    const points = border.points
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      const d = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(d / 2, 1.561, 0, d + 0.146, 3.123, 0.368, stock)
        k.box(d / 2, 0.202, 0, d + 0.14, 0.438, 0.426, 'stock:#9b9178')
        k.box(d / 2, 3.141, 0, d + 0.216, 0.101, 0.448, cap)
        if (i === 6 || i === 4) {
          const x = i === 6 ? 3.682 : 3.886
          k.box(x, 1.732, -0.206, 1.161, 1.587, 0.086, 'stock:#92836e')
          k.box(x, 1.719, -0.245, 1.015, 1.427, 0.086, 'stock:#a28f6c')
          k.box(x, 0.924, -0.234, 1.373, 0.155, 0.292, cap)
          k.box(x, 2.619, -0.228, 1.375, 0.213, 0.176, 'stock:#b49f7e')
        }
        if (i === 4)
          for (const x of [1.747, 9.683, 16.321]) {
            k.box(x, 1.598, -0.24, 0.541, 3.23, 0.292, stock)
            k.box(x, 3.198, -0.245, 0.629, 0.128, 0.415, cap)
          }
      })
    }
  },
  facade(k, { w, h }) {
    const count = Math.max(1, Math.round(w / 3.69))
    k.box(0, h - 0.119, 0.122, w + 0.152, 0.176, 0.339, 'wood:#554d40')
    for (let i = 0; i < count; i++) {
      const x = w * ((i + 0.5) / count - 0.5)
      k.box(x, h - 0.872, 0.073, 1.143, 1.201, 0.184, '#5f513e')
      k.box(x, h - 0.872, 0.171, 1.023, 1.099, 0.057, 'glass:#625d52')
      k.box(x, h - 0.872, 0.202, 0.082, 1.129, 0.043, '#514735')
      k.box(x, h - 1.473, 0.164, 1.236, 0.107, 0.171, cap)
    }
    return true
  },
} satisfies BuildingDetail
