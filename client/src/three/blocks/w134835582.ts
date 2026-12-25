import { bay, porch, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { mix } from './botolphMasonry'
import type { BuildingDetail } from './types'

// 11 Mawson Road. A pair of sashes shares one stone surround above a stone
// bay, and a red door stands under a round arch on the right. The view of
// 28 July 2023 faces the house. A parked car hides the foot of the wall,
// and the rear is an estimate.
// https://www.geograph.org.uk/photo/7906796
const brick = 'stock:#cdc4a6',
  stone = '#c6b797'

export default {
  id: 'w134835582',
  name: '11 Mawson Road',
  view: [1246.9, 443.5, 1250.5, 446.8, 2.9],
  mass(k, site) {
    const p = site.points
    const right = mix(p[0], p[1], 0.71),
      left = p[4]
    range(k, site, {
      plan: [p[5], p[6], right, left],
      eaves: 5.7,
      rise: 2.5,
      wall: brick,
      ridgeTile: '#5c5654',
      front(w, base, h, grade) {
        plain(
          k,
          brick,
          () => [
            sash(-0.68, 3.84, 0.86, 1.4, { sill: stone, bars: 2 }),
            sash(0.42, 3.84, 0.86, 1.4, { sill: stone, bars: 2 }),
            porch(1.69, grade(1.69), base, '#8c2226', -1, stone, 0.3),
          ],
          stone
        )(w, base, h, grade)
        for (const [x, u] of [
          [-1.23, 0.24],
          [-0.13, 0.24],
          [0.97, 0.24],
        ])
          k.box(x, 4.54, 0, u, 1.4, 0.1, stone)
        k.box(-0.13, 5.36, 0.012, 2.44, 0.24, 0.13, stone)
        k.box(0, 3.62, 0.004, w, 0.16, 0.05, stone)
        k.box(-0.13, 3.76, 0.02, 2.5, 0.13, 0.17, stone)
        bay(k, -0.85, grade(-0.85), {
          w: 2.8,
          front: 1.5,
          out: 0.34,
          sill: 0.92,
          head: 2.46,
          roof: 3.46,
          tint: '#cbbd9e',
          bars: 2,
          dado: brick,
          columns: false,
        })
        // Blue enamel number beside the arch.
        k.box(1.07, 1.86, 0.01, 0.17, 0.13, 0.02, '#26448f')
        k.sign(1.07, 1.86, 0.022, 0.14, 0.1, '11', 'transparent', '#f1efe8', 0, {
          border: false,
          pixelsPerMetre: 600,
        })
        stack(k, w / 2 - 0.05, -4.1, h + 1.7, h + 3.4, brick, 4)
        pipe(k, w / 2 - 0.1, base, h)
      },
    })
    range(k, site, {
      plan: [p[1], p[2], p[3], right],
      eaves: 3.4,
      rise: 1,
      ridge: 'across',
      wall: brick,
      back: false,
      front: plain(k, brick, () => [sash(0, 0.9, 1.3, 1.3)]),
    })
    return true
  },
} satisfies BuildingDetail
