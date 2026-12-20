import { ashlar, honey, sash, weathered } from '../regional/emmanuelFront'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Southern return at Westmorland. The council plan locates the taller
// range, but the 2015 picture cuts it short. Openings are estimates.
// https://greatercambridgeplanning.org/media/l5ffwrjg/st-andrew-s-street.pdf#page=4
const model: BuildingDetail = {
  id: 'w161131043',
  name: 'Westmorland Building, Emmanuel College',
  view: [421.3, 65.5, 434.2, 64.05, 5.74],
  wall: honey,
  roof: 'slate:#939496',
  eaves: 11.341,
  roofRise: 2.391,
  facade(k, { a, w, h }) {
    if (!near(a, 431.7, 59.8)) return false
    k.box(0, 0.091, 0.012, w, 0.581, 0.154, weathered)
    for (const y of [0.436, 3.487, 7.231, h - 0.602, h - 0.065])
      k.box(0, y, 0.076, w + 0.077, 0.154, 0.247, ashlar)
    for (const x of [-3.11, 0, 3.11]) {
      sash(k, x, 0.695, 2.054)
      sash(k, x, 4.073, 2.381)
      sash(k, x, 7.928, 2.051)
    }
    return true
  },
}
export default model
