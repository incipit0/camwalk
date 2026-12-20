import type { BuildingDetail } from './types'
import { sash } from './trumpingtonSashes'
import { iron, stone } from './garretWindows'
import { buildingLevel } from '../foundations'
import { walkHeight } from '../walkHeight'
import { length, yawOf } from '../streetPlan'
import type { Vec2 } from '../../geo'

// Bishop's Hostel, with the gap to the 19th-century addition visible through
// its wrought iron fence, and the relocated Nevile's Gate at the dogleg.
// https://www.geograph.org.uk/photo/7790585
// https://www.greatercambridgeplanning.org/media/1556/historic-core-appraisal-2016-trinity-lane.pdf#page=2
const id = 'w166155937'
const brick = 'brick:#c8a88d'
export default {
  id,
  name: 'Trinity College · Bishop’s Hostel, Trinity Lane',
  view: [-78.1, -249.13, -81.266, -253.46, 3.816],
  wall: brick,
  roof: 'slate:#b99d8b',
  facade(k, { w, h, x }) {
    if (w < 16 || x < -84) return false
    for (const y of [0.35, 3.932, 7.739]) k.box(0, y, 0.049, w, 0.168, 0.202, stone)
    k.box(0, h - 0.105, 0.155, w + 0.225, 0.235, 0.37, 'stone:#eadab9')
    for (const u of [-6.434, -3.482, 3.482, 6.434]) {
      sash(k, u, 2.226, 1.096, 1.914)
      sash(k, u, 5.889, 1.058, 1.823)
    }
    return true
  },
  extra(k) {
    // Each free-standing screen has its own floor on the slope of Trinity Lane.
    // Keep the coping level and bed the masonry below the lower end.
    const floor = ([x, z]: Vec2, clearance = 0) =>
      k.scope === 'district' ? walkHeight(x, z) + clearance - buildingLevel(id) : 0
    const foot = k.scope === 'district' ? 0.16 : 0
    const a: Vec2 = [-82.09, -238.4],
      b: Vec2 = [-81.89, -244.69]
    const w = length(a, b)
    k.at(a[0], floor(a), a[1], yawOf(a, b), () => {
      k.box(w / 2, 0.322 - foot / 2, 0, w, 0.661 + foot, 0.369, brick)
      k.box(w / 2, 0.681, 0, w, 0.089, 0.407, stone)
      for (const y of [0.849, 2.368, 2.574]) k.box(w / 2, y, 0, w, 0.034, 0.059, iron)
      for (let i = 0; i <= 42; i++) {
        const u = (i * w) / 42
        k.cyl(u, 1.69, 0, 0.015, 0.015, 1.924, iron, 5)
        k.cyl(u, 2.69, 0, 0.002, 0.031, 0.101, iron, 5)
      }
    })
    // The decorated gate is not a public route. Keep its oak leaves closed.
    const gate: Vec2 = [-80.27, -266.12]
    k.at(gate[0], floor(gate, 0.045), gate[1], 1.512, () => {
      k.box(0, 1.964 - foot / 2, 0.068, 8.46, 3.937 + foot, 0.421, stone)
      k.box(0, 2.725 - foot / 2, 0.17, 5.524, 5.447 + foot, 0.638, stone)
      for (let i = 0; i <= 24; i++) {
        const x = (i - 12) * 0.14
        const h = 3.107 + Math.sqrt(Math.max(0, 1.792 ** 2 - x * x))
        k.box(x, h / 2, 0.496, 0.136, h, 0.092, i % 3 ? '#483a31' : '#4d4032')
        if (i)
          k.rod(
            x - 0.14,
            3.106 + Math.sqrt(Math.max(0, 1.792 ** 2 - (x - 0.14) ** 2)),
            0.533,
            x,
            h,
            0.533,
            0.131,
            'stone:#c6ae87'
          )
      }
      for (const y of [0.359, 3.031]) k.box(0, y, 0.569, 3.429, 0.079, 0.059, iron)
      for (const s of [-1, 1]) {
        k.box(s * 2.369, 2.587 - foot / 2, 0.532, 0.47, 5.224 + foot, 0.473, stone)
        for (const y of [0.347, 1.381, 3.053, 5.136])
          k.box(s * 2.369, y, 0.57, 0.604, 0.164, 0.598, 'stone:#c7b18b')
        k.box(s * 2.702, 5.67, 0.34, 0.526, 0.386, 0.563, stone)
        k.cyl(s * 2.702, 6.138, 0.341, 0.026, 0.241, 0.561, 'stone:#b49f79', 6)
      }
      k.box(0, 5.359, 0.428, 6.26, 0.213, 0.759, stone)
      k.box(0, 5.819, 0.249, 2.996, 0.847, 0.556, 'stone:#aa9778')
      k.cyl(0, 6.212, 0.418, 0.898, 0.898, 0.31, stone, 12, Math.PI / 2)
      k.cyl(0, 6.241, 0.596, 0.593, 0.593, 0.145, 'metal:#c6a053', 8, Math.PI / 2)
      for (const s of [-1, 1]) k.rod(0.906 * s, 5.868, 0.647, 0.412 * s, 6.562, 0.633, 0.117, 'stone:#bdab8a')
    })
  },
} satisfies BuildingDetail
