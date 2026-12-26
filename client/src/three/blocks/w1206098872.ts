import { campusRoof } from './academicRange'
import { ashlar, brick, casement, elevation } from './hillsCollege'
import { ironLight } from './ironLights'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// Assembly hall of 1935, nine arches with a later door in the middle one.
// The three sides against r2201037 get only the high clerestory. The
// projection below it approximates the setback on the mapped footprint.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
const model: BuildingDetail = {
  id: 'w1206098872',
  name: 'Hills Road Sixth Form College (Assembly Hall)',
  partOf: 'r2201037',
  view: [1251.34, 1793.82, 1248.4, 1785.1, 4.94],
  wall: brick,
  roof: 'metal:#766e67',
  eaves: 10.2,
  roofRise: 0,
  facade: () => true,
  extra(k, { points: p }) {
    campusRoof(k, p, brick, 10.2, 11.1, 0.5)
    elevation(k, p, 0, (w) => {
      k.box(0, 3.683, 0.107, w, 7.605, 0.237, brick)
      k.box(0, 7.483, 0.107, w + 0.117, 0.144, 0.516, ashlar)
      for (let j = -4; j <= 4; j++) {
        const x = (j * w) / 9
        k.at(x, 0, 0.235, 0, () => {
          ironLight(k, 0, 0.91, 5.706, 1.683, 0.842)
          if (j === 0) k.at(0, 0, 0.111, 0, () => glazedEntrance(k, 1.738, 2.371, 'metal:#454444', true))
        })
      }
      for (let i = 0; i < 54; i++)
        k.box(w * ((i + 0.5) / 54 - 0.5), 7.119, 0.232, 0.168, 0.532, 0.184, 'brick:#a35643')
    })
    for (const edge of [0, 1, 2, 3])
      elevation(k, p, edge, (w) => {
        const n = edge % 2 ? 4 : 9
        k.box(0, 10.12, 0.036, w, 0.166, 0.215, ashlar)
        for (let i = 0; i < n; i++) casement(k, w * ((i + 0.5) / n - 0.5), 8.919, 1.588, 1.256, 3)
      })
  },
}
export default model
