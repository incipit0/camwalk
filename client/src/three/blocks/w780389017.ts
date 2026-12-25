import type { Vec2 } from '../../geo'
import {
  along,
  behind,
  foot,
  groundAt,
  leadRoof,
  lowBlock,
  pavilion,
  postedWindows,
  stairDoor,
} from '../regional/burrellsParts'
import type { BuildingDetail } from './types'

// Staircase S at Burrell's Field, by MacCormac Jamieson Prichard, 1995. It mirrors R across
// the path. The sources are in burrellsParts.ts. Estimated: all details of its walls, which
// follow the other staircases, and the door.
const garden: [Vec2, Vec2] = [
  [-648.6, -317.1],
  [-640.5, -323.9],
]
const model: BuildingDetail = {
  id: 'w780389017',
  name: 'Burrell’s Field, staircase S',
  partOf: 'w133762415',
  view: [-636.5, -318, -640.5, -325, 4],
  eaves: 7.4,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, {
      at: [-642.3, -328.45],
      yaw: 0.694,
      sides: ['bay', 'bay', 'bay', 'stair'],
      base: 1.95,
      floors: 2,
      tower: 10.3,
    })
    const at = (s: number, t: number) => behind(...garden, s, t)
    lowBlock(k, site, [at(0, 0), at(10.6, 0), at(10.6, 4.8), at(0, 4.8)], 3.2, [1])
    along(k, ...garden, () => postedWindows(k, 0.8, 9.4, 4, foot(k, site) + 1.5, 2.7))
    along(k, at(10.6, 4.8), at(0, 4.8), () => stairDoor(k, 7.6, groundAt(k, site, at(3, 5.3)) + 0.08))
    leadRoof(k, [at(-0.45, -0.45), at(10.8, -0.45), at(10.8, 5.25), at(-0.45, 5.25)], 3.3)
    return true
  },
}
export default model
