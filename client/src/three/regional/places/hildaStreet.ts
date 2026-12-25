import { yawOf } from '../../streetPlan'
import { coat } from '../homeFinish'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { alongParts, gardenWall, pave, shrub } from '../placeParts'
import * as plan from './plans/hildaStreet'

// The churchyard of St Luke's along Victoria Road and the forecourt of the workshop
// in the former boys school beside it.
//
// Seen, all at https://www.geograph.org.uk/photo/ :
// 6663713 and 6663714 (September 2019): the gault wall, the gate between two piers, the
//   notice board, and small trees over dense shrubs.
// 5121594 (April 2016): iron railings round the corner of Stretten Avenue.
// 6663716 (September 2019) and 8438876 (October 2026): gravel, parked cars, the low wall and the clipped bushes.
// Mapped: the path from the gate, the edge of the grass and all buildings.
// Estimates: the exact line of the railings and the walls, within about a metre, the kinds
// of tree, and the place of each shrub. The notices are left blank.
const brick = coat('gault:#a3916d').tint
const iron = 'metal:#2f3331',
  oak = 'matte:#6b4a33'
const leaves = ['#56733f', '#7f8d4a', '#486a3c']

const place: Place = {
  *paint(k) {
    pave(k, plan.forecourt, 0.004, 'asphalt:#d2c2a0')
    yield
    for (const line of plan.churchWall) {
      gardenWall(k, line, 1.05, brick)
      yield
    }
    gardenWall(k, plan.lowWall, 0.75, brick, brick)
    yield
    for (const [x, z] of plan.piers)
      k.at(x, k.ground(x, z), z, -0.23, () => {
        k.box(0, 0.8, 0, 0.5, 2, 0.5, brick)
        k.box(0, 1.85, 0, 0.6, 0.12, 0.6, 'stone:#c9c0b0')
      })
    const [a, b] = plan.leaf
    k.at(a[0], k.ground(...a), a[1], yawOf(a, b), () => {
      for (const y of [0.15, 1, 1.45]) k.box(0.8, y, 0, 1.6, 0.05, 0.035, iron)
      for (let i = 0; i <= 11; i++) k.box(0.02 + i * 0.142, 0.85, 0, 0.02, 1.55, 0.02, iron)
    })
    yield
    yield* alongParts(k, plan.rail, 2.2, (size) => {
      for (const y of [0.16, 1.12]) k.box(0, y, 0, size, 0.045, 0.03, iron)
      const n = Math.round(size / 0.15)
      for (let i = 1; i < n; i++) k.box((i / n - 0.5) * size, 0.66, 0, 0.018, 1.26, 0.018, iron)
      k.box(-size / 2, 0.64, 0, 0.05, 1.38, 0.05, iron)
    })
    const [x, z] = plan.board
    k.at(x, k.ground(x, z), z, -0.23, () => {
      for (const u of [-0.46, 0.46]) k.box(u, 0.9, 0, 0.08, 1.9, 0.08, oak)
      k.box(0, 1.35, 0, 0.86, 0.85, 0.06, '#d9d3b8')
      k.box(0, 1.83, 0, 1.04, 0.07, 0.14, oak)
    })
    yield
    for (const [at, size, tint] of plan.shrubs) {
      shrub(k, ...at, size, leaves[tint])
      yield
    }
    for (const at of plan.bushes) {
      shrub(k, ...at, 1.5, leaves[2])
      yield
    }
    for (const [i, [centre, paint]] of plan.cars.entries()) {
      // Noses to the west, as in the photograph.
      parkedCar(k, {
        way: 'w386808585',
        segment: i,
        centre,
        yaw: plan.across - Math.PI / 2,
        paint,
        scale: 1,
        height: 1,
      })
      yield
    }
  },
}
export default place
