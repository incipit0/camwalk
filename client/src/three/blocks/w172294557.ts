import type { BuildingDetail } from './types'
import { yawOf } from '../streetPlan'

// 221 Hills Road. One destination for the gault villa and the south
// extension. See regional/streets/w4235906 for the envelope and glazing.
// The iron lettering and canopy dimensions, gable dressings and colours
// are estimates. The blue direction board in the grounds is not copied.
// https://www.cambridge2000.com/cambridge2000/html/2015/P61119167.html
// https://owarchitects.com/project/ef-language-school/
// https://www.britishcouncil.org/sites/default/files/ef_cambridge_supp_2026_pub.pdf#page=2
const school: BuildingDetail = {
  id: 'w172294557',
  name: 'EF Cambridge',
  view: [1462.4, 2143.1, 1480.7, 2133.4, 4.73],
  extra(k, { points }) {
    k.at(points[9][0], 0, points[9][1], yawOf(points[9], points[0]), () => {
      // String courses climb the two outer gables of the older house.
      for (const [x, w, top] of [
        [3.37, 6.94, 11.81],
        [18.51, 7.69, 12.26],
      ]) {
        const rise = top - 8.23,
          pitch = Math.atan2(rise, w / 2)
        for (const s of [-1, 1]) {
          k.box(
            x + (s * w) / 4,
            8.23 + rise / 2 - 0.262,
            0.112,
            Math.hypot(w / 2, rise),
            0.199,
            0.21,
            'stone:#d3c6a5',
            0,
            0,
            -s * pitch
          )
          k.box(x + s * (w / 2 - 0.203), 7.89, 0.066, 0.319, 0.799, 0.203, 'brick:#ad7957')
        }
        k.box(x, 7.968, 0.094, w, 0.141, 0.229, 'stone:#d9ceae')
        k.cyl(x, top + 0.162, -0.109, 0.024, 0.108, 0.516, '#8a483a', 8)
      }
    })
    // Entrance in the west end of the new wing. Keep clear of the
    // garden path and avoid posts in the circulation space.
    k.at(1482.1, 0, 2137.5, yawOf([1482.1, 2137.5], [1484.2, 2151.1]), () => {
      const u = 2.294
      k.box(u, 3.093, 0.813, 4.229, 0.128, 1.776, 'metal:#454849')
      k.box(u, 2.963, 1.677, 4.289, 0.432, 0.141, 'enamel:#2b5080')
      k.sign(u, 2.955, 1.759, 3.072, 0.287, 'EF Cambridge', 'transparent', '#f2f3ee', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
      })
      for (const s of [-1, 1]) k.box(u + s * 1.862, 1.497, 0.14, 0.139, 3.026, 0.251, 'metal:#4e5152')
    })
  },
}
export default school
