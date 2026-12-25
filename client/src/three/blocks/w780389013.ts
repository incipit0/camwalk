import {
  behind,
  foot,
  leadRoof,
  lowBlock,
  pavilion,
  postedWindows,
  along,
  stairDoor,
  groundAt,
} from '../regional/burrellsParts'
import type { Vec2 } from '../../geo'
import type { BuildingDetail } from './types'

// Staircase R at Burrell's Field, by MacCormac Jamieson Prichard, 1995. The sources are in
// burrellsParts.ts. The photograph of 10 November 2011 shows the side towards the crossing.
// Estimated: the windows of the low wing and the door.
const garden: [Vec2, Vec2] = [
  [-658.9, -308.5],
  [-650.8, -315.3],
]
const model: BuildingDetail = {
  id: 'w780389013',
  name: 'Burrell’s Field, staircase R',
  partOf: 'w133762415',
  view: [-673, -318.1, -668.5, -312.7, 4],
  eaves: 7.4,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, {
      at: [-663.1, -311.05],
      yaw: 0.694,
      sides: ['bay', 'stair', 'bay', 'bay'],
      base: 1.95,
      floors: 2,
      tower: 10.4,
    })
    const at = (s: number, t: number) => behind(...garden, s, t)
    lowBlock(k, site, [at(0, 0), at(10.6, 0), at(10.6, 4.75), at(0, 4.75)], 3.2, [3])
    along(k, ...garden, () => postedWindows(k, 1.2, 9.8, 4, foot(k, site) + 1.5, 2.7))
    along(k, at(10.6, 4.75), at(5, 4.75), () => stairDoor(k, 3.6, groundAt(k, site, at(7, 5.3)) + 0.08))
    leadRoof(k, [at(-0.2, -0.45), at(11.05, -0.45), at(11.05, 5.2), at(-0.2, 5.2)], 3.3)
    return true
  },
}
export default model
