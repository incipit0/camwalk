import { greenhouse } from '../regional/greenhouseHouse'
import type { BuildingDetail } from './types'

// Greenhouse Court B with the Porters' Lodge of Wychfield. RH Partnership,
// finished about 2007. Roof and vents: Environment Agency 1 m lidar, December
// 2019. South gable, lodge window, oak box and dormers: Goodhart and Gray,
// Storey's Way photographic survey, 6 April 2016. Door to the drive: Trinity
// Hall visitor map, 2025.
// https://cambridgeppf.org/wp-content/uploads/2025/04/thestoreyswayphotographicsurveyapril2016-compressed.pdf
// Estimated: the court side, after C and D, and the north gable.
const model: BuildingDetail = {
  id: 'w1046969662',
  name: 'Greenhouse Court B, Trinity Hall',
  partOf: 'w165746356',
  view: [-999.3, -1219, -987.6, -1224.4, 4],
  eaves: 6.1,
  mass(k, site) {
    if (site.points.length !== 4) return false
    greenhouse(k, site, {
      vents: [0.7, 13.8],
      stairs: [10.44],
      dormers: [
        [2.2, 2.3, 'wide'],
        [6.1, 2.3, 'half'],
        [12.9, 2.2, 'half'],
      ],
      windows: [
        [2.2, 1.9, 'wide'],
        [5.9, 1.6, 'half'],
        [12.9, 1.6, 'half'],
      ],
      rooflights: [4.2, 6.9, 12.7],
      oak: [
        [2.5, 1.9, 'pair'],
        [6.2, 1.9, 'pair'],
        [9.3, 1.4, 'half'],
        [12.1, 1.4, 'half'],
      ],
      low: [
        [6.2, 1.8, 'pair'],
        [9.1, 1.4, 'half'],
        [13.2, 1.1, 'one'],
      ],
      doors: [11.1],
      attic: [3.5, 9],
      lodge: true,
    })
    return true
  },
}
export default model
