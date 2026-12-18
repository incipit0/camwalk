import type { BuildingDetail } from './types'
import { leaded, stone, iron } from './garretWindows'
import { bicycle } from '../furniture'

// Trinity Hall, Front Court entrance at the mapped centre door n1203884667.
// https://www.cambridge2000.com/cambridge2000/html/0009/P9052367.html
// https://www.greatercambridgeplanning.org/media/1556/historic-core-appraisal-2016-trinity-lane.pdf#page=5
const ashlar = 'stone:#eadbc0',
  rim = 'stone:#d3c0a0'
export default {
  id: 'w165737329',
  name: 'Trinity Hall · Front Court',
  view: [-82.235, -191.524, -88.19, -193.63, 2.9],
  wall: ashlar,
  facade(k, { x, z, yaw }) {
    return x > -91 && Math.sin(yaw) > 0.82 && z < -179
  },
  extra(k) {
    k.at(-88.19, 0, -193.63, 1.435, () => {
      for (const u of [-9.624, -7.731, 9.063, 10.979, 13.133])
        k.at(u, 0.032, 0.583, 1.58 + 0.18 * Math.sin(u), () => bicycle(k, u > 9 ? '#324659' : '#403b30', false))
      const mid = 2.937,
        w = 35.523
      // The lower courses stop at the pilasters on either side of the door.
      for (const y of [0.455, 1.006])
        for (const side of [-1, 1]) {
          const span = w / 2 + side * mid - 1.352
          k.box(side * (1.352 + span / 2), y, 0.148, span, 0.114, 0.354, rim)
        }
      for (const y of [3.788, 6.251, 10.427, 11.088, 12.375])
        k.box(mid, y, 0.148, w, y > 10 ? 0.192 : 0.114, 0.354, rim)
      for (const x of [-12.861, -5.484, 5.484, 13.783, 20.163]) {
        for (let i = 0; i < 18; i++) k.box(x, 0.37 + i * 0.696, 0.138, 0.82, 0.661, 0.314, ashlar)
      }
      for (const x of [-11.136, -7.873, -3.293, 3.293, 8.32, 11.192, 16.451, 18.916]) {
        k.box(x, 1.92, 0.068, 0.966, 1.76, 0.116, stone)
        k.box(x, 1.786, 0.136, 0.685, 1.391, 0.088, 'glass:#56554b')
        k.cyl(x, 2.468, 0.1, 0.346, 0.346, 0.156, 'glass:#56554b', 12, Math.PI / 2)
        for (let i = 0; i < 9; i++) {
          const a = ((i + 0.5) * Math.PI) / 9
          k.box(
            x + 0.413 * Math.cos(a),
            2.468 + 0.413 * Math.sin(a),
            0.132,
            0.117,
            0.13,
            0.124,
            ashlar,
            0,
            0,
            a
          )
        }
        for (const s of [-1, 1]) k.box(x + s * 0.405, 1.785, 0.157, 0.106, 1.365, 0.17, ashlar)
        k.box(x, 1.059, 0.202, 0.922, 0.106, 0.242, rim)
        for (const d of [-0.227, 0, 0.227]) k.rod(x + d, 1.117, 0.198, x + d, 2.617, 0.198, 0.019, iron)
        k.box(x, 1.583, 0.211, 0.691, 0.031, 0.041, iron)
        leaded(k, x, 5.028, 1.143, 1.871, 2, rim)
        leaded(k, x, 8.405, 1.254, 2.78, 2, rim)
      }
      // Pilaster and pendant lamp of the stone door surround.
      k.box(0, 1.1, 0.113, 2.285, 2.209, 0.199, '#32291e')
      k.cyl(0, 2.132, 0.133, 1.146, 1.146, 0.171, '#28221b', 24, Math.PI / 2)
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI) / 20,
          b = a + Math.PI / 20
        k.rod(
          1.253 * Math.cos(a),
          2.141 + 1.253 * Math.sin(a),
          0.379,
          1.253 * Math.cos(b),
          2.141 + 1.253 * Math.sin(b),
          0.379,
          0.14,
          rim
        )
      }
      for (const s of [-1, 1]) {
        k.box(s * 1.352, 1.122, 0.323, 0.363, 2.261, 0.413, stone)
        k.box(s * 1.489, 2.771, 0.421, 0.453, 1.427, 0.569, ashlar)
        for (const y of [0.263, 2.181, 3.519]) k.box(s * 1.392, y, 0.364, 0.592, 0.226, 0.71, rim)
        k.box(s * 1.019, 3.984, 0.327, 2.324, 0.178, 0.768, stone, 0, 0, -s * 0.323)
      }
      k.box(0, 3.561, 0.34, 4.126, 0.178, 0.789, ashlar)
      k.tri([-2.048, 3.597, 0.508], [2.048, 3.597, 0.508], [0, 4.288, 0.508], rim)
      k.rod(0, 4.277, 0.467, 0, 4.277, 1.093, 0.042, iron)
      k.cyl(0, 3.891, 1.053, 0.212, 0.161, 0.501, 'glass:#d3c6a7', 6)
      k.cyl(0, 4.207, 1.053, 0.062, 0.247, 0.174, iron, 6)
      k.cyl(0, 3.598, 1.053, 0.207, 0.062, 0.127, iron, 6)
      k.box(0, 0.081, 0.383, 2.72, 0.167, 0.759, stone)
      for (let i = -6; i <= 6; i++) {
        k.box(i * 0.17, 1.137, 0.223, 0.157, 2.079, 0.056, i % 2 ? '#443326' : '#3b2e23')
      }
      k.box(0, 2.238, 0.229, 2.258, 0.089, 0.082, iron)
    })
  },
} satisfies BuildingDetail
