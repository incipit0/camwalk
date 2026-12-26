import type { Vec2 } from '../../../geo'
import { rigid, type Kit } from '../../kit'
import { clump, leafCard } from '../../plants'
import type { Place } from '../placePainters'
import { along, pave } from '../placeParts'
import { strip } from '../ruralParts'
import { pergolas } from './plans/balfourMews'

// BDW4 mews off Fell Road. The service lane is tagged paving stones.
// Use permeable shoulders between the garage bays and planted pockets
// on the two sides of the footpath. Exact materials and layout estimated.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const beds: Vec2[][] = [
  [
    [-1065, -2527.67],
    [-1062.34, -2529.53],
    [-1066.13, -2534.66],
    [-1067.75, -2534.14],
    [-1067.91, -2531.83],
  ],
  [
    [-1059.96, -2531.15],
    [-1055.8, -2534.01],
    [-1059.25, -2539.03],
    [-1062.32, -2538.07],
    [-1062.67, -2534.87],
  ],
  [
    [-1069.45, -2518.3],
    [-1072.2, -2516.44],
    [-1068.84, -2511.81],
    [-1066.18, -2513.6],
  ],
]
const steel = 'metal:#5a5f5c'

function pergola(k: Kit, line: [Vec2, Vec2]) {
  along(k, line, 16, (w) => {
    for (const side of [-1, 1]) {
      const x = (side * w) / 2
      k.box(x, 1.25, 0, 0.097, 2.67, 0.097, steel)
      k.box(x, 0.09, 0, 0.164, 0.22, 0.16, 'stone:#aba498')
      // Twin wires, with young growth just beginning to reach the rail.
      for (const dx of [-0.086, 0.086]) k.box(x + dx, 1.37, 0.047, 0.012, 2.45, 0.015, steel)
      for (let j = 0; j < 8; j++) {
        const s = j % 2 ? 1 : -1
        leafCard(
          k,
          (u, v) => [x + s * (0.113 * v + 0.049 * u), 0.17 + j * 0.216 + 0.391 * v, 0.09 + 0.142 * u],
          j % 2 ? '#719458' : '#5e8142'
        )
      }
    }
    k.box(0, 2.572, 0, w + 0.18, 0.15, 0.125, steel)
    k.box(0, 2.572, -0.69, w + 0.14, 0.15, 0.16, steel)
    const n = Math.round(w / 0.61)
    for (let j = 0; j <= n; j++) k.box(w * (j / n - 0.5), 2.676, -0.35, 0.056, 0.082, 0.834, steel)
  })
}
const mews: Place = {
  ribbon(k, _f, _index, s) {
    // Carry the flush surface up to the row and through the small
    // offset between the last two corners at the closed end.
    const start = -1.28 / s.d
    strip(k, s, [-2.92, -2.43], -1.91, 'pavers:#c9c0b5', -0.016, start)
    strip(k, s, -1.91, 2.25, 'herringbone:#b4a493', -0.013, start)
    strip(k, s, 2.25, [4.24, 4.56], 'pavers:#c9c0b5', -0.016, start)
    strip(k, s, 2.14, 2.25, 'pavers:#85847d', -0.011, start)
  },
  *paint(k) {
    for (const line of pergolas) {
      pergola(k, line)
      yield
    }
    for (const bed of beds) {
      pave(k, bed, -0.029, 'aggregate:#8c805f')
      const x = bed.reduce((sum, p) => sum + p[0], 0) / bed.length
      const z = bed.reduce((sum, p) => sum + p[1], 0) / bed.length
      for (const [j, [u, v]] of bed.entries()) {
        const [a, b] = bed[(j + 1) % bed.length]
        for (let i = 0; i < 4; i++) {
          const t = i / 4
          const r = i % 2 ? 0.48 : 0.73
          const px = x + r * (u + t * (a - u) - x)
          const pz = z + r * (v + t * (b - v) - z)
          rigid(k, k.ground(px, pz), () =>
            clump(k, [px, -0.035, pz], i % 2 ? 0.41 : 0.56, 0.64, i % 2 ? '#87985c' : '#6d8757', {
              seed: 3 * i + j,
              cards: 9,
              spikes: true,
            })
          )
        }
      }
      yield
    }
  },
}
export default mews
