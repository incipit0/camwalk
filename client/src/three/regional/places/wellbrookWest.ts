import type { Kit } from '../../kit'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { hedge, pave } from '../placeParts'
import { at, cars, screens } from './plans/wellbrookWest'
import ground from './wellbrookGround'

// William Collyn Community Centre. The operator lists on-site parking and
// a terrace opening onto the bowls green. Here the front part of the parking
// court fits between the mapped access (w1368848251) and the neighbouring
// houses. Bay positions, hedge breaks, cars and paving are estimates.
// https://williamcollyn.co.uk/facilities/ read 26 December 2026
// https://www.openstreetmap.org/way/1368848251
// Continue the granite channels, asphalt and block walks of the Wellbrook
// street study (Hugh Venables, 1 September 2012, and OSM surface tags).
// https://www.geograph.org.uk/photo/3154134

function court(k: Kit) {
  const rect = (u: number, U: number, v: number, V: number, y: number, finish: string) =>
    pave(k, [at(u, v), at(U, v), at(U, V), at(u, V)], y, finish)
  // Keep the return below the mapped lane. Alongside the hall a narrow
  // walk runs down to the service doors, separate from the turning space.
  rect(18.43, 20.5, 0.16, 31.2, -0.025, 'flags:#d0c9b9')
  rect(23.02, 34.54, 1.1, 30.2, -0.026, 'herringbone:#b6bcbe')
  rect(29.42, 34.54, 1.1, 30.2, -0.019, 'herringbone:#a79786')
  rect(34.54, 34.76, 1.1, 30.2, -0.019, 'setts:#bdb8b2')
  rect(34.76, 35.9, 1.1, 30.2, -0.024, 'aggregate:#77604c')
  // Two wider spaces by the street, then nine at regular intervals.
  for (const v of [1.19, 4.39, 7.59, 10.09, 12.59, 15.09, 17.59, 20.09, 22.59, 25.09, 27.59, 30.09])
    rect(29.51, 34.42, v - 0.049, v + 0.049, -0.012, 'marking:#dcd8c8')
  for (const line of screens) hedge(k, line, 1.23, 0.74, '#69834e')
  // Flags outside the three pairs of hall doors meet the bowls path.
  pave(k, [at(-2.58, 2.5), at(0.09, 2.5), at(0.09, 21.3), at(-2.56, 21.3)], -0.026, 'flags:#d8ccb7')
}

const place: Place = {
  ribbon: ground.ribbon,
  *paint(k) {
    court(k)
    yield
    const yaw = Math.atan2(-0.811534, -0.584305)
    for (const { v, paint, reverse } of cars)
      parkedCar(k, { centre: at(31.93, v), yaw: yaw + (reverse ? Math.PI : 0), paint, scale: 1, height: 0.982 })
  },
}
export default place
