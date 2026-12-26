import type { BuildingDetail } from './types'
import { yawOf } from '../streetPlan'

// Morley Memorial Primary School, north side of Blinco Grove. The shell,
// class windows and grounds are in regional/streets/w23911369. The roof
// forms and entrance canopy are estimates from street views. Keep the
// pale rear walkway separate from the older yellow brick classroom fronts.
// https://www.geograph.org.uk/photo/4928481  (30 April 2016)
// https://www.geograph.org.uk/photo/6033377  (26 January 2019)
// https://www.bowerfuller.co.uk/project/morley-memorial-school-cambridge/
const pale = 'enamel:#e8e8df',
  green = 'enamel:#295447',
  slate = 'slate:#4e575e'

const school: BuildingDetail = {
  id: 'w172265143',
  name: 'Morley Memorial Primary School',
  view: [1833.9, 1982.49, 1835, 1961.7, 3.21],
  extra(k, { points }) {
    k.at(points[6][0], 0, points[6][1], yawOf(points[6], points[7]), () => {
      // Leaded hood over the recessed office entry, bracketed clear of
      // the walk to the gate.
      const centre = 12.38
      for (const s of [-1, 1]) {
        k.box(centre + s * 1.141, 1.556, 0.092, 0.118, 3.179, 0.17, green)
        k.rod(centre + s * 1.141, 2.066, 0.079, centre + s * 1.141, 3.219, 1.742, 0.058, green)
        k.box(centre + s * 1.141, 3.21, 0.983, 0.114, 0.12, 2.059, green)
        k.box(centre + s * 1.814, 3.38, 0.97, 0.148, 0.24, 2.056, pale)
      }
      k.box(centre, 3.381, 0.956, 3.557, 0.18, 2.022, 'metal:#667070', 0.073)
      k.box(centre, 3.222, 1.936, 3.858, 0.47, 0.139, green)
      k.sign(centre, 3.212, 2.017, 2.672, 0.328, 'School office', 'transparent', '#f3f1db', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
      })

      // Small louvres in the high gable walls. The coloured courses
      // beneath continue round the office and classroom windows.
      for (const [x, z, run, rise] of [
        [28.72, 5.736, 4.18, 3.09],
        [36.88, 5.736, 4.04, 3.09],
        [62.11, 5.487, 3.75, 2.88],
      ]) {
        k.box(x, 4.54, z, 1.13, 0.997, 0.163, 'stone:#d6ccb2')
        k.box(x, 4.54, z + 0.084, 0.951, 0.825, 0.086, 'metal:#39444a')
        for (let i = -2; i <= 2; i++) k.box(x, 4.54 + i * 0.135, z + 0.139, 0.894, 0.081, 0.084, pale, 0.22)
        for (const s of [-1, 1])
          k.box(
            x + (s * run) / 2,
            3.67 + rise / 2,
            z + 0.033,
            Math.hypot(run, rise) + 0.1,
            0.18,
            0.282,
            slate,
            0,
            0,
            -s * Math.atan2(rise, run)
          )
      }
      // Shallow flat cover beside the addition facing the back playground.
      k.box(38.58, 3.387, -31.22, 2.49, 0.19, 15.1, pale)
      for (const v of [24.19, 27.71, 31.22, 34.73, 38.25]) {
        k.box(39.65, 1.59, -v, 0.167, 3.406, 0.146, pale)
        k.box(38.62, 3.236, -v, 2.343, 0.137, 0.142, pale)
      }
    })
  },
}
export default school
