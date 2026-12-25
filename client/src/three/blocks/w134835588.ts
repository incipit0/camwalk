import { bay, door, gauge, lintel, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 13 Mawson Road. The bay is on the left and a tall dark door on the right,
// under a zigzag of red and white brick. The view of 28 July 2023 faces
// the house, and the 2011 appraisal praises its complete joinery. The front
// garden with its roses has no room on the mapped plot. The rear is an
// estimate.
// https://www.geograph.org.uk/photo/7906796
// https://democracy.cambridge.gov.uk/documents/s4070/Mill%20Road%20and%20St%20Matthews%20CAA.pdf
const brick = 'stock:#d2c8a8',
  red = '#a3634e',
  pale = '#d9d0bb'
const head = gauge(['#a8674f', '#985a45'], 0.09, 0.22)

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
            sash(-0.65, 3.98, 0.94, 1.42, { head, bars: 2 }),
            sash(1.7, 3.98, 0.84, 1.42, { head, bars: 2 }),
            door(1.96, 0.96, 2.76, grade(1.96), base, '#2b201f', {
              head: lintel(0.28, 0.1, 0, '#e4dac4'),
              frame: '#3a2c2a',
            }),
          ],
          '#a89c86'
        )(w, base, h, grade)
        // Red zigzag on a white course, between two red strings.
        for (const y of [5.6, 5.88]) k.box(0, y, 0.004, w, 0.05, 0.03, red)
        k.box(0, 5.74, 0.0, w, 0.23, 0.02, pale)
        const n = 32,
          step = w / n,
          tilt = Math.atan2(0.17, step)
        for (let i = 0; i < n; i++)
          k.box(
            (i + 0.5) * step - w / 2,
            5.74,
            0.008,
            Math.hypot(step, 0.17),
            0.062,
            0.02,
            red,
            0,
            0,
            i % 2 ? tilt : -tilt
          )
        for (const y of [3.92, 3.62]) k.box(0, y, 0.004, w, 0.07, 0.03, red)
        bay(k, -0.68, grade(-0.68), {
          w: 2.5,
          front: 1.24,
          out: 0.34,
          sill: 0.98,
          head: 2.72,
          roof: 3.72,
          tint: '#ece2c8',
          bars: 2,
          dado: brick,
          columns: false,
        })
        pipe(k, 1.09, 3.6, h)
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
