import { face, fronted } from '../regional/trumpingtonRowParts'
import { bronzeStorey, court, part, steppedFront } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// West half of the front of the sports and learning building of the Stephen Perse Foundation,
// by Chadwick Dryer Clarke with LSI Architects, finished in 2017.
// https://cdcstudio.co.uk/projects/stephen-perse-foundation/ and
// https://www.lsiarchitects.co.uk/portfolio/stephen-perse-foundation/
// Seen: https://www.cambridge2000.com/cambridge2000/html/2018/P41314112m.html of 13 April 2018.
// Measured: 9 to 10 m at the street and 13.5 m behind, from the Environment Agency 1 m height survey
// flown on 11 December 2019. Estimated: widths and tops of the single brick blocks.
const model: BuildingDetail = {
  id: 'w172029697',
  name: 'Stephen Perse sports and learning building',
  partOf: 'w172029694',
  view: [550.9, 736.6, 552.45, 741.85, 6],
  wall: court,
  roof: 'matte:#4d5052',
  eaves: 9.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 2, (ring) => {
      const [w, deep] = [ring[3][0], -(ring[0][1] + ring[1][1]) / 2]
      face(k, [0, 0], [w, 0], () =>
        steppedFront(k, w, [
          [0.9, 4.5, 10.6],
          [6.2, w, 12],
        ])
      )
      part(k, { at: [0, w, 0, deep], top: 9.4, wall: court, front: false, left: false, back: false })
      bronzeStorey(k, [0, w, 1.8, deep], 13.6, { back: false, left: false })
    })
    return true
  },
}
export default model
