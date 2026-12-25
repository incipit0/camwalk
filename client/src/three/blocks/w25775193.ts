import { greenLane } from '../regional/greenLaneParts'
import type { BuildingDetail } from './types'

// Green Lane, staircases K to P, Trinity Hall at Wychfield. RH Partnership,
// competition 2003, finished 2006 and 2007.
// Materials: planning report C/03/1349, 2004.
// Roof, ridge vents and the places of the bays: Environment Agency 1 m lidar,
// December 2019, moved to the map. It blurs the bays, so their depth is read
// from photographs. The report and the views below fix the finishes:
// garden side, 13 July 2018, https://www.geograph.org.uk/photo/5841124
// gate, 9 April 2026, https://www.geograph.org.uk/photo/8293021
// east side, 17 November 2007, https://www.geograph.org.uk/photo/614413
// Both ranges by Goodhart and Gray, Storey's Way photographic survey, 6 April 2016.
// Estimated: floor levels, windows beyond the first 20 m, the north gable, and
// the ground-floor doors, which stand where the mapped paths meet the walls.
const model: BuildingDetail = {
  id: 'w25775193',
  name: 'Green Lane, Trinity Hall',
  aliases: ['Wychfield', 'Green Lane K to P'],
  view: [-951, -1162, -934, -1172.5, 5],
  eaves: 5.7,
  mass(k, site) {
    if (site.points.length !== 4) return false
    greenLane(k, site, 'kp', 13.4, [0.75, 12, 22.5, 31.5, 43, 54.5])
    return true
  },
}
export default model
