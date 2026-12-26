import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Small stores on the Cheddars Lane service spurs. Estimate the limits and finishes of
// the shared yards from the 16 December 2026 map and the modelled entrances. The
// council’s 2010 assessment describes local workshops.
// https://democracy.cambridge.gov.uk/documents/s6693/Abbey.pdf#page=85
const asphalt = 'asphalt:#a6a29b'
const concrete = 'pavement:#bcb9af'
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // w697653709 at the head of w120447110. Narrow to a path beside the neighbouring shed.
    pave(
      k,
      [
        [1854.969, -948.245],
        [1859.983, -956.665],
        [1861.216, -955.931],
        [1858.683, -951.678],
        [1860.111, -949.326],
        [1860.001, -948.554],
        [1858.522, -946.129],
      ],
      -0.028,
      concrete
    )
    yield
    // The offset shutters on w697653710 and w697653711 turn out to w120447031.
    pave(
      k,
      [
        [1867.369, -947.136],
        [1868.135, -948.187],
        [1870.399, -946.523],
        [1873.471, -950.583],
        [1874.204, -950.172],
        [1878.388, -955.908],
        [1878.791, -956.369],
        [1882.943, -953.168],
        [1877.175, -945.258],
        [1873.502, -945.177],
        [1872.479, -945.217],
        [1869.882, -945.304],
      ],
      -0.028,
      asphalt
    )
    yield
    // The step at w697653708 meets the end of the same lane.
    pave(
      k,
      [
        [1874.962, -963.628],
        [1875.734, -964.65],
        [1877.074, -963.637],
        [1876.291, -962.6],
      ],
      -0.026,
      flags
    )
    yield
    // Double entrance on w697653712 facing Cheddars Lane w3875409.
    pave(
      k,
      [
        [1909.865, -952.301],
        [1904.97, -945.673],
        [1901.286, -948.394],
        [1897.216, -952.681],
        [1900.384, -957.626],
        [1906.181, -955.022],
      ],
      -0.029,
      concrete
    )
    yield
    // The drive of w697653713 turns past the rail at the timber-clad office. Keep the
    // office flags separate.
    pave(
      k,
      [
        [1917.284, -949.037],
        [1922.261, -955.704],
        [1922.801, -955.751],
        [1923.889, -957.209],
        [1928.049, -954.591],
        [1921.535, -945.864],
      ],
      -0.029,
      asphalt
    )
    yield
    pave(
      k,
      [
        [1918.962, -958.565],
        [1917.919, -959.324],
        [1918.726, -960.432],
        [1919.816, -959.737],
      ],
      -0.027,
      flags
    )
    yield
    // The side shutter of w508756437 opens to the service end of w120447029.
    pave(
      k,
      [
        [1972.207, -949.479],
        [1969.643, -946.527],
        [1964.785, -950.746],
        [1968.156, -952.997],
      ],
      -0.028,
      concrete
    )
  },
} satisfies Place
