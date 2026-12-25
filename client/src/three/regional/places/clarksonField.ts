import { path } from '../adamsRoadParts'
import type { Place } from '../placePainters'
import { hedge, pave } from '../placeParts'
import { walls } from './plans/clarksonField'

// The gravel lane north of Adams Road beside the Old Field of Trinity College, and the drives of its two
// houses.
//
// Seen: the gravel court and the garage of the northern house, in the brochure of a letting (Gray and
// Toynbee, map data of 2024).
// Measured: the hedge of the field and the trees, height survey of 11 December 2019.
// Estimates: the hedges of the lane and the drive of the southern house.
const gravel = 'aggregate:#c2ad8a',
  under = -0.034

const place: Place = {
  *paint(k) {
    pave(
      k,
      [
        [-1024.4, -343.4],
        [-1026, -335.4],
        [-1049, -339.6],
        [-1051.6, -348.4],
        [-1037.6, -345.8],
      ],
      under,
      gravel
    )
    yield
    pave(
      k,
      [
        [-1022.4, -354.2],
        [-1023.6, -348],
        [-1031.2, -347.2],
        [-1029.8, -354.4],
      ],
      under,
      gravel
    )
    path(
      k,
      [
        [-1035.2, -293.6],
        [-1047.4, -292.4],
      ],
      6,
      under,
      gravel
    )
    yield
    for (const [, line, depth, height] of walls) {
      hedge(k, line, height, depth, '#6a9150')
      yield
    }
  },
}
export default place
