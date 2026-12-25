import { door, lintel, sash, slate, white, joinery, plate, type Part } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 1–7 Mawson Road, four cottages straight onto the pavement. Nos. 3–7
// follow the 2020 view south, with paired doors under a shared lintel and
// a three-part window at No. 5. No. 1 mirrors No. 3 as an estimate. The
// rear wings are plain and lower. The rendered end beside No. 9 follows the
// view of 9 April 2026.
// https://capturingcambridge.org/petersfield/mawson-road/5-mawson-road/
// https://www.geograph.org.uk/photo/8292934
const brick = 'stock:#d3cba9'
const head = lintel(0.26, 0.17)
const eaves = 5.1

export default {
  id: 'w134835586',
  name: '1–7 Mawson Road',
  view: [1256.4, 424.8, 1257, 430.6, 2.5],
  mass(k, site) {
    const p = site.points
    range(k, site, {
      plan: [p[10], p[11], p[0], p[9]],
      eaves,
      rise: 2.3,
      wall: brick,
      ridgeTile: '#5c5654',
      front(w, base, h, grade) {
        const unit = w / 4,
          at = (i: number) => (i - 1.5) * unit
        const parts: Part[] = []
        const paints = ['#3f5a52', '#8a8f8c', '#2f8d96', '#4b4a56']
        for (let i = 0; i < 4; i++) {
          // The doors meet at the party line of each pair.
          const s = i % 2 ? -1 : 1,
            x = at(i),
            d = x + s * 1.84
          parts.push(door(d, 0.92, 2.3, grade(d), base, paints[i]))
          if (i !== 2)
            parts.push(sash(x - s * 0.48, 0.74, i < 2 ? 1.3 : 1.06, 1.58, { head, bars: i < 2 ? 1 : 'margin' }))
          else
            for (const [u, v, bars] of [
              [-0.99, 0.32, 1],
              [-0.48, 0.66, 2],
              [0.03, 0.32, 1],
            ] as const)
              parts.push(sash(x + u, 0.74, v, 1.58, { bars }))
          for (const u of [-0.95, 0.83])
            parts.push(sash(x + (s > 0 ? u : -u), 3.52, i < 2 ? 0.92 : 0.8, 1.42, { bars: i < 2 ? 1 : 2 }))
        }
        plain(k, brick, () => parts, '#e6e2d6')(w, base, h, grade)
        for (const x of [at(0.5), at(2.5)]) lintel(0.26, 0)(k, x, 2.3, 2.3)
        head(k, at(2) - 0.48, 2.32, 1.38)
        for (const x of [-0.75, -0.2]) k.box(at(2) + x, 1.53, -0.05, 0.19, 1.58, 0.1, joinery)
        plate(
          k,
          [
            [at(1.5) + 0.06, h - 0.24],
            [w / 2, h - 0.24],
            [w / 2, h - 0.11],
            [at(1.5) + 0.06, h - 0.11],
          ],
          0,
          0.022,
          white
        )
        for (const i of [1, 2, 3]) stack(k, at(i - 0.5), -3.95, h + 1.6, h + 3.25, brick, 4)
        pipe(k, at(1.5), base, h)
        pipe(k, w / 2 - 0.1, base, h)
      },
      right(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        // Smooth white render where the end wall stands in front of No. 9.
        k.box(-w / 2 + 0.92, (h + base) / 2, 0.006, 1.84, h - base, 0.035, '#ece8de')
      },
      left: plain(k, brick),
      back(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        for (let i = 0; i < 4; i++) plainSash(k, (i - 1.5) * (w / 4) + 0.6, 4.15, 0.004, 0.9, 1.2)
      },
    })
    // One two-storey outshot and a longer single-storey range at the back.
    range(k, site, {
      plan: [p[2], p[3], p[4], p[1]],
      eaves: 4.1,
      rise: 1.1,
      wall: brick,
      roof: slate,
      back: false,
      front: plain(k, brick, () => [sash(-1.4, 0.9, 1, 1.3), sash(1.4, 0.9, 1, 1.3), sash(0, 2.75, 0.8, 1)]),
    })
    range(k, site, {
      plan: [p[6], p[7], p[8], p[5]],
      eaves: 2.8,
      rise: 1.3,
      ridge: 'across',
      wall: brick,
      back: false,
      front: plain(k, brick, () => [sash(-1.5, 0.9, 1.2, 1.3), sash(1.5, 0.9, 1.2, 1.3)]),
    })
    return true
  },
} satisfies BuildingDetail
