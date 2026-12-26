import { region } from '../../../geo/region'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { footWidth, roadSection } from '../roadSection'

// Erasmus Close. On the 16 December 2026 map the axis comes within
// 0.88 m of the bungalow w136867980. Match the kerbs past its flank
// and keep the far end of the 9 m service spur at the flats. The
// taper, asphalt and small return at the junction are estimates.
const close = region.roads.find((f) => f.id === 'w136869005')!
const asphalt = 'asphalt:#c6c1b7'

export default {
  ribbon(k, _f, _i, spur) {
    // The two ways run in opposite directions from the same point.
    const head = roadSection(close, 0)
    const y = -0.021
    const a = head.point(0, head.half, y)
    const b = head.point(0, -head.half, y)
    const c = spur.point(1, spur.half, y)
    const d = spur.point(1, -spur.half, y)
    k.tri(a, b, c, asphalt)
    k.tri(a, c, d, asphalt)
    // The dropped footway tails into the lane beyond the bungalow.
    const back = head.point(0, -head.half - footWidth(close), y)
    k.tri(b, back, [(b[0] + c[0]) / 2, y, (b[2] + c[2]) / 2], 'asphalt:#aaa6a0')
  },
  *paint(k) {
    // Fill the taper at the end of w4076008, between the surface
    // of the lowered pavement and the two meeting carriageways.
    pave(
      k,
      [
        [-32.79, -1803.19],
        [-32.29, -1803.44],
        [-34.35, -1806.47],
      ],
      -0.018,
      asphalt
    )
    yield
  },
} satisfies Place
