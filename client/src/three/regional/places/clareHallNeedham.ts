import type { Vec2 } from '../../../geo'
import { rigid } from '../../kit'
import { turned } from '../clareHallParts'
import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import { bust, hedges, sylvester } from './plans/clareHallNeedham'

// The garden of the Needham Research Institute, and the hedges of Herschel Road to the east.
//   Flagstones before the porch, a path of brick pavers, low dark bollards and a bust on a brick pier:
//   https://www.nri.cam.ac.uk/about/ (photographs published in 2025)
//   Herschel Road in 2013 and 2025: tall hedges and close trees on both sides.
//   https://www.geograph.org.uk/photo/3739935 and https://www.geograph.org.uk/photo/8116026
// Estimates: the line and height of the hedges, the path on the garden side and the planting. Bin Brook runs
// under the building and through the garden, but no source gives its line, so it is left out.
const flags = 'flags:#cfc8b8',
  pavers = 'herringbone:#b9806a',
  gravel = 'aggregate:#b7a88e',
  dark = '#2f3437',
  bronze = 'metal:#6f6748'
const greens = ['#6d8a4a', '#7f9256', '#5d7f45', '#8a9a62']

const place: Place = {
  *paint(k) {
    for (const [line, height] of hedges) {
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]],
          n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24)
        const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        for (let j = 0; j < n; j++) {
          hedge(k, [at(j / n), at((j + 1) / n)], height, 0.9, '#4d7038')
          yield
        }
      }
    }
    // Forecourt and the path to Sylvester Road.
    pave(
      k,
      [
        [-1094.2, -109.9],
        [-1090, -110.3],
        [-1088.7, -113],
        [-1087.7, -114.3],
        [-1089.4, -117.2],
        [-1093, -116],
        [-1095, -113.4],
      ],
      -0.01,
      flags
    )
    pave(
      k,
      [sylvester(31.7, 4.45), sylvester(33.7, 4.45), [-1094.4, -114.1], [-1095, -113.4], [-1094.6, -112]],
      -0.014,
      pavers
    )
    yield
    for (const [x, z] of [
      [-1098.2, -111.3],
      [-1096.2, -111.2],
      [-1098, -114.6],
      [-1095.6, -115],
      [-1093.4, -116.6],
    ])
      rigid(k, k.ground(x, z), () => {
        k.cyl(x, 0.28, z, 0.07, 0.08, 0.6, dark, 8)
        k.cyl(x, 0.61, z, 0.05, 0.09, 0.07, dark, 8)
      })
    const [x, z] = bust
    rigid(k, k.ground(x, z), () => {
      k.box(x, 0.55, z, 0.46, 1.3, 0.46, 'brick:#e3bfb6')
      k.box(x, 1.23, z, 0.52, 0.06, 0.52, 'stone:#cfc8ba')
      const head: [number, number][] = [
        [0.17, 1.26],
        [0.1, 1.42],
        [0.065, 1.49],
        [0.115, 1.6],
        [0.065, 1.71],
        [0, 1.71],
      ]
      turned(k, x, z, head, bronze)
    })
    yield
    // Gravel along the veranda, with low planting on its garden side.
    const line: Vec2[] = [
      [-1078.2, -87.4],
      [-1076.4, -105.4],
      [-1065.2, -112.6],
      [-1049.4, -107.2],
    ]
    const inner: Vec2[] = [
      [-1079.6, -87.3],
      [-1077.9, -106.2],
      [-1065.4, -114.1],
      [-1048.9, -108.5],
    ]
    for (let i = 1; i < line.length; i++)
      pave(k, [inner[i - 1], inner[i], line[i], line[i - 1]], -0.014, gravel)
    yield
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]],
        n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.7)
      for (let j = 1; j < n; j++) {
        if (j % 4 === 3) continue
        const t = j / n,
          out = 0.7 + (j % 2) * 0.4,
          d = Math.hypot(b[0] - a[0], b[1] - a[1])
        const [p, q] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        shrub(
          k,
          p + (out * -(b[1] - a[1])) / d,
          q + (out * (b[0] - a[0])) / d,
          0.5 + ((j * 3) % 4) * 0.15,
          greens[(j * 3 + i) % 4]
        )
      }
      yield
    }
    for (const [x, z, size] of [
      [-1096.8, -104, 0.9],
      [-1097.2, -101.6, 1.1],
      [-1097.8, -97, 0.8],
      [-1098.4, -92.6, 1.2],
      [-1091, -121.4, 1.1],
      [-1088.4, -123, 0.9],
      [-1084.6, -125.4, 1.2],
    ])
      shrub(k, x, z, size, greens[Math.round(size * 10) % 4])
  },
}
export default place
