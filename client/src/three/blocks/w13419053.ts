import type { BuildingDetail } from './types'
import { terrain } from '../kit'
import { innerCourt } from '../regional/emmanuelCourt'
import { groundFloor, leadRoof, queens, stairTower, stonework } from '../regional/emmanuelQueens'
import { gardenWalls } from '../regional/emmanuelWallWork'

// The Queen’s Building faces the inner court of Emmanuel College. Only its
// rounded street end can be seen from Emmanuel Street, over a clipped hedge.
// https://hopkins.co.uk/projects/education/queens-building-emmanuel-college-cambridge/
// https://www.geograph.org.uk/photo/711215
// https://www.geograph.org.uk/photo/5553483
const model: BuildingDetail = {
  id: 'w13419053',
  name: 'Queen’s Building, Emmanuel College',
  view: [428.5, -58, 437.4, -50.4, 5.6],
  wall: 'portland:#e0bd84',
  roof: 'metal:#8f9699',
  eaves: queens.top,
  roofRise: queens.ridge - queens.top,
  mass(k) {
    k.at(queens.centre[0], 0, queens.centre[1], queens.yaw, () => {
      stonework(k)
      leadRoof(k)
      groundFloor(k)
      stairTower(k)
    })
    innerCourt(k)
    if (k.scope === 'district') terrain(k, () => gardenWalls(k))
    return true
  },
}
export default model
