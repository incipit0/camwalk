import { bay, door, lintel, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { mix } from './botolphMasonry'
import type { BuildingDetail } from './types'

// 11 Mawson Road. The distant 2020 view shows two sashes in one stone
// surround and a bay behind the hedge. The door, the ground floor and
// the rear are estimates.
// https://capturingcambridge.org/petersfield/mawson-road/5-mawson-road/
const brick = 'stock:#cdc4a6',
  stone = 'stone:#d3c7ac'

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
            sash(-1.02, 3.68, 0.78, 1.5, { sill: stone }),
            sash(0.02, 3.68, 0.78, 1.5, { sill: stone }),
            door(1.74, 0.95, 2.42, grade(1.74), base, '#59423a', { head: lintel(0.26, 0.14, 0, stone) }),
          ],
          stone
        )(w, base, h, grade)
        for (const x of [-1.53, -0.5, 0.53]) k.box(x, 4.43, 0, 0.24, 1.5, 0.1, stone)
        k.box(-0.5, 5.28, 0.012, 2.36, 0.22, 0.13, stone)
        k.box(-0.5, 3.6, 0.02, 2.4, 0.15, 0.17, stone)
        bay(k, -0.6, grade(-0.6), {
          w: 2.5,
          front: 1.5,
          out: 0.34,
          roof: 3.42,
          tint: '#dcd2ba',
          bars: 2,
          dado: brick,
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
