import { kennyRange } from '../regional/downingWest'
import type { BuildingDetail } from './types'

// West side of Kenny Court, Downing College, by Scott and Helbing, 1959 to 1962.
// Storeys, windows, cornice and roof match the north side, ./w13220939.ts, which
// lists the sources. Door: the mapped path to it. Parapet and roof: Environment
// Agency 1 m lidar. Estimated: the spacing of the bays on every side.
const bays = [0, 1, 2, 3, 4, 5].map((i) => 2.4 + i * 3.6)

const model: BuildingDetail = {
  id: 'w13220926',
  name: 'Kenny Court West, Downing College',
  partOf: 'w13220939',
  view: [349.6, 382.6, 332.8, 371.35, 4.5],
  eaves: 9.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    kennyRange(
      k,
      site,
      [
        { bays: [2.4, 5.9, 9.4], door: 5.9, end: true },
        { bays, pipes: [4.2, 18.6] },
        { bays: [2.8, 9.4], end: true },
        { bays, pipes: [4.2, 18.6] },
      ],
      61
    )
    return true
  },
}
export default model
