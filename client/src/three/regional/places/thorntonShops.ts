import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { bicycle } from '../../furniture'
import { walkHeight } from '../../walkHeight'
import type { Place } from '../placePainters'
import { parkedCar } from '../parking'
import { cycleStand, pave, type P3 } from '../placeParts'
import { at, bayLine, box, cars, stands, yaw } from './plans/thorntonShops'

// Thornton Way, Girton. Keith Edkins identifies CB3 135 at the shops in
// August 2009. His directory gives 52.2271544 N, 0.0933944 E in 2017.
// https://www.geograph.org.uk/photo/1436625
// https://www.theedkins.co.uk/postboxes/directory.htm
// The shape of the box, pavement, cycle stands and parking layout are
// estimates. The road widens away from the corner. On the far side of
// the shops the L of w171572721 encloses a yard off w1434043722.
const asphalt = 'asphalt:#918b84'
const flags = 'flags:#c7bfb2'
const low = -0.022
const paving = (k: Kit, points: Vec2[], height = low, finish = asphalt) =>
  pave(
    k,
    points.map(([u, v]) => at(u, v)),
    height,
    finish
  )

// The final half metre meets the raised footway along the shop side of
// w4076064. Follow its change of direction at the end of the first segment.
function join(k: Kit, a: Vec2, b: Vec2) {
  const [x, z] = a,
    du = b[0] - x,
    dv = b[1] - z,
    length = Math.hypot(du, dv)
  const u = dv / length,
    v = -du / length
  const vertex = ([p, q]: Vec2, street: boolean): P3 => {
    if (!street) return [p + u * 0.52, low + 0.003, q + v * 0.52]
    const [X, Z] = at(p - u * 0.08, q - v * 0.08)
    return [p, Math.max(low, walkHeight(X, Z) - terrainHeight(X, Z) + 0.002), q]
  }
  const corners = [vertex(a, true), vertex(b, true), vertex(b, false), vertex(a, false)]
  const uv = corners.map(([p, , q]): Vec2 => [p, q])
  terrain(k, () =>
    k.at(-1626.9, 0, -2579.3, yaw, () => {
      k.tri(corners[0], corners[1], corners[2], asphalt, uv.slice(0, 3))
      k.tri(corners[0], corners[2], corners[3], asphalt, [uv[0], uv[2], uv[3]])
    })
  )
}

function pillar(k: Kit) {
  const red = 'enamel:#b22328',
    iron = 'metal:#252526'
  rigid(k, walkHeight(...box), () =>
    k.at(box[0], 0, box[1], yaw + Math.PI, () => {
      k.cyl(0, 0.1, 0, 0.22, 0.24, 0.347, iron, 16)
      k.cyl(0, 0.835, 0, 0.212, 0.214, 1.18, red, 16)
      k.cyl(0, 1.419, 0, 0.271, 0.246, 0.088, red, 16)
      k.cyl(0, 1.488, 0, 0.105, 0.27, 0.07, red, 16)
      k.box(0, 1.221, 0.205, 0.246, 0.047, 0.04, iron)
      k.box(0, 1.265, 0.217, 0.26, 0.038, 0.064, red)
      k.box(0, 1.01, 0.216, 0.172, 0.223, 0.021, '#ece7de')
      for (let i = 0; i < 5; i++) k.box(0, 1.076 - i * 0.03, 0.229, 0.119, 0.007, 0.007, iron)
    })
  )
}

const place: Place = {
  *paint(k) {
    const a: Vec2 = [-4.16, 16.08],
      b: Vec2 = [3.67, 14.04],
      c: Vec2 = [30.85, 7.89]
    paving(k, [[-4.16, 5.49], [1.78, 5.94], [2.25, 0.31], [2.25, -0.15], [30.85, -0.15], c, b, a])
    join(k, a, b)
    join(k, b, c)
    // Keep a clear line along all four entrances and around the end wall.
    paving(
      k,
      [
        [2.23, -0.06],
        [28.23, -0.06],
        [28.23, -8.65],
        [30.48, -8.65],
        [30.48, 2.86],
        [2.06, 2.86],
      ],
      -0.015,
      flags
    )
    paving(
      k,
      [
        [2.08, 2.86],
        [30.47, 2.86],
        [30.47, 3.07],
        [2.06, 3.07],
      ],
      -0.014,
      'setts:#c1bdb4'
    )
    yield
    paving(
      k,
      [
        [-1.28, -7.28],
        [1.9, -7.34],
        [1.82, -8.63],
        [28.2, -8.6],
        [30.48, -8.6],
        [30.48, -15.8],
        [40.58, -16.75],
        [38.86, -23.08],
        [27.12, -22],
        [27.47, -16.69],
        [3.77, -15.53],
        [3.8, -12.18],
        [-1.42, -10.12],
      ],
      low,
      'asphalt:#827d76'
    )
    const line = '#c9c5b7'
    for (let j = 0; j <= 6; j++) {
      const u = bayLine(j)
      paving(
        k,
        [
          [u, 3.32],
          [u + 0.067, 3.32],
          [u + 0.067, 8.18],
          [u, 8.18],
        ],
        -0.012,
        line
      )
    }
    yield
    pillar(k)
    for (const u of stands) {
      const [x, z] = at(u, 3.79)
      terrain(k, () => k.at(x, 0, z, yaw, () => cycleStand(k, 0, 0)))
    }
    const [x, z] = at(stands[1] + 0.18, 3.79)
    rigid(k, terrainHeight(x, z), () => k.at(x, 0, z, yaw, () => bicycle(k, '#41635a', false)))
    yield
    for (const car of cars) {
      parkedCar(k, car)
      yield
    }
  },
}
export default place
