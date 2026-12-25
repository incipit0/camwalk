import { bay, door, lintel, sash, wall, white, type Part } from '../regional/mawsonJoinery'
import { pipe, plain, range, red, stack } from '../regional/mawsonTerraces'
import type { BuildingDetail } from './types'

// 28 and 30 Mawson Road, a red-brick pair. The 1891 census lists households
// at both numbers. The 2020 view north gives the two outer bays, the paired
// lights above and the doors in the middle.
// https://capturingcambridge.org/petersfield/mawson-road/28-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/30-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/38-mawson-road/
const cream = '#ece2cb'

export default {
  id: 'w134834428',
  name: '28–30 Mawson Road',
  view: [1230.4, 485, 1226.2, 480.6, 3],
  mass(k, site) {
    const p = site.points
    range(k, site, {
      plan: [p[2], p[3], p[4], p[1]],
      eaves: 5.95,
      rise: 2.5,
      wall: red,
      front(w, base, h, grade) {
        const parts: Part[] = []
        for (const s of [-1, 1]) {
          parts.push(
            door(s * 0.72, 0.94, 2.5, grade(s * 0.72), base, s < 0 ? '#54413a' : '#39454f', { light: 0.36 }),
            sash(s * 1.02, 3.86, 0.78, 1.5, { bars: 1, head: lintel(0.24, 0.12) })
          )
          for (const u of [-0.5, 0.5]) parts.push(sash(s * 3.42 + u, 3.86, 0.78, 1.5, { bars: 1 }))
        }
        wall(k, w, base, h, red, parts, '#e6e0d2')
        lintel(0.24, 0.1)(k, 0, 2.5, 2.4)
        for (const s of [-1, 1]) {
          const x = s * 3.42
          lintel(0.24, 0.12)(k, x, 5.36, 1.78)
          k.box(x, 3.81, 0.03, 2, 0.1, 0.16, white)
          // Stone colonnette between the paired lights.
          k.box(x, 4.61, -0.02, 0.22, 1.5, 0.08, white)
          k.cyl(x, 4.58, 0.04, 0.05, 0.05, 1.24, white, 10)
          for (const y of [3.93, 5.24]) k.box(x, y, 0.04, 0.17, 0.12, 0.13, white)
          const tint = s < 0 ? cream : white
          bay(k, x, grade(x), {
            w: 2.7,
            front: 1.62,
            out: 0.36,
            sill: 0.8,
            head: 2.6,
            roof: 3.52,
            tint,
            bars: 1,
            dado: red,
            columns: false,
          })
          for (const u of [-0.55, 0.55]) k.box(x + u, 0.7, 0.32, 0.12, 0.2, 0.18, tint)
          k.box(x, 2.99, 0.4, 1.3, 0.2, 0.03, tint)
          k.box(x, 2.99, 0.412, 1.1, 0.12, 0.02, s < 0 ? '#ddd2b8' : '#e2ddd0')
          k.box(x, 1.7, 0.33, 0.14, 1.75, 0.12, tint)
          stack(k, s * (w / 2 - 0.4), -3.6, h + 1.5, h + 3.35, red, 4, { pot: '#b0593f' })
        }
        k.box(0, h - 0.22, 0.02, w, 0.1, 0.07, 'brick:#a96c5f')
        pipe(k, 0, base, h)
      },
      back: plain(k, red, () => [-3.4, -1, 1, 3.4].map((x) => sash(x, 3.7, 0.85, 1.3)), '#e6e0d2'),
    })
    range(k, site, {
      plan: [p[6], p[7], p[0], p[5]],
      eaves: 4.6,
      rise: 1.6,
      wall: red,
      back: false,
      front: plain(k, red, () => [
        sash(-1.9, 0.9, 1.1, 1.4),
        sash(1.9, 0.9, 1.1, 1.4),
        sash(-1.9, 3, 0.85, 1.15),
        sash(1.9, 3, 0.85, 1.15),
      ]),
    })
    return true
  },
} satisfies BuildingDetail
