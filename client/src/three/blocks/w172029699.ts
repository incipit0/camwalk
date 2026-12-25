import { face, fronted } from '../regional/trumpingtonRowParts'
import { bronzeStorey, court, part, steppedFront } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// East half of the front of the school's sports and learning building of 2017.
// Sources and measurements as for w172029697. The mapped outline has a notch against the older
// block beside it. The front runs straight on there, as seen from the street.
const model: BuildingDetail = {
  id: 'w172029699',
  name: 'Stephen Perse sports and learning building, east part',
  partOf: 'w172029694',
  view: [562.5, 731.5, 563.4, 739.7, 6],
  wall: court,
  roof: 'matte:#4d5052',
  eaves: 9.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    fronted(k, site, 4, (ring) => {
      const [w, deep] = [ring[5][0], -ring[0][1]]
      face(k, [0, 0], [w, 0], () =>
        steppedFront(k, w, [
          [0.2, 3.9, 11.4],
          [5, 8.4, 9.8],
          [9.6, w - 0.3, 10.6],
        ])
      )
      part(k, { at: [0, w, 0, deep], top: 9.4, wall: court, front: false, right: false, back: false })
      bronzeStorey(k, [0, w, 1.8, deep], 13.6, { back: false, right: false })
      k.box(w * 0.5, 14.3, -5.6, 6, 1.3, 2.4, 'metal:#5b5f61')
    })
    return true
  },
}
export default model
