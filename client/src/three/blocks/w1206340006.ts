import type { BuildingDetail } from './types'

// West approach to Fisher Square. This return meets the chapel on the
// south side of the pedestrian link, opposite the glazed retail units.
const door = '#332b27',
  stone = 'stone:#d2c2a7'
export default {
  id: 'w1206340006',
  name: 'Guildhall Place · Fisher House return',
  view: [171.73, -65.3, 172.881, -68.143, 2.49],
  wall: 'stock:#bf8d71',
  facade(k, { w, x, z, h }) {
    if (x > 174 || z < -69 || w < 10) return false
    k.box(0, 0.292, 0.034, w, 0.584, 0.081, 'brick:#a28272')
    k.box(0, 0.586, 0.08, w, 0.091, 0.167, stone)
    for (const x of [-3.79, 0, 3.79]) {
      for (let y = 1.053; y < h - 1.92; y += 3.28) {
        const entry = x === 3.79 && y < 2
        if (entry) {
          k.box(x, 1.46, 0.104, 2.472, 2.925, 0.21, door)
          for (const s of [-1, 1]) {
            k.box(x + s * 0.521, 1.198, 0.221, 0.972, 2.315, 0.063, '#534032')
            k.box(x + s * 0.521, 1.698, 0.256, 0.682, 0.987, 0.031, 'glass:#474844')
            k.box(x + s * 0.123, 1.11, 0.311, 0.033, 0.304, 0.081, 'metal:#988359')
            k.box(x + s * 1.193, 1.537, 0.186, 0.203, 3.08, 0.473, 'brick:#c39175')
          }
          k.box(x, 2.603, 0.182, 2.075, 0.414, 0.132, 'glass:#525351')
          k.box(x, 3.056, 0.216, 2.777, 0.179, 0.718, stone)
        } else {
          k.box(x, y + 0.845, 0.111, 1.64, 1.68, 0.099, 'glass:#556271')
          for (const s of [-1, 0, 1]) k.box(x + s * 0.819, y + 0.85, 0.179, 0.061, 1.702, 0.084, '#a7947d')
          k.box(x, y, 0.163, 1.99, 0.162, 0.313, stone)
          k.box(x, y + 1.683, 0.104, 1.91, 0.146, 0.223, stone)
        }
      }
    }
    return true
  },
} satisfies BuildingDetail
