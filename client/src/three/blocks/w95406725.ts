import type { BuildingDetail } from './types'
import { iron, stone } from './garretWindows'

// Cockerell Building, the former university library. Classical ashlar,
// a tall stone base and the west entrance on the bend of Trinity Lane.
// https://www.greatercambridgeplanning.org/media/1556/historic-core-appraisal-2016-trinity-lane.pdf
const ashlar = 'stone:#e6d9c5'
export default {
  id: 'w95406725',
  name: 'Gonville and Caius · Cockerell Building',
  view: [-96.12, -164.013, -89.09, -163.97, 5.568],
  wall: ashlar,
  facade(k, { w, h, x, z }) {
    if (x > -85 && z > -168) return false
    for (const y of [0.436, 1.148, 3.937, h - 1.984, h - 1.024, h - 0.681])
      k.box(0, y, 0.081, w, 0.159, 0.192, stone)
    k.box(0, h - 0.201, 0.203, w, 0.296, 0.487, ashlar)
    if (x < -86 && z < -161.45) return true
    if (w < 4) return false
    const count = Math.max(1, Math.round(w / 4.191))
    for (let i = 0; i < count; i++) {
      const u = w * ((i + 0.5) / count - 0.5)
      k.box(u - w / count / 2, 8.956, 0.158, 0.739, 9.878, 0.297, stone)
      for (const y of [4.331, 13.856]) k.box(u - w / count / 2, y, 0.231, 0.948, 0.441, 0.389, ashlar)
      for (const y of [2.422, 9.334]) {
        const height = y < 4 ? 1.943 : 6.416
        k.box(u, y, 0.088, 2.146, height + 0.351, 0.214, stone)
        k.box(u, y, 0.196, 1.676, height, 0.127, 'glass:#52595d')
        for (let j = -2; j <= 2; j++) k.box(u + 0.343 * j, y, 0.284, 0.044, height, 0.052, iron)
        const n = Math.ceil(height / 0.584)
        for (let j = 1; j < n; j++) k.box(u, y + height * (j / n - 0.5), 0.296, 1.731, 0.043, 0.059, iron)
        k.box(u, y - height / 2 - 0.05, 0.179, 2.217, 0.166, 0.361, ashlar)
      }
    }
    return true
  },
  extra(k) {
    k.at(-89.09, 0, -163.97, -1.516, () => {
      k.box(0, 1.814, 0.124, 2.341, 3.719, 0.311, '#46362a')
      for (const s of [-1, 1]) {
        k.box(s * 1.242, 2.022, 0.192, 0.315, 4.053, 0.425, ashlar)
        k.box(s * 0.545, 1.674, 0.307, 0.913, 2.689, 0.096, '#5c4635')
        k.box(s * 0.545, 1.694, 0.365, 0.745, 2.361, 0.047, '#382d21')
        k.rod(s * 0.171, 1.063, 0.431, s * 0.171, 1.528, 0.431, 0.023, 'metal:#a7884a')
      }
      k.box(0, 3.866, 0.326, 3.047, 0.246, 0.671, stone)
      k.box(0, 0.146, 0.355, 2.668, 0.233, 0.66, stone)
      for (const x of [-1.913, 1.913]) {
        k.box(x, 8.998, 0.172, 0.813, 9.989, 0.364, stone)
        k.box(x, 13.917, 0.223, 1.061, 0.453, 0.472, ashlar)
      }
      k.box(0, 9.287, 0.148, 2.661, 6.746, 0.286, stone)
      k.box(0, 9.323, 0.295, 2.143, 6.127, 0.127, 'glass:#494e52')
      for (let j = -2; j <= 2; j++) k.box(0.381 * j, 9.323, 0.373, 0.054, 6.153, 0.085, iron)
      for (let j = -4; j <= 4; j++) k.box(0, 9.323 + 0.658 * j, 0.396, 2.166, 0.052, 0.082, iron)
    })
  },
} satisfies BuildingDetail
