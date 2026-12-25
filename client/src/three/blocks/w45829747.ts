import { brick, flatRoof, plainSide, plant, prows, roof, slit, undercroft } from '../regional/charterHouse'
import { walls } from '../regional/placeParts'
import { panel } from '../regional/westCambridgeLabs'
import type { BuildingDetail } from './types'

// Charter House, 70 to 74 Hills Road, offices of the 1970s round a raised lawn.
// Outline: OpenStreetMap. Roof and plant room: Environment Agency 1 m lidar of
// 2022. Fronts: Geograph 5030108, 20 February 2016, and 974281, the Norwich
// Street entrance on 30 July 2008. The painted courses are blue-grey since 2018.
// Floor levels and the rear are estimates. Shops are left unnamed.
const dark = 'glass:#3c484d',
  grey = 'matte:#46515a'

const model: BuildingDetail = {
  id: 'w45829747',
  name: 'Charter House',
  view: [870.4, 884.6, 847.5, 868, 6],
  wall: brick,
  eaves: roof,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 5) return false
    const shop = { depth: 0.55, floor: 0.2 }
    walls(k, site, roof, ({ w }, base, i) => {
      if (i === 0) {
        prows(k, w, { from: 4.6, to: w, bays: 1 })
        undercroft(k, w, { from: 4.6, to: w, bays: 1, ...shop })
        // Three brick piers with slits between them, then one window to each floor
        k.box(2.3 - w / 2, (15 + base) / 2, -1.9, 4.6, 15 - base, 3.8, brick)
        for (const [x, top] of [
          [0.35, 15.2],
          [1.5, 15.5],
          [2.65, 15.8],
        ])
          k.box(x - w / 2, (top + base) / 2, 0.02, 0.66, top - base, 0.3, brick)
        for (const x of [0.92, 2.07]) slit(k, x - w / 2, 0.012, 4, 14.3)
        for (const y of [5.85, 9.15, 12.45]) {
          k.box(3.75 - w / 2, y, 0.02, 1.3, 1.8, 0.05, 'metal:#3b4245')
          panel(k, 3.75 - w / 2, y, 0.05, 1.18, 1.68, dark)
        }
        // Porch under a grey canopy
        k.box(1.8 - w / 2, 3.35, 0.65, 3.5, 0.7, 1.3, grey)
        k.box(1.8 - w / 2, 1.5, 0.02, 1.5, 2.9, 0.34, dark)
        k.box(1.8 - w / 2, 1.5, 0.2, 0.07, 2.9, 0.04, 'metal:#8d9292')
      } else if (i === 1) {
        prows(k, w, { from: 0, to: w, bays: 4, ends: [false, true] })
        undercroft(k, w, { from: 0, to: w, bays: 4, ...shop, trim: [0, 0.55] })
      } else if (i === 2) {
        prows(k, w, { from: 0, to: w, bays: 3, ends: [false, true] })
        undercroft(k, w, { from: 0, to: w, bays: 3, ...shop, trim: [0.55, 0] })
        // Red-framed doors to the shop
        const x = 8.5 - w / 2
        k.box(x, 1.35, -0.5, 1.9, 2.4, 0.08, 'enamel:#a8322e')
        for (const s of [-0.45, 0.45]) panel(k, x + s, 1.4, -0.45, 0.72, 2.1, dark)
      } else if (i === 3) plainSide(k, w, base, 12.35, w, 3)
      else plainSide(k, w, base, 0, w, 3)
    })
    flatRoof(k, site)
    plant(k, [818.2, 872], site.points[4], site.points[0], 7, 4, 17.6)
    return true
  },
}
export default model
