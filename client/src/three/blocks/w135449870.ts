import type { BuildingDetail } from './types'
import { academicRange } from './academicRange'
import { length, yawOf } from '../streetPlan'

// The higher return over the east block is nearly level in the surface
// raster. Estimate a recessed roof over three storeys. No street door.
const eaves = 9.1,
  brick = 'brick:#b48369'
const model: BuildingDetail = {
  id: 'w135449870',
  name: 'Faculty of Classics (east wing)',
  partOf: 'w26987091',
  view: [-440.19, 401.49, -437.22, 388.1, 4.6],
  eaves,
  roofRise: 1.2,
  wall: brick,
  roof: 'metal:#aba9a4',
  mass(k, site) {
    academicRange(k, site, {
      brick,
      height: eaves,
      storeys: 3,
      sides: [{ bays: 3 }, { bays: 5, solid: [2] }, { bays: 3 }, { bays: 5, solid: [1, 2, 3] }],
    })
    const [a, b, c] = site.points
    const w = length(a, b),
      d = length(b, c)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, eaves, -d / 2, w + 0.112, 0.14, d + 0.132, 'metal:#aaa8a1')
      k.box(0, 9.61, -d / 2, w - 1.38, 1.04, d - 1.49, 'metal:#6e6b65')
      k.box(0, 10.201, -d / 2, w - 1.11, 0.182, d - 1.24, 'metal:#aba9a4')
    })
    return true
  },
}
export default model
