import { greenLane } from '../regional/greenLaneParts'
import type { BuildingDetail } from './types'

// Green Lane, staircases E to J, Trinity Hall at Wychfield. It repeats the range
// across the garden. See ./w25775193.ts for the sources.
// Seen: the garden side from the gate in 2016 and 2026. Estimated: the side to
// Round Court, which follows the garden side of K to P and the lidar.
const model: BuildingDetail = {
  id: 'w25775191',
  name: 'Green Lane, staircases E to J, Trinity Hall',
  partOf: 'w25775193',
  view: [-945, -1160, -955, -1180, 5],
  eaves: 5.7,
  mass(k, site) {
    // One corner lies on the garden side, 0.4 m off a straight wall.
    if (site.points.length !== 5) return false
    greenLane(k, site, 'ej', 13.5, [1.7, 10.7, 21.2, 30.7, 41.2, 51.7])
    return true
  },
}
export default model
