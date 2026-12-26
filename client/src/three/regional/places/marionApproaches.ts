import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Marion Close (w4076080). At the flats and opposite the first driveways,
// the pavement turns away from the gates. Continue the existing openings
// across the verge, fitting their widths and finishes to the two studies.
// The strip lengths are estimated from the mapped street and front paths.
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // The three paths in w1032682155. The flats at w1421973108 face
    // the other two entrances across the close.
    pave(
      k,
      [
        [-981.805, -1581.437],
        [-982.64, -1580.377],
        [-983.999, -1581.448],
        [-983.119, -1582.471],
      ],
      -0.026,
      flags
    )
    yield
    // w166944066
    pave(
      k,
      [
        [-981.531, -1595.373],
        [-980.7, -1596.437],
        [-980.424, -1596.221],
        [-981.305, -1595.196],
      ],
      -0.026,
      flags
    )
    yield
    // w158294317
    pave(
      k,
      [
        [-967.961, -1611.583],
        [-967.327, -1612.357],
        [-966.864, -1611.978],
        [-967.517, -1611.219],
      ],
      -0.026,
      flags
    )
    yield
    // The side drives in w198204474 start with block paving at w158294322.
    pave(
      k,
      [
        [-952.987, -1629.51],
        [-951.037, -1631.831],
        [-950.328, -1631.194],
        [-952.305, -1628.897],
      ],
      -0.026,
      'herringbone:#b9a493'
    )
    yield
    // w158294354
    pave(
      k,
      [
        [-942.082, -1642.494],
        [-940.131, -1644.816],
        [-939.21, -1644.114],
        [-941.19, -1641.813],
      ],
      -0.026,
      'aggregate:#cdb892'
    )
    yield
    // w162141771
    pave(
      k,
      [
        [-931.604, -1654.967],
        [-929.655, -1657.287],
        [-928.607, -1656.435],
        [-930.584, -1654.138],
      ],
      -0.026,
      'asphalt:#e6dfd0'
    )
  },
} satisfies Place
