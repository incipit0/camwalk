import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// St Andrew's Road, from the fourth vertex of w42287830. Measure along
// the street and out to the houses on its north-west side.
const at = (s: number, back: number): Vec2 => [
  1569.7 - 0.683547 * s - 0.729907 * back,
  -1203.3 + 0.729907 * s - 0.683547 * back,
]
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // One estimated footpath serves w934957264–8 behind the first row
    // of townhouses. The five gates step back by 0.8 m between the two
    // groups. Turn out at the middle gate and meet the raised pavement
    // 10 cm inside its back edge. Leave the neighbouring drives clear.
    pave(
      k,
      [
        at(3.62, 25.46),
        at(14.48, 25.32),
        at(17.25, 24.56),
        at(20.82, 24.52),
        at(20.82, 23.14),
        at(17.25, 23.18),
        at(14.48, 23.94),
        at(14.28, 23.94),
        at(14.28, 4.33),
        at(12.88, 4.33),
        at(12.88, 23.96),
        at(3.62, 24.08),
      ],
      -0.031,
      flags
    )
    yield
    // Last part of the diagonal approach to St Andrew's House,
    // w114402740. Continue the flags just under service lane w672815072.
    pave(
      k,
      [
        [1592.012, -1198.828],
        [1591.08, -1197.852],
        [1591.267, -1197.675],
        [1592.197, -1198.654],
      ],
      -0.033,
      flags
    )
  },
} satisfies Place
