import type { Vec2 } from '../../geo'
import { casement, gableWall, iron, leaf, type Part } from '../regional/mawsonJoinery'
import { pipe, plain, range } from '../regional/mawsonTerraces'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Small workshop on the north side of Felton Street, with a steep slate
// roof, a boarded loft opening and pale blue joinery. Seen at an angle in
// May 2020. Its use and number are unknown, and the back is an estimate.
// https://capturingcambridge.org/petersfield/felton-street/
const brick = 'stock:#c0b799',
  blue = '#a9c3d4',
  dark = '#2c3034'
const eaves = 3.3,
  rise = 2.2

export default {
  id: 'w134707625',
  name: 'Felton Street workshop',
  partOf: 'w134707622',
  view: [1237.6, 525.2, 1244.4, 525.2, 2.4],
  mass(k, site) {
    const [b, c, d, a] = site.points
    range(k, site, {
      plan: [a, b, c, d],
      eaves,
      rise,
      ridge: 'across',
      wall: brick,
      attic: 'front',
      ridgeTile: '#4d4b4c',
      front(w, base, h, grade) {
        const loft: Part = {
          hole: opening(-0.35, 0.46, 3.42, 4.42, 0.12),
          draw(k) {
            k.box(-0.35, 3.92, -0.1, 0.46, 1, 0.04, dark)
            for (const x of [-0.115, 0, 0.115]) k.box(-0.35 + x, 3.92, -0.078, 0.012, 0.96, 0.006, '#15181a')
          },
        }
        gableWall(
          k,
          w,
          base,
          h,
          rise,
          brick,
          [
            loft,
            casement(-1.35, 0.95, 1.3, 0.95, 3, 0, { paint: blue, sill: blue }),
            {
              hole: opening(1.72, 2.05, base, 2.1, 0.14),
              draw(k) {
                const floor = grade(1.72) + 0.04
                leaf(k, 1.14, floor, -0.1, 0.84, 2.02 - floor, blue, 'glazed')
                panel(k, 2.17, 1.45, -0.1, 1.12, 1.16, 'glass:#4a5a66', 0.95, 0.7)
                k.box(2.17, (0.85 + base) / 2, -0.08, 1.12, 0.85 - base, 0.08, dark)
                for (const x of [1.6, 2.17, 2.7]) k.box(x, 1.46, -0.07, 0.07, 1.22, 0.07, blue)
                k.box(1.72, 2.06, -0.06, 2.05, 0.08, 0.12, blue)
              },
            },
          ],
          '#aea387'
        )
        k.box(1.72, 2.22, 0.03, 2.3, 0.26, 0.08, blue)
        // Black weatherboarding fills the south-east half of the gable.
        const slope = (x: number) => h + rise * (1 - (2 * x) / w) - 0.12
        const l = 0.86,
          r = 2.82,
          z = 0.026
        const board = (p: Vec2, q: Vec2, s: Vec2) =>
          k.tri([p[0], p[1], z], [q[0], q[1], z], [s[0], s[1], z], dark)
        board([l, 2.35], [r, 2.35], [r, slope(r)])
        board([l, 2.35], [r, slope(r)], [l, slope(l)])
        for (const x of [1.22, 1.62, 2.02, 2.42])
          k.box(x, (2.4 + slope(x)) / 2, z + 0.004, 0.014, slope(x) - 2.45, 0.008, '#14171a')
        k.box(l, (2.35 + slope(l)) / 2, 0.03, 0.06, slope(l) - 2.35, 0.06, blue)
        panel(k, 1.14, 3.2, 0.035, 0.36, 1.3, 'glass:#54707f', 0.95, 0.75)
        for (const x of [0.96, 1.32]) k.box(x, 3.2, 0.04, 0.05, 1.36, 0.04, blue)
        k.box(-w / 2 + 0.2, 1.95, 0.03, 0.09, 0.28, 0.05, iron)
      },
      left(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        pipe(k, w / 2 - 0.1, base, h)
      },
      right: plain(k, brick),
      back: plain(k, brick, () => [casement(0, 1.1, 1.4, 1.1, 2, 0)]),
    })
    return true
  },
} satisfies BuildingDetail
