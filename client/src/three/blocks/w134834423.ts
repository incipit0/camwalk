import { door, gauge, sash, wall, type Part } from '../regional/mawsonJoinery'
import { garden, gardenDepth, gault, pipe, plain, range, stack } from '../regional/mawsonTerraces'
import type { BuildingDetail } from './types'

// The pair next to No. 26, probably 22 and 24 Mawson Road. There is no
// photograph of the front. The mirrored gault elevation follows the
// adjoining rows and the measured roof, and is an estimate throughout.
const tint = 'stock:#dccfb1'
const head = gauge(['stock:#d2c19c', 'stock:#bfae8a'])

export default {
  id: 'w134834423',
  name: 'Pair by 26 Mawson Road',
  partOf: 'w134834429',
  view: [1236.8, 467.8, 1232.4, 465, 2.8],
  mass(k, site) {
    const p = site.points
    range(k, site, {
      plan: [p[2], p[3], p[4], p[1]],
      eaves: 5.5,
      rise: 2.4,
      wall: tint,
      front(w, base, h, grade) {
        const parts: Part[] = []
        for (const s of [-1, 1])
          parts.push(
            sash(s * 3, 0.82, 1.1, 1.55, { head, bars: 2 }),
            door(s * 0.95, 0.94, 2.42, grade(s * 0.95), base, s > 0 ? '#5d3632' : '#33504c', { head }),
            sash(s * 3, 3.55, 0.9, 1.45, { head, bars: 2 }),
            sash(s * 1.05, 3.55, 0.9, 1.45, { head, bars: 2 })
          )
        wall(k, w, base, h, tint, parts, '#cdbd9b')
        pipe(k, 0, base, h)
        // The mapped fronts stand a little behind the footway, so pave up to the doors.
        garden(k, -w / 2, w / 2, gardenDepth('w143954794', p[2], p[3]), { gate: [-w / 2, w / 2] })
        for (const s of [-1, 1]) stack(k, s * (w / 2 - 0.34), -3.55, h + 1.6, h + 3.3, tint, 4)
      },
      back: plain(k, tint, () => [-3, 0.4, 3].map((x) => sash(x, 3.5, 0.85, 1.3, { head })), '#cdbd9b'),
    })
    range(k, site, {
      plan: [p[6], p[7], p[0], p[5]],
      eaves: 3.2,
      rise: 1.2,
      wall: gault,
      back: false,
      front: plain(k, gault, () => [sash(-1.3, 0.9, 1.1, 1.3), sash(1.3, 0.9, 1.1, 1.3)], '#cdbd9b'),
    })
    return true
  },
} satisfies BuildingDetail
