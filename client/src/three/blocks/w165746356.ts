import { greenhouse } from '../regional/greenhouseHouse'
import type { BuildingDetail } from './types'

// Greenhouse Court C and D, Trinity Hall at Wychfield. RH Partnership, finished
// about 2007. Roof, pitches and vents: Environment Agency 1 m lidar, December 2019.
// Drive side: architect's photograph about 2008, and Goodhart and Gray,
// Storey's Way photographic survey, 6 April 2016. Stair and windows of D:
// National Garden Scheme garden photograph, undated. Doors to the drive:
// Trinity Hall visitor map, 2025.
// https://rhpartnership.co.uk/projects/wychfield-trinity-hall
// Estimated: the ground floor below the oak box, C to the court (after D), and
// the openings in both gables.
const model: BuildingDetail = {
  id: 'w165746356',
  name: 'Greenhouse Court, Trinity Hall',
  aliases: ["Porters' Lodge, Wychfield"],
  view: [-990.4, -1236.4, -977.2, -1244.4, 4],
  eaves: 6.1,
  mass(k, site) {
    if (site.points.length !== 4) return false
    greenhouse(k, site, {
      vents: [1.5, 11.5, 20.5],
      stairs: [6.05, 15.6],
      dormers: [
        [2.1, 2.2, 'half'],
        [8.9, 2.3, 'wide'],
        [11.7, 2.3, 'wide'],
        [18.8, 2.4, 'wide'],
      ],
      windows: [
        [1.9, 1.6, 'wide'],
        [8.2, 0.65, 'one'],
        [9.7, 0.65, 'one'],
        [11.8, 1.9, 'wide'],
        [18.6, 1.9, 'wide'],
      ],
      rooflights: [3, 9.2, 12.4, 18.6],
      oak: [
        [3.7, 1.6, 'half'],
        [8.8, 1.6, 'half'],
        [13.5, 1.6, 'wide'],
        [18.9, 1.6, 'half'],
      ],
      low: [
        [2.5, 1.6, 'half'],
        [8.8, 1.6, 'wide'],
        [13.3, 1.6, 'half'],
        [18.9, 1.6, 'half'],
      ],
      doors: [5.3, 16.2],
      attic: [2.5, 7.5, 12.5, 17.5],
    })
    return true
  },
}
export default model
