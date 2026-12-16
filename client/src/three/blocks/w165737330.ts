import type { BuildingDetail } from './types'
import { spray } from './planting'
import { stone, leaded, iron } from './garretWindows'

// Return of Trinity Hall enclosing the corner opposite Senate House Passage.
const ashlar = 'stone:#e3d2b6'
export default {
  id: 'w165737330',
  name: 'Trinity Hall · Trinity Lane return',
  view: [-95.934, -168.875, -94.633, -173.077, 4.155],
  wall: ashlar,
  facade(k, { w, h, z, x }) {
    if (z < -179 || x < -104) return false
    k.box(0, 0.266, 0.082, w, 0.522, 0.221, stone)
    k.box(0, h - 0.161, 0.131, w, 0.247, 0.337, stone)
    if (w > 3.754) {
      for (const u of [-w / 3, 0, w / 3]) {
        for (const y of [2.433, 5.711]) leaded(k, u, y, 1.631, 2.282, 3)
        k.box(u, h + 0.53, -0.362, 1.641, 1.691, 0.973, ashlar)
        k.at(u, 0, 0.159, 0, () => leaded(k, 0, h + 0.645, 1.284, 1.168, 2))
        k.tri([u - 0.818, h + 1.354, 0.127], [u + 0.818, h + 1.354, 0.127], [u, h + 2.085, 0.127], stone)
        for (const s of [-1, 1])
          k.box(u + s * 0.443, h + 1.716, -0.427, 1.243, 0.102, 1.334, 'slate:#998e85', 0, 0, -s * 0.731)
        // Low beds at the return of the front court. The pedestrian route
        // remains in front of the stone edging.
        const width = w / 3
        k.box(u, 0.258, 0.487, width, 0.474, 0.802, 'stone:#b9ac95')
        k.box(u, 0.503, 0.49, width - 0.009, 0.081, 0.851, 'stone:#ded0b6')
        k.box(u, 0.55, 0.487, width - 0.014, 0.061, 0.719, '#514333')
        const n = Math.round(width / 0.235)
        for (let i = 0; i < n; i++) {
          const x = u + width * ((i + 0.5) / n - 0.5)
          const h = 0.32 + 0.182 * Math.cos(x * 4.816) + 0.12 * Math.sin(x * 1.72)
          k.ball(x, 0.639, 0.518, 0.272, 0.163 + h, 0.267, 'grass:#536839')
          spray(k, x, 0.653 + h, 0.627, 0.287)
          spray(k, x + 0.08, 0.624 + h * 0.62, 0.743, 0.213)
        }
        for (const y of [0.648, 1.227]) k.box(u, y, 0.862, width, 0.046, 0.041, iron)
        const bars = Math.ceil(width / 0.14)
        for (let j = 0; j < bars; j++) {
          const px = u + (j / bars - 0.5) * width
          k.box(px, 0.948, 0.862, 0.02, 0.82, 0.026, iron)
          k.cyl(px, 1.385, 0.862, 0.004, 0.039, 0.115, iron, 5)
        }
      }
      for (const y of [1.152, 3.769, 4.244, 7.335]) k.box(0, y, 0.144, w, 0.137, 0.247, stone)
    }
    return true
  },
  extra(k) {
    k.at(-93.23, 0, -174.122, 0.519, () => {
      k.cyl(0, 3.402, 0, 1.179, 0.296, 1.684, stone, 8)
      k.cyl(0, 5.942, 0, 1.156, 1.156, 3.516, ashlar, 8)
      for (const y of [4.219, 4.754, 7.305, 7.77]) k.cyl(0, y, 0, 1.206, 1.23, 0.14, stone, 8)
      for (let i = 0; i < 4; i++) {
        k.at(0, 0, 0, ((i - 0.5) * Math.PI) / 4, () => {
          k.box(0, 5.991, 1.079, 0.713, 2.168, 0.098, 'leaded:#737267')
          k.box(0, 6.082, 1.142, 0.04, 2.082, 0.066, stone)
          k.box(0, 6.589, 1.135, 0.756, 0.063, 0.091, stone)
          k.box(0.407, 5.976, 1.097, 0.092, 2.417, 0.121, ashlar)
          k.box(0, 4.491, 1.13, 0.651, 0.213, 0.05, iron)
        })
      }
      k.cyl(0, 8.517, 0, 0.136, 1.273, 1.489, 'slate:#958c76', 8)
    })
  },
} satisfies BuildingDetail
