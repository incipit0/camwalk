import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Cheddars Lane workshops. The April 2014 East Area Committee report places vehicle
// yards and a car wash here. Use the service spurs and door lines on the 16 December
// 2026 map to estimate the extent of the concrete and asphalt.
// https://democracy.cambridge.gov.uk/documents/s23910/131864FUL%20-%20Report.pdf#page=1
const concrete = 'pavement:#bcb9af'

export default {
  *paint(k) {
    // w137328975, the three shutters and the two doors facing into the bend of w120447047.
    pave(
      k,
      [
        [1932.109, -987.187],
        [1923.164, -974.45],
        [1919.469, -977.045],
        [1918.904, -978.346],
        [1920.707, -981.087],
        [1922.534, -983.984],
        [1922.012, -984.338],
        [1926.691, -990.999],
      ],
      -0.027,
      concrete
    )
    yield
    // A separate bay on the return to the same spur.
    pave(
      k,
      [
        [1919.829, -990.242],
        [1917.601, -987.069],
        [1913.625, -989.568],
        [1916.007, -992.959],
      ],
      -0.027,
      concrete
    )
    yield
    // The end shutter opens onto the corner of Cheddars Lane and w120447086.
    pave(
      k,
      [
        [1929.583, -969.401],
        [1934.812, -965.71],
        [1936.19, -964.645],
        [1933.624, -961.34],
        [1926.847, -965.524],
      ],
      -0.027,
      concrete
    )
    yield
    // A splayed entrance for w697653705 at the end of w120447076.
    pave(
      k,
      [
        [1905.287, -1008.949],
        [1910.297, -1005.314],
        [1909.707, -1000.43],
        [1909.219, -999.759],
        [1906.55, -1001.733],
        [1903.47, -1004.708],
        [1903.343, -1006.27],
      ],
      -0.029,
      'asphalt:#a6a29b'
    )
    yield
    // Return from the shutter at w697653707 into the narrow gap to the side door of
    // w697653706. Stop at w120447121 and w120447076.
    pave(
      k,
      [
        [1892.247, -996.465],
        [1893.347, -995.672],
        [1892.236, -994.131],
        [1896.705, -990.909],
        [1897.917, -989.973],
        [1896.7, -988.336],
        [1892.695, -991.393],
        [1892.255, -990.808],
        [1890.161, -992.347],
        [1889.986, -993.422],
      ],
      -0.028,
      concrete
    )
  },
} satisfies Place
