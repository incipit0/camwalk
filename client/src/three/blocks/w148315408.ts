import { blocksOf, doors, library } from '../regional/churchillCollegeCentre'
import { blades, blank, brick, felt, shell, within } from '../regional/churchillCollegeParts'
import type { BuildingDetail } from './types'

// Churchill Archives Centre and Jock Colville Hall, by Sheppard Robson, opened in 1973.
// Concrete blades between broad posts, the gap by the entrance and the blank brick above:
// Geograph 3038006, 10 July 2012, and "Wolfson Hall, Bracken Library And Bevin Rooms",
// undated, both on Wikimedia Commons.
// Heights: Environment Agency 1 m lidar, December 2019.
// Estimated: the south side, and the doors in the gap.
const id = 'w148315408'
const model: BuildingDetail = {
  id,
  name: 'Churchill Archives Centre and Jock Colville Hall',
  aliases: ['Churchill Archives Centre'],
  view: [-1001, -926, -1016, -931, 3],
  wall: brick,
  roof: felt,
  eaves: 7.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    shell(k, site, library, blocksOf(id), (wall, base) =>
      wall.look === 'blades' && wall.w > 4 ? blades(k, wall, base) : blank(k, wall, base)
    )
    // Doors at the back of the gap between the two parts
    within(k, library, () => k.at(16.36, 0, -13.8, Math.PI / 2, () => doors(k, 0, 0.05, 1.3, 2.2)))
    return true
  },
}
export default model
