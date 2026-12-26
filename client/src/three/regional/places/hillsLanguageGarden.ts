import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'

// The 2015 view has gravel at the new entrance. The extent of the bed
// and the grouping of low shrubs either side of the approach are estimates.
// https://www.cambridge2000.com/cambridge2000/html/2015/P61119167.html
const place: Place = {
  *paint(k) {
    pave(
      k,
      [
        [1478.15, 2142.05],
        [1482.53, 2141.37],
        [1483.3, 2146.34],
        [1478.92, 2147.02],
      ],
      -0.028,
      'aggregate:#cebfa8'
    )
    yield
    for (const [x, z, h] of [
      [1479.12, 2142.81, 0.63],
      [1479.44, 2144.08, 1.07],
      [1480.36, 2145.4, 0.72],
      [1481.07, 2145.7, 0.52],
      [1477.28, 2136.31, 0.66],
      [1474.32, 2135.72, 0.79],
      [1473.18, 2135.1, 1.03],
      [1472.1, 2135.26, 0.71],
    ]) {
      shrub(k, x, z, h, h > 0.8 ? '#4e713e' : '#809057')
      yield
    }
  },
}
export default place
