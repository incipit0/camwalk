import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { strip } from '../ruralParts'

// The flats flanking Boundary Court stand 4.05 m left and 2.1 m right
// of the mapped drive (OSM, 16 December 2026, w174445675 and w172152121).
// Estimate a single lane with flush paving to the doors. It opens out
// beyond the last stair. Materials and the line of the drain are estimates.
// Each row gives metres along the way, both lane edges and both outer edges.
const sections = [
  [0, -2.95, 1.74, -4.43, 3.22],
  [4.6, -2.95, 1.74, -4.43, 3.22],
  [9.4, -2.75, 0.82, -4.1, 2.16],
  [23.1, -2.75, 0.82, -4.1, 2.33],
  [30, -2.5, 2.5, -3.98, 3.98],
  [42.02, -2.5, 2.5, -3.98, 3.98],
]

export default {
  ribbon(k, _way, _i, s) {
    for (let i = 1; i < sections.length; i++) {
      const a = sections[i - 1],
        b = sections[i]
      const edge = (j: number, by = 0): Vec2 => [a[j] + by, b[j] + by]
      const t = a[0] / s.d,
        u = i === sections.length - 1 ? 1 : b[0] / s.d
      // Meet Rathmore Road across its dropped end. The near flags run
      // up to its 5.9 m carriageway and the far flags to the 2.9 m
      // cycleway w4196835. Both finishes sit just below the crossing.
      strip(k, s, edge(3), edge(1), 'flags:#bdb7aa', -0.018, i === 1 ? 2.95 / s.d : t, u)
      strip(k, s, edge(1), edge(2, -0.16), 'asphalt:#929090', -0.013, i === 1 ? -2.95 / s.d : t, u)
      strip(k, s, edge(2, -0.16), edge(2), 'pavers:#78736b', -0.012, t, u)
      strip(k, s, edge(2), edge(4), 'flags:#c1bbaf', -0.02, i === 1 ? 1.45 / s.d : t, u)
    }
  },
} satisfies Place
