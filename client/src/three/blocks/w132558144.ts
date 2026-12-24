import type { BuildingDetail } from './types'
import { academicRange, campusRoof } from './academicRange'

// Short wing at the east end of w132558182. Leave the shared wall
// with w135449870 blank. The surface samples show a cross ridge here.
const eaves = 8.9,
  brick = 'brick:#bd8f78'
const model: BuildingDetail = {
  id: 'w132558144',
  name: 'Faculty of Classics (link wing)',
  partOf: 'w26987091',
  view: [-456.87, 402.08, -453.1, 384.14, 4.5],
  eaves,
  roofRise: 1.6,
  wall: brick,
  roof: 'metal:#aeaead',
  mass(k, site) {
    academicRange(k, site, {
      brick,
      height: eaves,
      storeys: 3,
      sides: [null, { bays: 4 }, { bays: 3, solid: [1], lights: 2 }, { bays: 4, lights: 4 }],
    })
    const [a, b, c, d] = site.points
    campusRoof(k, [d, a, b, c], brick, eaves, 10.5, 0.473)
    return true
  },
}
export default model
