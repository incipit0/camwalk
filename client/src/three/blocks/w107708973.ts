import { coreFrontage, streetThreshold } from '../coreFrontage'
import { buildingLevel } from '../foundations'
import type { BuildingDetail } from './types'

// Granta Place and the lane are the two warehouse walls, away from the
// arcaded college entrance. The falling lane exposes the basement. Keep
// the eaves and the upper lights level with the rest of the library.
// https://www.greatercambridgeplanning.org/media/s2poqswe/granta-place.pdf#page=1
const id = 'w107708973'
const iron = 'metal:#383734'
const head = 'brick:#c48869'
const sill = 'portland:#c9c3af'

export default {
  id,
  name: 'Ward Library service frontage',
  view: [-76.73, 343.22, -63.28, 344.89, 3.4],
  facade(k, face) {
    // Only the two returns at the north-west corner of PET029.
    const corner = ([x, z]: [number, number]) => Math.hypot(x + 67.12, z - 340.26) < 0.05
    const granta = corner(face.a)
    if (!granta && !corner(face.b)) return false
    const { w, h } = face
    const fit = coreFrontage(k, face, buildingLevel(id), undefined, 0, true)
    const base = fit?.plinth ?? 0
    k.box(0, (h + base) / 2, 0.013, w + 0.032, h - base, 0.058, 'stock:#ccbea5')
    k.box(0, h - 0.082, 0.058, w, 0.164, 0.118, 'stone:#938977')
    k.box(0, 0.45, 0.042, w, 0.072, 0.067, 'stock:#a6977f')
    // Rain staining beneath the projecting course and over the lower window heads.
    k.box(0, 0.377, 0.036, w, 0.074, 0.021, 'stock:#998975')

    function drain(u: number) {
      const low = fit?.outlet(u) ?? 0
      k.cyl(u, (h + low) / 2, 0.12, 0.053, 0.053, h - low, iron, 8)
      k.box(u, low + 0.7, 0.115, 0.176, 1.4, 0.164, 'metal:#89867e')
      k.box(u, h - 0.38, 0.127, 0.225, 0.256, 0.188, iron)
    }
    function light(u: number, y: number, width: number, height: number, finish: string) {
      k.box(u, y, 0.041, width + 0.083, height + 0.064, 0.045, '#4e4b41')
      k.box(u, y, 0.059, width, height, 0.057, finish)
      k.box(u, y + height / 2 + 0.112, 0.058, width + 0.24, 0.188, 0.082, head)
      k.box(u, y - height / 2 - 0.064, 0.081, width + 0.153, 0.103, 0.155, sill)
    }
    if (!granta) {
      // Small, barred basement lights close to the foot of the slope.
      if (fit) for (const d of [3.1, 6.18, 9.15, 11.95]) light(w / 2 - d, -0.822, 0.72, 0.734, 'grate:#645e51')
      for (const d of [7.6, 22.9, 41.3]) drain(w / 2 - d)
      return true
    }

    // Distances from the lane corner estimated from the council photo.
    const at = (d: number) => d - w / 2
    for (const d of [0.214, 7.51, 18.28, 29.1]) drain(at(d))
    if (fit) {
      for (const d of [2.18, 5.62, 12.74, 15.98, 20.29, 23.37]) light(at(d), -0.693, 1.62, 1.22, 'sash:#e7e2d6')
      for (const d of [9.45, 31.29]) {
        const u = at(d)
        const low = streetThreshold(k, id, face, u, 0.15) - 0.045
        k.box(u, (0.143 + low) / 2, 0.06, 1.45, 0.143 - low, 0.076, iron)
        k.box(u, 0.247, 0.058, 1.726, 0.185, 0.082, head)
        // Follow the sill rather than the eaves for the handle and kick plate.
        k.box(u, low + 0.122, 0.104, 1.394, 0.167, 0.015, 'metal:#494741')
        k.box(u + 0.56, low + 1.046, 0.119, 0.058, 0.264, 0.045, 'metal:#b3ad9b')
        if (d === 9.45) k.box(u, low + 1.59, 0.104, 0.233, 0.126, 0.015, '#dfd8c7')
      }
    }
    for (const d of [2.18, 9.45, 15.98, 20.29, 26.58, 31.29])
      light(at(d), 2.078, d === 9.45 ? 1.31 : 0.78, 1.78, 'sash:#f8f3ea')
    for (let j = 0; j < 10; j++) {
      const u = at(2.98 + j * 3.19)
      if (j === 6 || j === 5) continue
      light(u, h - 1.2, 0.647, 0.91, 'grate:#302f2c')
      for (let slat = -2; slat <= 2; slat++)
        k.box(u, h - 1.2 + 0.152 * slat, 0.093, 0.635, 0.047, 0.035, 'metal:#5e584e', 0.34)
    }
    // The projecting white oriel sits above one of the basement openings.
    const bay = at(23.37)
    k.box(bay, 2.81, 0.218, 2.79, 4.41, 0.446, '#dad2c1')
    for (const dx of [-0.86, 0, 0.86])
      for (const y of [1.76, 3.85]) k.box(bay + dx, y, 0.457, 0.718, 1.724, 0.058, 'sash:#faf6ef')
    for (const y of [0.61, 2.81, 5.04]) k.box(bay, y, 0.24, 3.028, 0.153, 0.544, sill)
    return true
  },
} satisfies BuildingDetail
