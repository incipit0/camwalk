import { bay, door, lintel, plate, sash, white } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { mix } from './botolphMasonry'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 9 Mawson Road, Rock Cottage. The 2020 view shows a white framed upper
// floor with brick panels and a slate-roofed bay below. The left half of
// the front, its door and all of the back are estimates.
// https://capturingcambridge.org/petersfield/mawson-road/5-mawson-road/
const brick = 'stock:#cbc3a4'

export default {
  id: 'w134835581',
  name: '9 Mawson Road',
  view: [1249.2, 439.4, 1252.6, 442.6, 2.9],
  mass(k, site) {
    const p = site.points
    const inner = mix(p[4], p[3], 0.735)
    range(k, site, {
      plan: [p[4], p[5], p[0], inner],
      eaves: 5.6,
      rise: 2.5,
      wall: brick,
      ridgeTile: '#5c5654',
      front(w, base, h, grade) {
        plain(
          k,
          brick,
          () => [
            sash(0, 3.72, 1.14, 1.45, { bars: 2 }),
            door(-1.42, 0.95, 2.38, grade(-1.42), base, '#3b4a44', { head: lintel(0.24, 0.12) }),
          ],
          '#e6e2d6'
        )(w, base, h, grade)
        // Raised white bands frame the window and a brick panel each side.
        const band = (x: number, y: number, a: number, b: number) =>
          plate(
            k,
            [
              [x - a / 2, y - b / 2],
              [x + a / 2, y - b / 2],
              [x + a / 2, y + b / 2],
              [x - a / 2, y + b / 2],
            ],
            0,
            0.035,
            white
          )
        band(0, 3.54, w - 0.04, 0.2)
        band(0, 5.36, w - 0.04, 0.26)
        for (const s of [-1, 1]) {
          band(s * 0.79, 4.44, 0.4, 1.6)
          band(s * (w / 2 - 0.13), 4.44, 0.24, 1.6)
        }
        bay(k, 0.95, grade(0.95), {
          w: 2.1,
          front: 1.66,
          out: 0.34,
          head: 2.42,
          roof: 3.42,
          bars: 2,
          dado: 'paintedStock:#eeeae0',
          columns: false,
        })
        k.sign(-0.68, 1.92, 0.012, 0.36, 0.13, 'ROCK COTTAGE', '#e9e4d6', '#2d3338', 0, {
          font: 'Georgia,serif',
          height: 0.4,
          border: true,
          pixelsPerMetre: 700,
        })
        stack(k, w / 2 - 0.02, -4.1, h + 1.7, h + 3.4, brick, 4)
        pipe(k, w / 2 - 0.07, base, h)
      },
    })
    range(k, site, {
      plan: [p[2], p[3], inner, p[1]],
      eaves: 3.6,
      rise: 1.1,
      ridge: 'across',
      wall: brick,
      back: false,
      front: plain(k, brick, () => [sash(0, 0.9, 1.3, 1.3)]),
      left(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        plainSash(k, 0, 1.6, 0.004, 1, 1.2)
      },
    })
    return true
  },
} satisfies BuildingDetail
