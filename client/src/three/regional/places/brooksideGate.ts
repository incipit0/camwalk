import type { Vec2 } from '../../../geo'
import { dress, gault, white } from '../brooksideParts'
import type { Place } from '../placePainters'
import { along, pave, sheet, shrub, walls } from '../placeParts'
import { deep, felt, iron, railings } from '../trumpingtonFronts'
import { bench, kiosk, piers, rail } from './plans/brooksideGate'

// Brookside Gate of the Botanic Garden with its round ticket kiosk of 2008 and
// the small store on Bateman Street, and a hut further south. The outlines are mapped. The heights, the
// glass and timber of the kiosk, the gate and the planting are estimates.
const flags = 'flags:#cfc6b5',
  timber = 'matte:#9b7650',
  roof = 'metal:#7d868a'

export default {
  *paint(k) {
    const outline: Vec2[][] = [
      [
        [354.2, 1008.9],
        [359, 1009.3],
        [359, 1016.4],
        [357.6, 1016],
      ],
      [
        [359, 1009.7],
        [364, 1009.6],
        [364, 1015],
        [359, 1016.4],
      ],
      [
        [364, 1009.6],
        [373.2, 1009],
        [373.2, 1016],
        [364, 1015],
      ],
      [
        [359, 1016.4],
        [373.2, 1016],
        [373.2, 1022],
        [366, 1022.6],
      ],
    ]
    for (const part of outline) pave(k, part, -0.022, flags)
    yield
    railings(k, rail, { high: 1.8, gap: 0.16 })
    // Open leaves of the gate
    railings(k, [[354.9, 1009.5], [355.2, 1011.4]], { high: 1.8, gap: 0.16 }) // prettier-ignore
    railings(k, [[358.4, 1009.8], [358.6, 1011.7]], { high: 1.8, gap: 0.16 }) // prettier-ignore
    for (const [x, z] of piers)
      along(k, [[x - 0.3, z], [x + 0.3, z]], 1, () => {
        k.box(0, 0.95, 0, 0.6, 2.2, 0.6, gault)
        k.box(0, 2.1, 0, 0.74, 0.12, 0.74, dress)
      }) // prettier-ignore
    yield
    const [x, z] = bench
    along(k, [[x - 0.9, z], [x + 0.9, z]], 2, () => {
      for (const v of [-0.15, 0, 0.15]) k.box(0, 0.45, v, 1.8, 0.04, 0.12, timber)
      for (const y of [0.65, 0.82]) k.box(0, y, 0.22, 1.8, 0.1, 0.03, timber)
      for (const s of [-1, 1]) k.box(s * 0.8, 0.22, 0.02, 0.06, 0.44, 0.42, iron)
    }) // prettier-ignore
    for (const [u, v, size] of [
      [371.8, 1021, 1.1],
      [367.6, 1021.4, 0.8],
      [372.3, 1010.2, 0.9],
      [362.2, 1010.7, 0.7],
    ])
      shrub(k, u, v, size, '#5d7f45')
  },
  homes: {
    w138142299(k) {
      const { at, radius: r, high } = kiosk
      k.at(at[0], 0, at[1], 0, () => {
        k.cyl(0, (0.9 + deep) / 2, 0, r, r, 0.9 - deep, timber, 24)
        k.cyl(0, 1.7, 0, r - 0.06, r - 0.06, 1.6, 'glass:#46525c', 24)
        for (let i = 0; i < 12; i++) {
          const t = (i * Math.PI) / 6
          k.box(r * Math.sin(t), 1.7, r * Math.cos(t), 0.08, 1.6, 0.08, white, 0, t)
        }
        k.cyl(0, high, 0, r + 0.45, r + 0.45, 0.22, roof, 24)
        k.cyl(0, high + 0.32, 0, 0.1, r + 0.3, 0.45, roof, 24)
      })
    },
    w138142286(k, site) {
      const high = 2.6
      walls(k, site, high, ({ w }, base, i) => {
        k.box(0, (high + base) / 2, -0.1, w, high - base, 0.2, gault)
        k.box(0, high + 0.05, -0.1, w + 0.1, 0.1, 0.34, dress)
        if (i === 0)
          for (const x of [-1.4, 1.4]) {
            k.box(x, 1.05, 0.02, 1, 2.1, 0.06, '#2c463c')
            k.box(x, 2.18, 0.02, 1.2, 0.14, 0.08, dress)
          }
      })
      const [a, b, c, d] = site.points
      k.tri([a[0], high, a[1]], [b[0], high, b[1]], [c[0], high, c[1]], felt)
      k.tri([a[0], high, a[1]], [c[0], high, c[1]], [d[0], high, d[1]], felt)
    },
    w138142284(k, site) {
      const high = 2.1
      walls(k, site, high, ({ w }, base, i) => {
        k.box(0, (high + base) / 2, -0.05, w, high - base, 0.1, timber)
        k.box(0, high, 0.02, w + 0.2, 0.12, 0.24, felt)
        if (i === 0) k.box(0, 1, 0.01, 0.85, 1.95, 0.05, '#2c463c')
      })
      const [a, b, c, d] = site.points
      sheet(
        k,
        [a, b, c, d].map(([x, z]): [number, number, number] => [x, high + 0.05, z]),
        felt
      )
    },
  },
} satisfies Place
