import { along } from '../regional/magdaleneVillage'
import { brick, front, roof, tile } from '../regional/honeyHill'
import type { BuildingDetail } from './types'

// The long range beside the churchyard. Its north-east gable is shown in
// a 2018 view from the corner of the lane. The other sides are estimates.
// https://www.geograph.org.uk/photo/5905378
export const eaves = 2.45,
  ridge = 5.4

const model: BuildingDetail = {
  id: 'w146626436',
  name: 'Honey Hill bungalows',
  view: [-245, -806.5, -254, -799.3, 2.6],
  wall: brick,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    // Four homes share the range, with their doors in two pairs.
    front(k, site, p[0], p[1], eaves, {
      windows: [1.4, 3.2, 7.5, 9.3, 11.9, 13.7, 18, 19.8],
      doors: [4.7, 6, 15.2, 16.5],
    })
    front(k, site, p[1], p[2], eaves, { windows: [5.1] })
    front(k, site, p[2], p[3], eaves, { windows: [1.5, 3.9, 6.8, 9.2, 11.8, 14.2, 17.1, 19.4] })
    front(k, site, p[3], p[0], eaves, { windows: [2.7] })
    roof(k, [p[0], p[1], p[2], p[3]], eaves, ridge, [5.3, 10.6, 15.9])
    // One light opens in the slope behind the north-east gable.
    const slope = Math.atan2(ridge - eaves, 3.81)
    const [x, z] = along(p[2], p[3], 2.1),
      yaw = Math.atan2(p[2][1] - p[3][1], p[3][0] - p[2][0])
    k.at(x, eaves, z, yaw, () => {
      const run = 2.35
      k.box(0, run * Math.tan(slope) + 0.05, -run, 0.72, 0.07, 1.05, '#4b4f51', slope)
      k.box(0, run * Math.tan(slope) + 0.08, -run, 0.6, 0.05, 0.92, 'glass:#8b9aa2', slope)
    })
    return true
  },
}
export default model
