import type { Vec2 } from '../../geo'
import { along, foot, groundAt } from '../regional/burrellsParts'
import {
  archedPorch,
  bowDormer,
  brown,
  canted,
  dormer,
  hippedBody,
  leadwork,
  modillions,
  red,
  rows,
  sash,
  stack,
} from '../regional/burrellsVillas'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Silbury House, 60 Grange Road, by Amian Champneys, 1907. Staircase X of Trinity College.
//   Street front, 24 April 2000: https://www.cambridge2000.com/cambridge2000/html/0004/P4240801.html
//   Staircase letters: https://www.trin.cam.ac.uk/download/burrell-s-field-map/
// The map gives the plan with its two garden bays. The 1 m lidar of December 2019 gives the
// heights and shows that the north end has one storey. Estimated: the garden side and that wing.
const street: [Vec2, Vec2] = [
  [-768.3, -343.5],
  [-771.1, -315.4],
]
const wing = 5.2,
  w = 23,
  d = 10.3,
  eaves = 6,
  ridge = 10.5
const small = { bars: 1, rows: 3, trim: red },
  wide = { bars: 3, rows: 3, trim: red }
const upper: Vec2 = [3.7, 1.75],
  lower: Vec2 = [0.9, 1.85]
const model: BuildingDetail = {
  id: 'w133762446',
  name: 'Silbury House',
  partOf: 'w133762415',
  view: [-779, -340.5, -770, -326, 4],
  eaves,
  roofRise: 0,
  mass(k, site) {
    const low = foot(k, site)
    along(k, ...street, () => {
      quad(k, 0, wing, low, 3.8, 0, brown)
      rows(k, 0.5, wing - 0.5, 2, [[1, 1.5]], 1, small)
      k.at(0, 0, -10.4, -Math.PI / 2, () => {
        quad(k, 0, 10.4, low, 3.8, 0, brown)
        rows(k, 1, 9.4, 3, [[1, 1.5]], 1.1, small)
      })
      k.at(wing, 0, -10.4, Math.PI, () => {
        quad(k, 0, wing, low, 3.8, 0, brown)
        rows(k, 0.5, wing - 0.5, 1, [[1, 1.5]], 1.3, small)
      })
      k.box(wing / 2 - 0.1, 3.88, -5.2, wing + 0.3, 0.2, 10.8, leadwork)
      k.at(wing, 0, 0, 0, () => {
        hippedBody(k, { w, d, low, eaves, ridge })
        modillions(k, w, eaves - 0.62)
        const at = (group: number) => w * (0.1 + 0.2 * group)
        for (const group of [0, 4]) {
          for (const x of [-1.55, 1.55]) {
            sash(k, at(group) + x, upper[0], 0.6, upper[1], { ...small, rows: 4 })
            sash(k, at(group) + x, lower[0], 0.65, lower[1], { ...small, rows: 4 })
          }
          sash(k, at(group), upper[0], 1.25, upper[1] + 0.1, wide)
        }
        for (const group of [1, 3]) {
          const x = at(group)
          // Tall stair windows drop below their neighbours, under a red arch.
          sash(k, x, 2.95, 1.2, 2.05, wide)
          k.cyl(x, 5.05, 0.012, 0.85, 0.85, 0.03, red, 18, Math.PI / 2)
          for (const side of [-1.55, 1.55]) sash(k, x + side, 3.9, 0.55, 1.6, { ...small, rows: 4 })
          sash(k, x + (group === 1 ? -1.5 : 1.5), 1, 0.7, 1.4, small)
          bowDormer(k, x, -2, eaves + 0.6)
        }
        sash(k, at(2) - 0.75, 3.9, 1.5, 1.45, wide)
        sash(k, at(2) + 1.35, 3.9, 0.6, 1.45, small)
        archedPorch(k, at(2) - 0.2, groundAt(k, site, [-770.8, -326.6]) + 0.12, 3.2)
        for (const x of [4.6, 17.6])
          k.at(x, 0, -d / 2 - 0.6, 0, () => stack(k, 0, 0, ridge - 0.7, 12, brown, 3))
        k.at(w, 0, 0, Math.PI / 2, () => {
          rows(k, 1, d - 1, 3, [lower, upper], 1, small)
          dormer(k, d / 2, -0.8, eaves + 0.6, 2, 1.4, 2.2, { roof: leadwork, bars: 3 })
        })
        k.at(0, 0, -d, -Math.PI / 2, () => {
          rows(k, 1, d - 1, 3, [[4.2, 1.3]], 1, small)
          dormer(k, d / 2, -0.8, eaves + 0.6, 2.2, 1.4, 2.2, { roof: leadwork, bars: 3 })
        })
        k.at(w, 0, -d, Math.PI, () => {
          canted(
            k,
            6.5,
            low,
            4,
            1.15,
            5.6,
            [
              [0.8, 1.9],
              [3.6, 1.6],
            ],
            brown
          )
          canted(
            k,
            20.1,
            low,
            4.4,
            1.2,
            5.6,
            [
              [0.8, 1.9],
              [3.6, 1.6],
            ],
            brown
          )
          rows(k, 0.4, 4.2, 2, [lower, upper], 1, small)
          rows(k, 9, 17.4, 4, [lower, upper], 1.1, small)
          for (const x of [6.5, 13.2, 19])
            dormer(k, x, -0.9, eaves + 0.6, 1.8, 1.4, 2.2, { roof: leadwork, bars: 2 })
        })
      })
    })
    return true
  },
}
export default model
