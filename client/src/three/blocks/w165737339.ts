import type { BuildingDetail } from './types'
import { iron, leaded, stone, drain } from './garretWindows'

// Waterhouse's 1873 Flemish stepped gables opposite the library.
// https://www.colourmydays.com/travel/trinity-lane-and-senate-house-passage-cambridge/
const ashlar = 'stone:#e5cfaa'
export default {
  id: 'w165737339',
  name: 'Trinity Hall · Waterhouse Building',
  view: [-96.34, -163.641, -103.411, -167.613, 5.376],
  wall: ashlar,
  roof: 'slate:#a9a5a0',
  facade(k, { w, h, x, yaw }) {
    if (x < -106 || Math.sin(yaw) < 0.8 || w < 3.5) return false
    for (const y of [0.325, 3.646, 7.49, h - 0.183]) {
      k.box(0, y, 0.098, w, 0.228, 0.243, stone)
      k.box(0, y + 0.138, 0.139, w, 0.061, 0.336, 'stone:#beae93')
    }
    const count = w > 8 ? 3 : 1
    for (let i = 0; i < count; i++) {
      const u = w * ((i + 0.5) / count - 0.5)
      for (const y of [1.914, 5.372, 9.515]) {
        if (i === 1 && y < 3) continue
        leaded(k, u, y, 1.844, 2.451, 3, ashlar)
        k.box(u, y + 1.443, 0.162, 2.177, 0.122, 0.266, stone)
      }
      if (i !== 1)
        for (let j = 0; j < 6; j++) {
          const span = w / count - 0.471 * j
          k.box(u, h + j * 0.423, 0.179, span, 0.444, 0.433, ashlar)
          k.box(u, h + j * 0.423 + 0.199, 0.223, span + 0.169, 0.089, 0.542, stone)
        }
    }
    drain(k, w / 2 - 0.167, h)
    if (count === 3) {
      k.box(0, 1.121, 0.181, 1.832, 2.242, 0.164, '#372a20')
      k.cyl(0, 2.11, 0.184, 0.918, 0.918, 0.173, '#372a20', 20, Math.PI / 2)
      for (const s of [-1, 1]) {
        k.box(s * 1.071, 1.125, 0.252, 0.286, 2.318, 0.32, stone)
        k.box(s * 1.349, 2.051, 0.384, 0.193, 0.41, 0.316, iron)
      }
      for (let i = 0; i < 15; i++) {
        const a = (i * Math.PI) / 15,
          b = a + Math.PI / 15
        k.rod(
          Math.cos(a) * 1.049,
          2.122 + Math.sin(a),
          0.267,
          Math.cos(b) * 1.049,
          2.122 + Math.sin(b),
          0.267,
          0.134,
          stone
        )
      }
      for (let i = -5; i <= 5; i++) k.box(i * 0.153, 1.363, 0.28, 0.025, 2.37, 0.041, iron)
      k.box(0, 0.105, 0.288, 2.461, 0.152, 0.643, stone)
    }
    return true
  },
} satisfies BuildingDetail
