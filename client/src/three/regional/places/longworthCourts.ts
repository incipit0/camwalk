import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import plan from './plans/longworthCourts'

// Radio House, looking south-east from St Andrew's Road. The frontage
// photograph shows a swept lawn and young trees. The gravel margins,
// the two low beds and the extent of the landing are estimates. Keep
// the mapped flags continuous under the entrance canopy.
// https://lateral.london/projects/radio-house/ (front view, August 2025 upload)
// https://www.aukettswanke.com/projects/radio-house/
// u runs along edge 2 of w114406353. v increases towards the street.
const at = (u: number, v: number): Vec2 => [
  1576.8 - 0.673794 * u - 0.738919 * v,
  -1195.1 + 0.738919 * u - 0.673794 * v,
]

const place: Place = {
  *paint(k) {
    // The kerb bends away from the building at the rec path junction.
    pave(
      k,
      [at(0, 0), at(0, 6.5), at(91, 7.65), at(111, 6.1), at(119.77, 5.1), at(119.77, 0)],
      -0.041,
      'grass:#8ea860'
    )
    for (const [a, b] of [
      [0, 74.45],
      [82.85, 119.77],
    ])
      pave(k, [at(a, 0), at(a, 0.51), at(b, 0.51), at(b, 0)], -0.032, 'aggregate:#b5aa94')
    yield
    // The path runs at u=78.76. Fan the landing out under the full
    // width of the glass screen, tying into the back of the footway.
    const landing = (inset: number) => [
      at(74.45 + inset, 0),
      at(74.45 + inset, 3.28 - inset),
      at(76.5 + inset, 3.28 - inset),
      at(77.05 + inset, 3.83 - inset),
      at(77.05 + inset, 7.55),
      at(80.47 - inset, 7.55),
      at(80.47 - inset, 3.83 - inset),
      at(81.02 - inset, 3.28 - inset),
      at(82.85 - inset, 3.28 - inset),
      at(82.85 - inset, 0),
    ]
    pave(k, landing(0), -0.037, 'setts:#837f77')
    pave(k, landing(0.19), -0.029, 'flags:#e3dacc')
    yield
    for (const [x, z] of plan.trees) {
      const collar: Vec2[] = []
      for (let i = 0; i < 10; i++) {
        const t = (i * Math.PI) / 5
        collar.push([x + Math.cos(t) * 0.53, z + Math.sin(t) * 0.53])
      }
      pave(k, collar, -0.034, 'aggregate:#846a4c')
      yield
    }
    for (const side of [-1, 1]) {
      const edge = side < 0 ? 74.45 : 82.85,
        far = edge + side * 1.51
      pave(k, [at(edge, 0.51), at(edge, 3.28), at(far, 3.28), at(far, 0.51)], -0.033, 'aggregate:#826c56')
      for (const [dx, v, size] of [
        [0.79, 1.09, 0.94],
        [0.46, 2.02, 0.62],
        [1.03, 2.3, 0.58],
        [0.68, 2.86, 0.55],
      ]) {
        shrub(k, ...at(edge + side * dx, v), size, size > 0.6 ? '#587247' : '#91a153')
      }
      yield
    }
  },
}
export default place
