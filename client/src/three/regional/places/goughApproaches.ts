import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Short asphalt aprons at four oblique drives. Estimated from the house
// studies and the December 2026 OSM line of the pavements. Tuck each
// patch under both the existing drive and the edge of the public walk.
// Extending the whole garden would also push the entrance into the road.
const asphalt = 'asphalt:#8f8c88'

export default {
  *paint(k) {
    // w176193817, the pair on the south of Wootton Way at the kink.
    pave(
      k,
      [
        [-1514.63, 299.63],
        [-1519.57, 298.34],
        [-1519.46, 298],
        [-1514.37, 298.84],
      ],
      -0.026,
      asphalt
    )
    yield

    // w176193833 and w176193851, on the north side of Gough Way.
    // The first apron follows the turn of footway w433457228. Both
    // stop at the edge of the paired drives, clear of the front paths.
    pave(
      k,
      [
        [-1450.71, 460.73],
        [-1445.81, 461.72],
        [-1446.08, 463.09],
        [-1451.01, 466.34],
        [-1451.89, 466.62],
      ],
      -0.026,
      asphalt
    )
    yield
    pave(
      k,
      [
        [-1430.6, 448.7],
        [-1425.88, 449.6],
        [-1425.9, 449.71],
        [-1431.25, 452.08],
      ],
      -0.026,
      asphalt
    )
    yield

    // w176195849, a narrow wedge against the outside of w433457234.
    pave(
      k,
      [
        [-1554.45, 476.72],
        [-1557.43, 476.31],
        [-1557.4, 476.13],
        [-1554.37, 476.09],
      ],
      -0.026,
      asphalt
    )
  },
} satisfies Place
