import { bay, door, gauge, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 13 Mawson Road. The 2011 appraisal describes red and white brickwork
// below the eaves and unusually complete joinery. The 2020 view gives the
// two arched sashes and the cream bay. The door and the rear are estimates.
// https://democracy.cambridge.gov.uk/documents/s4070/Mill%20Road%20and%20St%20Matthews%20CAA.pdf
// https://capturingcambridge.org/petersfield/mawson-road/5-mawson-road/
const brick = 'stock:#d2c8a8',
  red = 'brick:#cf8877',
  pale = 'stock:#fff3d8'
const head = gauge(['brick:#cf8877', 'brick:#b87464'], 0.09, 0.22)

export default {
  id: 'w134835588',
  name: '13 Mawson Road',
  view: [1244.3, 448.6, 1248.4, 452.2, 3],
  mass(k, site) {
    const [back, side, a, b] = site.points
    range(k, site, {
      plan: [a, b, back, side],
      eaves: 5.95,
      rise: 2.2,
      wall: brick,
      ridgeTile: '#5c5654',
      front(w, base, h, grade) {
        plain(
          k,
          brick,
          () => [
            sash(-0.86, 3.84, 0.86, 1.48, { head, bars: 2 }),
            sash(1.56, 3.84, 0.86, 1.48, { head, bars: 2 }),
            door(-1.98, 0.98, 2.5, grade(-1.98), base, '#3f4d3b', { head }),
          ],
          '#a89c86'
        )(w, base, h, grade)
        // Zigzag of red and pale headers between two red strings.
        const n = 38,
          step = w / n
        for (const y of [5.54, 5.82]) k.box(0, y, 0.004, w, 0.055, 0.03, red)
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 3; j++)
            k.box(
              (i + 0.5) * step - w / 2,
              5.605 + j * 0.075,
              0.002,
              step - 0.012,
              0.064,
              0.022,
              (i + (j === 1 ? 1 : 0)) % 2 ? red : pale
            )
        k.box(0, 3.42, 0.004, w, 0.07, 0.03, red)
        bay(k, 0.72, grade(0.72), {
          w: 2.9,
          front: 1.62,
          out: 0.34,
          head: 2.55,
          roof: 3.68,
          tint: '#e4d9bb',
          bars: 2,
          dado: brick,
        })
        stack(k, w / 2 - 0.35, -3.9, h + 1.5, h + 3.2, brick, 4)
        pipe(k, w / 2 - 0.08, base, h)
      },
      back(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        for (const [x, y] of [
          [-1.3, 4.3],
          [1.3, 4.3],
          [-1.3, 1.6],
        ])
          plainSash(k, x, y, 0.004, 1, 1.4)
      },
    })
    return true
  },
} satisfies BuildingDetail
