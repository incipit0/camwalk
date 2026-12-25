import { foundationLevel } from '../foundations'
import { brick, flatRoof, paintFace } from '../regional/lasdunRange'
import type { BuildingDetail } from './types'

// North range of Fitzwilliam College, east half, Denys Lasdun, 1961 to 1966.
// Drive side: view of 8 April 2000 on cambridge2000.com and Geograph 6663649
// (24 September 2019). Roof level: 1 m lidar, December 2019. Doors, letters and
// the service passage: OpenStreetMap. The court side was not seen and follows the
// other ranges. Slot widths and band heights are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080653.html
// https://www.geograph.org.uk/photo/6663649
const top = 20.95

const model: BuildingDetail = {
  id: 'w155187229',
  name: 'North Range, Fitzwilliam College',
  partOf: 'r21032404',
  view: [-732.6, -1305.3, -737, -1296.2, 3.5],
  wall: brick,
  eaves: 8.2,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    paintFace(k, site, {
      line: [p[1], p[2]],
      top,
      seed: 1,
      doors: [
        [9.44, ''],
        [40.2, '|'],
      ],
      plinths: [
        [0.1, 8.2, 13.66],
        [11.6, 38.7, 13.33],
      ],
    })
    paintFace(k, site, {
      line: [p[3], p[0]],
      top,
      seed: 6,
      doors: [
        [2.15, '|'],
        [10.2, 'F'],
        [27.6, 'E'],
        [40.9, 'D'],
      ],
    })
    const roof = top - foundationLevel(site) - 0.2
    flatRoof(k, p, roof)
    for (const t of [0.2, 0.46, 0.75])
      k.at(-721.3 - t * 37.2, roof + 0.2, -1281.7 - t * 20.2, 2.648, () =>
        k.box(0, 0, 0, 1.3, 0.4, 0.9, 'metal:#a5a7a4')
      )
    return true
  },
}
export default model
