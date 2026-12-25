import type { Vec2 } from '../../../geo'
import { terrain } from '../../kit'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import { bay, bollards, cars, hedges, lanes, rows, tarmac } from './plans/pantonNorthCarPark'

// Car park of the chemical laboratories on Panton Street. "The view across its car park in Panton Street is
// stark", New Town and Glisson Road Conservation Area Appraisal, Cambridge City Council, 2012.
// Seen: tarmac, white bays, posts and shrubs in
// https://www.cambridge2000.com/cambridge2000/html/0002/P2260203.html of 26 February 2000.
// Measured: the hedge of 2 to 3 m along the street, the trees and the shrubs before the laboratories, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
// Estimated: the bays along the mapped lanes, the cars and the openings at the ends of the lanes.
const line = 'marking:#e8e7e0',
  half = 0.05

const place: Place = {
  *paint(k) {
    // The tarmac of the mapped lanes, a little below their ribbons
    pave(k, tarmac, -0.032, 'asphalt:#c6c1b7')
    yield
    for (const [lane, side, start, count] of rows) {
      for (let i = 0; i <= count; i++) {
        const u = start + i * bay.wide,
          at = lanes[lane]
        pave(
          k,
          [
            at(u - half, side * bay.near),
            at(u + half, side * bay.near),
            at(u + half, side * bay.far),
            at(u - half, side * bay.far),
          ],
          -0.018,
          line
        )
      }
      yield
    }
    for (const run of hedges) {
      hedge(k, run, 2.2, 0.8, '#5b7b47')
      yield
    }
    terrain(k, () => {
      for (const [x, z] of bollards) k.cyl(x, 0.45, z, 0.06, 0.06, 1, 'matte:#26292a', 8)
    })
    for (const { centre, yaw, paint } of cars) {
      parkedCar(k, { centre, yaw, paint, scale: 1, height: 1 })
      yield
    }
    for (const [x, z, size] of [
      [498.7, 666.8, 1],
      [500, 669.8, 1.1],
      [501.2, 672.6, 0.9],
      [502.5, 675.5, 1.1],
      [510.4, 700.8, 1.7],
      [511.5, 704, 1.8],
      [512.7, 707.2, 1.6],
      [467.6, 664.4, 1.3],
    ] as [...Vec2, number][])
      shrub(k, x, z, size, '#55713f')
  },
}
export default place
