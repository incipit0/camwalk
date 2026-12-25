import { officeRange } from '../regional/greensRoadParts'
import type { BuildingDetail } from './types'

// Westbrook Centre, blocks 3 and 4, round the north court. Sources and
// estimates: regional/greensRoadParts.ts.
const eaves = 14.2
const model: BuildingDetail = {
  id: 'w26987568',
  name: 'Westbrook Centre Blocks 3 and 4',
  partOf: 'w26987569',
  view: [417.9, -1363.7, 426.55, -1366.1, 5],
  wall: 'brick:#c0835f',
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    officeRange(k, site, {
      eaves,
      ridge: 16.8,
      outer: [0, 9, 8, 7],
      inner: [2, 3, 4, 5],
      caps: [1, 6],
      doors: [
        [2, [444.8, -1366.4], 3.6],
        [4, [463.3, -1386.1], 3.6],
      ],
    })
    return true
  },
}
export default model
