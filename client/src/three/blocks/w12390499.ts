import { paintHalls, paintRange } from '../regional/robinsonRanges'
import { paintStreet } from '../regional/robinsonStreet'
import type { BuildingDetail } from './types'

// Robinson College by Gillespie, Kidd & Coia, built in 1977-80 and listed
// Grade II* on 10 November 2022.
// https://historicengland.org.uk/listing/the-list/list-entry/1482703
// https://www.architectsjournal.co.uk/news/building-study-robinson-college-by-gillespie-kidd-and-coia
// https://www.robinson.cam.ac.uk/ (aerial view, seen in December 2026)
// The masses follow the lidar survey of December 2019, to about half a metre.
const model: BuildingDetail = {
  id: 'w12390499',
  name: 'Robinson College',
  aliases: ['Robinson College Library', 'Robinson College Chapel'],
  view: [-810.2, -36.6, -825.2, -57.6, 7],
  wall: 'brick:#e8cad0',
  eaves: 6,
  roofRise: 0,
  mass(k, site) {
    // The walls stand on the mapped corners. Another outline needs another plan.
    if (site.points.length !== 47) return false
    for (const _ of paintStreet(k)) continue
    paintHalls(k)
    for (const _ of paintRange(k)) continue
    return true
  },
}
export default model
