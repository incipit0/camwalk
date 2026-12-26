import {
  boards,
  brick,
  felt,
  frame,
  glass,
  level,
  light,
  pane,
  plane,
  red,
  steel,
} from '../regional/girtonGreen'
import { sheet, threshold, walls } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Girton Green entrance link between the round pavilion and the south-west
// range. Follow the two mapped paths to opposite sides of this low building.
// https://www.openstreetmap.org/way/1369726243
// https://www.abbeyfieldliving.org.uk/independent-living/girton-green-in-cambridge-at-cb3-0gq/
// Finishes follow the ranges and garden studies of the 2012 and 2021-24
// views. EA survey fit 3 to 4.2 m. The lantern shape, canopies, glazing and
// exact door widths are estimates. Keep the entrance walks free of columns.

const model: BuildingDetail = {
  id: 'w1369726243',
  name: 'Girton Green, entrance link',
  partOf: 'w375554327',
  view: [-1927.55, -2931.3, -1912.5, -2948.6, 2],
  eaves: 3,
  roofRise: 1.2,
  mass(k, site) {
    if (site.points.length !== 8) return false
    walls(k, site, 3.1, (face, base, i) => {
      const { w, h } = face
      pane(k, 0, (h + base) / 2, 0, w, h - base, brick)
      if (i === 1 || (i >= 4 && i <= 6)) return
      pane(k, 0, (0.23 + base) / 2, 0.008, w, 0.23 - base, red)
      pane(k, 0, 2.87, 0.014, w, 0.44, boards)
      k.box(0, 3.09, 0, w + 0.08, 0.17, 0.36, frame)
      if (i === 0) {
        for (const x of [-1.8, 1.8]) light(k, x, 0.53, 2.88, 2.1, 3, [0.76])
        return
      }
      if (i === 2) {
        light(k, 0, 0.64, 2.82, 2, 3, [0.75])
        return
      }
      const front = i === 7
      const x = (front ? 10.3 : 3.49) - w / 2
      const at = threshold(k, site, face, x)
      const sill = Math.max(0.04, at + 0.035)
      k.box(x, (base + sill) / 2, 0.13, 2.92, sill - base, 0.38, frame)
      light(k, x, sill, 2.69, 2.64 - sill, 4, [0.8], false)
      for (const s of [-1, 1]) {
        k.rod(x + s * 0.137, 0.86, 0.13, x + s * 0.137, 1.41, 0.13, 0.022, steel, 6)
        for (const y of [0.9, 1.37]) k.box(x + s * 0.137, y, 0.09, 0.045, 0.045, 0.09, steel)
        k.rod(x + s * 1.08, 3.07, 0.08, x + s * 1.08, 2.77, 0.99, 0.025, steel, 6)
      }
      k.box(x, 2.765, 0.56, 3.21, 0.08, 1.21, glass)
      k.box(x, 2.76, 1.17, 3.22, 0.12, 0.09, frame)
      const row = front ? [1.62, 4.47, 7.32] : [6.92, 10.29, 13.66]
      for (const u of row) light(k, u - w / 2, 0.53, front ? 2.54 : 2.84, 2.1, 3, [0.76])
      if (!front) {
        light(k, 0.96 - w / 2, 1.1, 1.33, 1.53, 2, [0.69])
        light(k, 17.03 - w / 2, 0.53, 1.62, 2.1, 2, [0.76])
      }
    })
    level(k, site.points, 3.1, felt)
    // Low glazed ridge along the length of the link. The kerb sits inside
    // the two re-entrant plan corners and below the pavilion's overhang.
    const p = site.points[7]
    k.at(p[0], 0, p[1], yawOf(p, site.points[0]), () => {
      k.box(6, 3.24, -5.92, 8.74, 0.31, 4.54, frame)
      for (const s of [-1, 1]) {
        const z = -5.92 + 2.25 * s
        plane(
          k,
          [
            [1.64, 3.39, z],
            [10.36, 3.39, z],
            [10.36, 4.2, -5.92],
            [1.64, 4.2, -5.92],
          ],
          glass
        )
        for (let i = 0; i <= 8; i++) {
          const x = 1.64 + i * 1.09
          k.rod(x, 3.39, z, x, 4.2, -5.92, 0.05, frame, 5)
        }
        const x = 6 + s * 4.36
        sheet(
          k,
          [
            [x, 3.39, z],
            [x, 3.39, -5.92 - 2.25 * s],
            [x, 4.2, -5.92],
          ],
          boards
        )
      }
      k.box(6, 4.2, -5.92, 8.79, 0.095, 0.12, frame)
    })
    return true
  },
}
export default model
