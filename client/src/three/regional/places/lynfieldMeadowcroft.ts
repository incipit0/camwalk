import { rigid } from '../../kit'
import type { Place } from '../placePainters'
import { pave, sheet } from '../placeParts'
import { court, pool, yaw } from './plans/lynfieldMeadowcroft'

// Meadowcroft, Lynfield Lane. The central reflecting pool is bounded by
// brick and stone coping. Size of the rectangle, paving and gravel walks
// estimated from the court and the garden photograph, page 3.
// https://alto3-alto-media.s3.amazonaws.com/Hc9BvD_P1m36BO2-QHtP1xHU5mI/SqgNf124z7v6SQ83kYcFM5BNnPE/Brochure/%5B0%5D/1JfKLgEtck6p1BznSdc1mg.pdf#page=3
const coping = 'stone:#c3b8a0'
const brick = 'brick:#99553f'
export default {
  *paint(k) {
    const { x, z, wide, deep, high } = pool
    const centre = court(x, z)
    rigid(k, k.ground(...centre), () =>
      k.at(centre[0], 0, centre[1], yaw, () => {
        const w = wide / 2,
          d = deep / 2
        for (const s of [-1, 1]) {
          k.box(0, 0.082, s * (d - 0.209), wide - 0.086, 0.532, 0.321, brick)
          k.box(s * (w - 0.209), 0.082, 0, 0.321, 0.532, deep - 0.74, brick)
          k.box(0, high - 0.047, s * (d - 0.21), wide, 0.094, 0.42, coping)
          k.box(s * (w - 0.21), high - 0.047, 0, 0.42, 0.094, deep - 0.84, coping)
        }
        sheet(
          k,
          [
            [-w + 0.34, 0.291, d - 0.34],
            [w - 0.34, 0.291, d - 0.34],
            [w - 0.34, 0.291, -d + 0.34],
            [-w + 0.34, 0.291, -d + 0.34],
          ],
          'water:#4d665e'
        )
      })
    )
    yield
    const flags = 'flags:#c5b9a4'
    const gravel = 'aggregate:#b7a389'
    function strip(l: number, r: number, a: number, b: number, tint: string) {
      pave(k, [court(l, a), court(r, a), court(r, b), court(l, b)], -0.023, tint)
    }
    strip(0, 19.01, 0, 2.252, flags)
    strip(0, 1.67, 2.252, 13.001, flags)
    strip(17.34, 19.01, 2.252, 13.001, flags)
    yield
    strip(1.67, 17.34, 2.252, 3.54, gravel)
    strip(1.67, 3.285, 3.54, 9.52, gravel)
    strip(15.743, 17.34, 3.54, 9.52, gravel)
    strip(1.67, 17.34, 9.52, 10.995, gravel)
  },
} satisfies Place
