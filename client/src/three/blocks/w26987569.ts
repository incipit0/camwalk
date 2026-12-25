import { officeRange } from '../regional/greensRoadParts'
import type { BuildingDetail } from './types'

// Westbrook Centre, blocks 1 and 2, with the main entrance in the pointed south
// end. Sources and estimates: regional/greensRoadParts.ts.
const eaves = 13.6
const model: BuildingDetail = {
  id: 'w26987569',
  name: 'Westbrook Centre',
  view: [456.2, -1308.6, 458.6, -1317.25, 5],
  wall: 'brick:#c0835f',
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    officeRange(k, site, {
      eaves,
      ridge: 16.4,
      outer: [1, 2, 3],
      inner: [7, 6, 5],
      caps: [0, 4],
      doors: [
        [7, [452.4, -1323], 6.4],
        [0, [458.6, -1317.3], 6.4],
        [5, [479, -1367], 3.6],
      ],
      sign: 0,
    })
    return true
  },
}
export default model
