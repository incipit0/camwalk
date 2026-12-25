import { door, gauge, sash } from '../regional/mawsonJoinery'
import { gault, pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { mix } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Small house on Mill Street behind No. 18 Mawson Road. No photograph was
// found. A plain gault front with one sash on each floor is an estimate
// from the 2022 surface and the neighbouring houses. Number unknown.
const head = gauge(['stock:#d5c49f', 'stock:#c4b28d'])

export default {
  id: 'w134821057',
  name: 'Mill Street house by Mawson Road',
  partOf: 'w134821060',
  view: [1237.4, 443.6, 1233.8, 445.4, 2.7],
  mass(k, site) {
    const [back, a, b, end] = site.points
    const l = mix(a, back, 0.62),
      r = mix(b, end, 0.62)
    range(k, site, {
      plan: [a, b, r, l],
      eaves: 5,
      rise: 1.9,
      wall: gault,
      front(w, base, h, grade) {
        plain(
          k,
          gault,
          () => [
            sash(-0.7, 0.85, 1, 1.5, { head, bars: 2 }),
            sash(-0.7, 3.2, 0.9, 1.35, { head, bars: 2 }),
            door(1.25, 0.9, 2.35, grade(1.25), base, '#3c4c55', { head }),
          ],
          '#cdbd9b'
        )(w, base, h, grade)
        pipe(k, 0.1 - w / 2, base, h)
        stack(k, w / 2 - 0.34, -2.9, h + 1.1, h + 2.85, gault, 3)
      },
      back: plain(k, gault, () => [sash(0.6, 3.2, 0.9, 1.2, { head })], '#cdbd9b'),
    })
    range(k, site, {
      plan: [l, r, end, back],
      eaves: 2.6,
      rise: 1,
      ridge: 'across',
      wall: gault,
      front: false,
      back: plain(k, gault, () => [sash(0, 0.9, 1.2, 1.2)], '#cdbd9b'),
    })
    return true
  },
} satisfies BuildingDetail
