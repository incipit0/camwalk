import type { BuildingDetail } from './types'
import { leaded, iron, drain } from './garretWindows'

// Four houses of the five-house New Buildings terrace. The third door
// (57) is blocked. Repeat the iron railings only in front of basement areas.
// https://www.cambridge2000.com/cambridge2000/html/2012/P81018767.html
// https://historicengland.org.uk/listing/the-list/list-entry/1332171
// https://www.trumpingtonstreetmedicalpractice.co.uk/contact
export default {
  id: 'w148880393',
  name: 'Corpus Christi · New Buildings',
  view: [4.55, 52.326, 11.58, 58.319, 4.11],
  wall: 'stock:#b9aa8f',
  facade(k, { w, x, h, yaw, z }) {
    if (x > 12 || Math.sin(yaw) > -0.91 || w < 5) return false
    const n = Math.round(w / 9.3),
      pitch = w / n,
      stone = 'portland:#decaab',
      gault = 'stock:#b5a68b'
    for (const y of [3.883, 7.011, h - 0.18]) k.box(0, y, 0.079, w, 0.106, 0.185, 'stone:#b49f7f')
    for (let i = 0; i < n; i++) {
      const u = pitch * (i + 0.5) - w / 2,
        door = u + pitch * 0.237,
        bay = u - pitch * 0.212
      drain(k, u + pitch * 0.459, h)
      k.box(bay, 3.489, 0.308, 3.418, 6.98, 0.616, gault)
      for (let j = 0; j < 2; j++) {
        k.at(bay, 0, 0.601, 0, () =>
          leaded(k, 0, j === 0 ? 2.364 : 5.489, 2.945, j === 0 ? 2.116 : 1.981, 4, stone)
        )
        for (const sy of [-1, 1])
          k.box(bay + sy * 1.65, j === 0 ? 2.364 : 5.489, 0.325, 0.137, 2.314, 0.734, stone)
      }
      k.box(bay, 6.991, 0.356, 3.677, 0.17, 0.78, stone)
      for (const v of [door, bay]) {
        leaded(k, v, h - 1.655, 1.921, 1.945, 3, stone)
        k.tri([v - 1.479, h - 0.062, 0.128], [v + 1.479, h - 0.062, 0.128], [v, h + 1.44, 0.128], gault)
        for (const s of [-1, 1]) k.rod(v, h + 1.439, 0.134, v + s * 1.457, h, 0.134, 0.094, stone)
      }
      leaded(k, door, 5.413, 1.987, 1.887, 3, stone)
      const blocked = z + door > 62 && z + door < 73
      k.box(door, 1.815, 0.051, 1.82, 3.139, 0.115, stone)
      if (!blocked) {
        k.box(door, 1.566, 0.121, 1.539, 2.555, 0.128, '#342b26')
        for (const s of [-1, 1]) {
          k.rod(door + s * 0.792, 2.745, 0.168, door, 3.181, 0.168, 0.088, stone)
          for (let j = 0; j < 2; j++)
            k.box(door + s * (0.179 + j * 0.359), 1.638, 0.184, 0.286, 2.154, 0.053, '#43352e')
        }
        for (let j = 0; j < 3; j++)
          k.box(door, 0.131 + 0.113 * j, 0.753 - 0.167 * j, 1.856, 0.219, 1.469 - 0.334 * j, 'stone:#9a8b77')
        // Distinguish the surgery from the other doors of the terrace.
        // The number is confirmed. The fittings and their positions are estimates.
        if (Math.abs(z + door - 78.15) < 0.5) {
          const brass = 'metal:#b4955e'
          k.box(door, 0.577, 0.216, 1.468, 0.193, 0.019, '#745c3c')
          k.box(door - 0.6, 1.505, 0.222, 0.099, 0.467, 0.024, brass)
          k.rod(door - 0.6, 1.351, 0.306, door - 0.6, 1.659, 0.306, 0.022, brass)
          for (const y of [1.36, 1.65]) k.box(door - 0.6, y, 0.268, 0.045, 0.039, 0.087, brass)
          k.box(door, 2.379, 0.216, 0.322, 0.189, 0.035, brass)
          k.sign(door, 2.379, 0.238, 0.291, 0.161, '56', '#282520', '#eadbb9', 0, {
            height: 0.89,
            border: false,
          })
        }
      } else leaded(k, door, 2.311, 1.391, 1.813, 2, stone)
      const low = u - pitch / 2,
        hi = blocked ? u + pitch / 2 : door - 1.017
      k.box((hi + low) / 2, 0.117, 1.119, hi - low, 0.23, 0.245, 'stone:#b5aa98')
      for (const y of [0.318, 1.082, 1.246]) k.box((low + hi) / 2, y, 1.119, hi - low, 0.042, 0.062, iron)
      for (let p = low + 0.053; p < hi; p += 0.17) {
        k.box(p, 0.779, 1.119, 0.022, 1.146, 0.025, iron)
        k.ball(p, 1.369, 1.119, 0.041, 0.07, 0.042, iron)
      }
    }
    return true
  },
} satisfies BuildingDetail
