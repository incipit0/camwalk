import { face, fronted } from '../regional/trumpingtonRowParts'
import { bronze, court, dark, even, part, ranks } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Back of the school's sports and learning building of 2017, over the roof of its hall. Sources as
// for w172029697. Measured: flat roof at 13.5 m from the Environment Agency 1 m height survey flown on
// 11 December 2019. Estimated: its windows, from https://cdcstudio.co.uk/projects/stephen-perse-foundation/
const model: BuildingDetail = {
  id: 'w172029695',
  name: 'Stephen Perse sports and learning building, south-west part',
  partOf: 'w172029694',
  view: [547.5, 757, 554, 754.5, 9],
  wall: court,
  roof: 'matte:#4d5052',
  eaves: 13.6,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 0, (ring) => {
      const [w, deep] = [ring[1][0], -(ring[2][1] + ring[3][1]) / 2]
      part(k, {
        at: [0, w, 0, deep],
        top: 13.6,
        wall: court,
        coping: bronze,
        roof: 'matte:#4d5052',
        front: (n) => ({
          holes: ranks(even(0.4, n - 0.4, 2), 2.4, [
            [0.3, 2.9],
            [8, 9.8],
            [10.9, 12.8],
          ]),
          look: { across: 3, frame: dark, glass: 'glass:#4a5962' },
        }),
        right: false,
        back: false,
        left: (n) => ({ holes: ranks([n / 2], 2.4, [[8, 9.8]]), look: { across: 3, frame: dark } }),
      })
      face(k, [w * 0.2, -deep * 0.5], [w * 0.8, -deep * 0.5], (n) =>
        k.box(n / 2, 14.2, 0, n, 1.2, 2.2, 'metal:#5b5f61')
      )
    })
    return true
  },
}
export default model
