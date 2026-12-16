import type { BuildingDetail } from './types'
import { city, type Vec2 } from '../../geo'
import { length, yawOf } from '../streetPlan'
import { bicycle } from '../furniture'

// https://www.openstreetmap.org/way/147487987
// https://theedkins.co.uk/jo/walks/lahobson3b.jpg
// https://www.geograph.org.uk/photo/8024987
// No plane of roof returns in TL4555. Christ's cycle parking sits behind
// the stock brick boundary w147488083, which EastPaving already draws.
const rail = 'metal:#82827e'
const stands = Array.from({ length: 13 }, (_, i) => ({ x: 1.106 + i * 1.382, bike: i % 3 === 1 }))
const [origin, end] = city.buildings.find((f) => f.id === 'w147487987')!.points
const yaw = yawOf(origin, end)
export const cycleCourt = stands.flatMap(({ x, bike }) =>
  (bike ? [-0.54, 0, 0.54] : [-0.29, 0.29]).map((a) => {
    const z = 1.396 + a,
      u = x + (bike ? 0.091 : 0)
    const pos: Vec2 = [
      origin[0] + u * Math.cos(yaw) + z * Math.sin(yaw),
      origin[1] - u * Math.sin(yaw) + z * Math.cos(yaw),
    ]
    return { pos, h: bike ? 1.04 : 0.795, r: bike ? 0.29 : 0.14 }
  })
)
export default {
  id: 'w147487987',
  name: 'Christ’s College · Hobson Street cycle court',
  view: [277.08, -282.04, 282.76, -282.13, 2.48],
  extra(k, { points: [a, b] }) {
    const d = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      // Dark splash courses, lime pointing and individual worn copings.
      k.box(d / 2, 0.137, -0.174, d, 0.28, 0.044, 'stock:#71634e')
      k.box(d / 2, 0.298, -0.184, d, 0.055, 0.034, 'stone:#97846a')
      const courses = Math.round(d / 0.743)
      for (let i = 0; i < courses; i++) {
        const x = (d * (i + 0.5)) / courses
        k.box(x, 3.012, 0, d / courses - 0.013, 0.103, 0.425, i % 4 ? 'stone:#b4a892' : 'stone:#9c9382')
      }
      for (const [x, y, w] of [
        [1.15, 0.491, 1.53],
        [5.744, 0.341, 0.786],
        [8.182, 1.107, 1.015],
        [13.714, 0.549, 0.612],
        [14.633, 0.418, 1.43],
      ]) {
        for (let i = 0; i < 3; i++)
          k.box(x + 0.098 * (i % 2), y + i * 0.082, -0.178, w - 0.079 * i, 0.078, 0.018, 'stock:#8c7c63')
      }
      k.box(d / 2, -0.044, 1.907, d, 0.082, 3.406, 'asphalt:#98938a')
      // The court is private. Stand spacing and occupancy are estimates.
      for (const [i, { x, bike }] of stands.entries()) {
        k.at(x, 0, 1.396, 0, () => {
          for (const s of [-1, 1]) {
            k.rod(0, 0, 0.372 * s, 0, 0.697, 0.372 * s, 0.024, rail)
            k.rod(0, 0.697, 0.372 * s, 0, 0.776, 0.297 * s, 0.024, rail)
          }
          k.rod(0, 0.776, -0.297, 0, 0.776, 0.297, 0.024, rail)
          if (bike) k.at(0.162, 0, 0.076, 0.086, () => bicycle(k, i % 2 ? '#684334' : '#484945', false))
        })
      }
    })
  },
} satisfies BuildingDetail
