import { leaded } from './garretWindows'
import { battlements, brick, dress, shade } from './queensLane'
import type { BuildingDetail } from './types'

// Walnut Tree Court, east range of 1617–19. The third floor dates to
// c. 1780 and the crenellation to 1823. Flues rise between paired lights.
// https://www.greatercambridgeplanning.org/media/hovnqyd5/queen-s-land-and-king-s-lane.pdf#page=2
// https://theedkins.co.uk/jo/walks/laqueensb.jpg
export default {
  id: 'w148215565',
  name: 'Queens’ College Walnut Tree Court',
  view: [-81.55, 136.4, -89.57, 139.04, 4.5],
  eaves: 10.1,
  wall: brick,
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < 0.94 || w < 30) return false
    battlements(k, 0, w, h + 0.218, -0.081)
    k.box(0, h - 0.184, 0.036, w, 0.136, 0.187, dress)
    k.box(0, 0.524, 0.036, w, 0.16, 0.181, shade)

    // Measured along the wall from the projecting stair. First returns
    // pick out the stacks. Widths and their division into shafts are estimates.
    for (const [d, cap] of [
      [4.24, 13.685],
      [12.4, 13.66],
      [19.61, 12.874],
    ]) {
      const x = d - w / 2
      k.box(x, 6.164, 0.197, 1.394, 12.428, 0.439, brick)
      k.box(x, 11.374, -0.384, 1.394, 2.008, 0.765, brick)
      for (const y of [1.028, 7.228, 10.274, 12.336]) k.box(x, y, 0.206, 1.5, 0.115, 0.49, shade)
      for (const j of [-1, 0, 1]) {
        k.box(x + j * 0.448, (cap + 12.261) / 2, -0.115, 0.356, cap - 12.403, 0.602, 'brick:#aa7661')
        k.box(x + j * 0.448, cap - 0.072, -0.115, 0.411, 0.144, 0.679, 'brick:#b78d79')
      }
    }
    for (const d of [1.65, 6.851, 9.883, 14.759, 17.244, 22.235, 25.835, 29.894]) {
      const x = d - w / 2
      for (const y of [1.674, 4.784, 8.337]) {
        leaded(k, x, y, 1.459, y > 8 ? 1.22 : 1.683, 2, dress)
        k.box(x, y + (y > 8 ? 0.792 : 1.026), 0.11, 1.857, 0.092, 0.232, shade)
      }
    }
    return true
  },
} satisfies BuildingDetail
