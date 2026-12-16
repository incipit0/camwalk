import type { BuildingDetail } from './types'
import { leaded, fired, iron, stone, drain } from './garretWindows'

// Gatehouse. The original medieval doorway was reset in this red-brick range.
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=1
export default {
  id: 'w165737326',
  name: 'Trinity Hall · Gatehouse Building',
  view: [-199.89, -231.96, -195.16, -229.69, 3.089],
  wall: fired,
  extra(k) {
    k.at(-195.16, 0, -229.69, -2.525, () => {
      k.box(0, 1.26, 0.193, 2.522, 2.563, 0.166, 'wood:#40281f')
      for (let i = -7; i <= 7; i++) {
        const x = i * 0.164
        const h = 3.48 - 0.441 * x * x - 0.261 * Math.abs(x)
        k.box(x, h / 2, 0.245, 0.151, h, 0.122, i % 3 ? '#5b3b2b' : '#664734')
      }
      for (const s of [-1, 1]) {
        k.box(s * 1.379, 1.223, 0.248, 0.358, 2.501, 0.362, stone)
        for (let i = 0; i < 11; i++) {
          const p = i / 11,
            q = (i + 1) / 11
          k.rod(
            s * 1.359 * p,
            3.496 - 0.376 * p - 0.672 * p * p,
            0.246,
            s * 1.359 * q,
            3.496 - 0.376 * q - 0.672 * q * q,
            0.246,
            0.188,
            stone,
            8
          )
        }
        for (const y of [0.492, 1.915]) {
          k.box(s * 0.742, y, 0.331, 0.86, 0.063, 0.049, iron)
          k.ball(s * 0.271, y, 0.347, 0.053, 0.053, 0.023, iron)
          for (let i = 0; i < 5; i++)
            k.ball(s * (0.38 + 0.166 * i), y, 0.361, 0.018, 0.018, 0.013, 'metal:#867c63')
        }
        k.ball(s * 0.163, 1.036, 0.361, 0.064, 0.064, 0.053, 'metal:#b68a52')
        for (const y of [5.187, 8.244, 11.155]) leaded(k, s * 2.437, y, 2.379, 1.861, 4)
        drain(k, s * 4.187, 12.711)
      }
      for (const y of [3.831, 6.725, 9.639, 12.778]) k.box(0, y, 0.126, 9.284, 0.161, 0.332, stone)
      for (const y of [5.187, 8.244, 11.155]) leaded(k, 0, y, 1.633, 1.8, 3)
    })
  },
  facade(_k, { x, z }) {
    return x < -190 && z < -226
  },
} satisfies BuildingDetail
