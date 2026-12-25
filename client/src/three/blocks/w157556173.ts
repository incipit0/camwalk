import { bays, step, wing } from '../regional/leysParts'
import { gisborneRange, skin, white } from '../regional/leysPeterhouse'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// South range of Gisborne Court. Its west half was widened later in the
// nineteenth century. Sources and estimates are in regional/leysPeterhouse.ts.
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
export default {
  id: 'w157556173',
  name: 'Gisborne Court south range, Peterhouse',
  partOf: 'w157556168',
  view: [19.7, 411.6, 15.8, 402.4, 4.5],
  wall: white,
  eaves: 7.3,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 12 || !near(p[0], 9.9, 404.9)) return false
    const corner = step(p[11], p[0], 8.2)
    const at = [15.6, 18.7, 21.8, 24.9]
    gisborneRange(k, site, [p[4], p[11], corner, p[3]], true, {
      rows: [
        { y: 1.05, h: 1.6, w: 1.25, at, lights: 2 },
        { y: 4.25, h: 1.9, w: 1.25, at, lights: 2, rise: 0.5 },
      ],
    })
    const wide = bays(0.6, 12.2, 4).flatMap((x) => [x - 0.7, x + 0.7])
    wing(k, site, {
      at: [p[0], p[1], p[2], corner],
      eaves: 6.95,
      skin,
      sides: [
        {
          rows: [
            { y: 1.05, h: 1.7, w: 0.95, at: wide, lights: 1, rails: [0.6] },
            { y: 4.25, h: 1.9, w: 0.95, at: wide, lights: 1, rise: 0.4, rails: [0.5] },
          ],
        },
        {},
        null,
        {},
      ],
      roof: { finish: 'metal:#8f979c' },
    })
    return true
  },
} satisfies BuildingDetail
