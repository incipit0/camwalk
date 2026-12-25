import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { clump } from '../regional/camFoundry'
import { cream, frame, tilework } from '../regional/centralMosque'
import { alongEdge } from '../regional/homeRoof'
import { deck, onPlot } from '../regional/millRoadWork'
import type { BuildingDetail } from './types'

// Small gatehouse at the drive of Cambridge Central Mosque, in the brick and
// diagonal pattern of the main walls. A dark ribbon window looks out to Mill
// Road and turns both corners. The mapped outline is kept, although the
// photographs suggest a slightly wider room.
// N Chadwick, 3 October 2020, https://www.geograph.org.uk/photo/6923018
// John Sutton, 22 April 2019, https://www.geograph.org.uk/photo/6128781
// John Sutton, 16 February 2021, https://www.geograph.org.uk/photo/6755407
const high = 3,
  low = 1.2,
  head = 2.32
const dark = 'glass:#39434a'

const model: BuildingDetail = {
  id: 'w905010884',
  name: 'Mosque Gatehouse',
  partOf: 'w674380818',
  view: [2388.6, 802.6, 2385.3, 794.9, 1.8],
  wall: 'portland:#faeabe',
  roof: 'metal:#8a867b',
  eaves: high,
  mass(k, site) {
    const [b, c, d, a] = site.points
    onPlot(k, site, a, b, (plot) => {
      const plan = [a, b, c, d].map(([x, z]): Vec2 => {
        const { x: ox, z: oz, dx, dz } = plot.frame
        return [(x - ox) * dx + (z - oz) * dz, (x - ox) * dz - (z - oz) * dx]
      })
      plan.forEach((p, i) => {
        const q = plan[(i + 1) % 4]
        const base = plot.foot(p, q)
        alongEdge(k, p, q, (w) => {
          // Window as [left, right] along this wall.
          const span = i === 0 ? [0, w] : i === 1 ? [0, 1.05] : i === 3 ? [w - 0.4, w] : undefined
          const [l, r] = span ? [span[0] - w / 2, span[1] - w / 2] : [0, 0]
          k.at(w / 2, 0, 0, 0, () => {
            tilework(k, w, high, 0.018, base, {
              plain: i === 2,
              insets: span ? [[l - 0.09, r + 0.09, low - 0.09, head + 0.09]] : undefined,
            })
            if (span) {
              const mid = (l + r) / 2,
                wide = r - l
              // Glass and frame stand in a stone surround.
              k.box(mid, (low + head) / 2, 0.02, wide, head - low, 0.05, dark)
              const lefts = i !== 1,
                rights = i !== 3
              for (const y of [low - 0.05, head + 0.05]) k.box(mid, y, 0.035, wide + 0.16, 0.1, 0.11, cream)
              if (!lefts) k.box(r + 0.04, (low + head) / 2, 0.035, 0.08, head - low, 0.11, cream)
              if (!rights) k.box(l - 0.04, (low + head) / 2, 0.035, 0.08, head - low, 0.11, cream)
              for (const y of [low + 0.03, head - 0.03]) k.box(mid, y, 0.045, wide, 0.06, 0.05, frame)
              const bars = i === 0 ? [l + 0.03, l + w / 3, l + (2 * w) / 3, r - 0.03] : [l + 0.03, r - 0.03]
              for (const x of bars) k.box(x, (low + head) / 2, 0.045, 0.05, head - low, 0.05, frame)
            }
            // Cream coping over a thin shadow line.
            k.box(0, high + 0.03, -0.09, w + 0.1, 0.13, 0.3, cream)
            k.box(0, high - 0.06, 0.02, w, 0.03, 0.04, '#b59d6c')
            if (i === 0) {
              k.box(l + 0.32, high - 0.28, 0.12, 0.1, 0.1, 0.24, '#eceae2')
              k.box(l + 0.32, high - 0.28, 0.25, 0.07, 0.07, 0.02, '#22262a')
            }
            // Service door on the garden side, an estimate.
            if (i === 2) {
              const y = Math.max(0, base + 0.12)
              k.box(0, y + 1.03, 0.02, 0.95, 2.06, 0.06, frame)
              k.box(0.34, y + 1, 0.06, 0.04, 0.16, 0.04, 'metal:#b9b6aa')
            }
          })
        })
      })
      deck(k, 0.02, plan[1][0], 0.02, plan[2][1] - 0.02, high - 0.03, 'metal:#8a867b')
      // Rusty steel planter under the window. It is kept slim, because the
      // mapped footpath passes close to the wall.
      if (k.scope !== 'building') {
        const y = plot.floor(1, -0.3)
        const rust = 'metal:#7a4a30'
        for (const z of [0.09, 0.5]) k.box(1.04, y + 0.25, z, 2, 0.56, 0.03, rust)
        for (const x of [0.055, 2.025]) k.box(x, y + 0.25, 0.295, 0.03, 0.56, 0.4, rust)
        k.box(1.04, y + 0.45, 0.295, 1.94, 0.04, 0.38, '#40372c')
        const random = rng(17)
        for (let i = 0; i < 12; i++)
          clump(k, random, 0.2 + i * 0.152, y + 0.46, 0.26 + (i % 2) * 0.08, 0.2 + random(0.14))
      }
    })
    return true
  },
}
export default model
