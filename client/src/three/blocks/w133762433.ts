import type { Vec2 } from '../../geo'
import { along, foot, groundAt } from '../regional/burrellsParts'
import {
  archedPorch,
  archedWindow,
  brown,
  canted,
  curvedGable,
  dormer,
  hippedBody,
  leadwork,
  modillions,
  oval,
  red,
  rows,
  sash,
  stack,
} from '../regional/burrellsVillas'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Whewell House, 62 Grange Road, by Amian Champneys, 1907. Staircase W of Trinity College.
//   Street front, 24 April 2000: https://www.cambridge2000.com/cambridge2000/html/0004/P4240802.html
//   Staircase letters: https://www.trin.cam.ac.uk/download/burrell-s-field-map/
// The map gives the plan with its two garden bays. The 1 m lidar of December 2019 gives the
// heights and shows that the north end has one storey. Estimated: the garden side and that wing.
const street: [Vec2, Vec2] = [
  [-766.2, -384.6],
  [-769.1, -349.5],
]
const wing = 9.2,
  w = 26,
  d = 10.9,
  eaves = 6.1,
  ridge = 10.7
const small = { bars: 1, rows: 3, trim: red },
  wide = { bars: 2, rows: 3, trim: red }
const upper: Vec2 = [3.75, 1.65],
  lower: Vec2 = [0.95, 1.8]
const model: BuildingDetail = {
  id: 'w133762433',
  name: 'Whewell House',
  partOf: 'w133762415',
  view: [-779, -376, -768.2, -362, 4],
  eaves,
  roofRise: 0,
  mass(k, site) {
    const low = foot(k, site)
    along(k, ...street, () => {
      quad(k, 0, wing, low, 3.6, 0, brown)
      rows(k, 0.6, wing - 0.6, 3, [[1, 1.5]], 1.1, small)
      k.at(0, 0, -11.5, -Math.PI / 2, () => {
        quad(k, 0, 11.5, low, 3.6, 0, brown)
        rows(k, 1, 10.5, 3, [[1, 1.5]], 1.1, small)
      })
      k.at(wing, 0, -11.5, Math.PI, () => {
        quad(k, 0, wing, low, 3.6, 0, brown)
        rows(k, 0.6, wing - 0.6, 3, [[1, 1.5]], 1.1, small)
      })
      k.box(wing / 2 - 0.1, 3.68, -5.75, wing + 0.3, 0.2, 11.9, leadwork)
      k.at(wing, 0, 0, 0, () => {
        hippedBody(k, { w, d, low, eaves, ridge })
        modillions(k, w, eaves - 0.6)
        const at = (group: number) => w * (0.1 + 0.2 * group)
        for (const group of [0, 2, 4]) {
          for (const x of [-1.6, 1.6]) sash(k, at(group) + x, upper[0], 0.8, upper[1], small)
          sash(k, at(group), upper[0], 1.2, upper[1], wide)
        }
        for (const group of [0, 4])
          for (const x of [-1.3, 1.3]) sash(k, at(group) + x, lower[0], 0.95, lower[1], small)
        for (const group of [1, 3]) {
          const x = at(group)
          curvedGable(k, x, eaves - 0.05, 2.35, 1.95, 2.6)
          for (const side of [-1.5, 1.5]) {
            sash(k, x + side, 3.9, 0.75, 1.6, small)
            oval(k, x + side * 0.95, 1.85)
          }
          archedWindow(k, x, 2.75, 1.15, 3.85)
        }
        archedPorch(k, at(2) - 0.5, groundAt(k, site, [-769.5, -362.5]) + 0.12)
        sash(k, at(2) + 1.75, 1.1, 0.75, 1.5, small)
        dormer(k, w / 2, -0.7, eaves + 0.65, 3.3, 1.55, 2.4, { roof: leadwork, gable: true, bars: 5 })
        for (const x of [7.6, 19]) k.at(x, 0, -d / 2, 0, () => stack(k, 0, 0, ridge - 0.5, 12.3, brown, 3))
        // South end
        k.at(w, 0, 0, Math.PI / 2, () => {
          rows(k, 1, d - 1, 3, [lower, upper], 1.05, small)
          dormer(k, d / 2, -0.8, eaves + 0.6, 2, 1.5, 2.2, { roof: leadwork, gable: true, bars: 3 })
        })
        k.at(0, 0, -d, -Math.PI / 2, () => rows(k, 1, d - 1, 3, [[4.1, 1.4]], 1, small))
        // Garden side, from the south
        k.at(w, 0, -d, Math.PI, () => {
          for (const x of [8.2, 20.3])
            canted(
              k,
              x,
              low,
              5,
              1.7,
              5.7,
              [
                [0.8, 1.9],
                [3.6, 1.7],
              ],
              brown
            )
          rows(k, 0.6, 5.4, 2, [lower, upper], 1.1, small)
          rows(k, 11.2, 17.3, 3, [lower, upper], 1.1, small)
          rows(k, 23, 25.6, 1, [lower, upper], 1.1, small)
          for (const x of [3.2, 14.2, 23])
            dormer(k, x, -0.9, eaves + 0.6, 1.8, 1.4, 2.2, { roof: leadwork, bars: 2 })
        })
      })
    })
    return true
  },
}
export default model
