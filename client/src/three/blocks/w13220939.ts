import { kennyRange } from '../regional/downingWest'
import type { BuildingDetail } from './types'

// North side of Kenny Court, Downing College, by Scott and Helbing, 1959 to 1962.
// Court front: Cambridge 2000 photo P6271559, 27 June 2000,
//   https://www.cambridge2000.com/cambridge2000/html/2000/P6271559.html
// Date and architects: https://www.dow.cam.ac.uk/about/downing-college-history/downing-college-timeline
// Parapet and crest of the roof: Environment Agency 1 m lidar. Storeys are scaled to it.
// Estimated: the side to the drive and both ends, in the pattern of the court front.
const bays = [2.7, 6.6, 10.5, 14.4, 18.3]

const model: BuildingDetail = {
  id: 'w13220939',
  name: 'Kenny Court, Downing College',
  view: [351.8, 378.4, 340.8, 355.35, 4.5],
  eaves: 9.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    kennyRange(
      k,
      site,
      [
        { bays, door: 10.5, pipes: [4.6, 16.4] },
        { bays: [3, 9.8], end: true },
        { bays: [2.3, 6.3, 10.3, 14.3, 18.3], pipes: [4.3, 16.3] },
        { bays: [3.1, 9.9], end: true },
      ],
      41
    )
    return true
  },
}
export default model
