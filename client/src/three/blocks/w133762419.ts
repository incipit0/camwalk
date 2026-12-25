import { lowBlock, pavilion } from '../regional/burrellsParts'
import type { BuildingDetail } from './types'

// Staircase L at Burrell's Field, by MacCormac Jamieson Prichard, 1995. The sources are in
// burrellsParts.ts. The photograph of October 2018 shows the side towards the crossing.
// Estimated: the stair on the west side and its door.
const model: BuildingDetail = {
  id: 'w133762419',
  name: 'Burrell’s Field, staircase L',
  partOf: 'w133762415',
  view: [-684, -306.5, -692.5, -301.5, 4],
  eaves: 7.4,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, {
      at: [-697.9, -299.1],
      yaw: -0.089,
      sides: ['bay', 'bay', 'bay', 'stair'],
      base: 1.95,
      floors: 2,
      tower: 10.4,
      out: 0.9,
      door: true,
    })
    lowBlock(
      k,
      site,
      [
        [-702.4, -296.3],
        [-703.6, -296.4],
        [-703.8, -294.3],
        [-702.6, -294.2],
      ],
      3
    )
    return true
  },
}
export default model
