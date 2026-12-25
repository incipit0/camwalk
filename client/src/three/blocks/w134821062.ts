import { door, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 20 Mawson Road, white painted brick beside the former butcher's. The
// 2020 view is oblique. Opening positions and the round door head are
// estimates, and the roof keeps the shared line in the photograph.
// https://capturingcambridge.org/petersfield/mawson-road/12-mawson-road/
const coat = 'paintedStock:#f0eee7'

export default {
  id: 'w134821062',
  name: '20 Mawson Road',
  view: [1243.4, 456.4, 1238.2, 456.8, 2.9],
  mass(k, site) {
    const [a, b, c, d] = site.points
    range(k, site, {
      plan: [a, b, c, d],
      eaves: 5.55,
      rise: 2.4,
      wall: coat,
      ridgeTile: '#5c5654',
      join: 'right',
      right: false,
      front(w, base, h, grade) {
        plain(
          k,
          coat,
          () => [
            sash(-1.45, 3.6, 0.86, 1.42, { bars: 2 }),
            sash(1.35, 3.6, 0.86, 1.42, { bars: 2 }),
            sash(-1.05, 0.8, 1.1, 1.6, { bars: 2 }),
            door(1.75, 0.9, 2.44, grade(1.75), base, '#4a5a68'),
          ],
          '#e3e0d6'
        )(w, base, h, grade)
        stack(k, 0.32 - w / 2, -3.8, h + 1.5, h + 3.2, 'stock:#a99d88', 4)
        pipe(k, 0.12 - w / 2, base, h)
      },
      left: plain(k, coat),
      back(w, base, h, grade) {
        plain(k, coat)(w, base, h, grade)
        plainSash(k, 0, 4.2, 0.004, 0.9, 1.2)
        plainSash(k, -1, 1.6, 0.004, 1.1, 1.3)
      },
    })
    return true
  },
} satisfies BuildingDetail
