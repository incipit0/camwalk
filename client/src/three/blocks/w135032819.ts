import { casement, iron, leaf, plate, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range } from '../regional/mawsonTerraces'
import { opening } from './botolphMasonry'
import type { BuildingDetail } from './types'
import type { Vec2 } from '../../geo'

// The modern house behind the Mill Road corner. The 2009 and 2020 views
// show pale brick, blue-green windows and door, an arched yard gate and a
// hipped slate roof. Its house number is not confirmed.
// https://www.geograph.org.uk/photo/6713703
// https://capturingcambridge.org/petersfield/mawson-road/2-mawson-road/
const brick = 'stock:#f3dcb9',
  teal = '#6f9d99',
  sill = 'stone:#d8c3a0'

export default {
  id: 'w135032819',
  name: 'Mawson Road corner house',
  partOf: 'w134834433',
  view: [1264, 412.2, 1261.8, 409.2, 2.7],
  mass(k, site) {
    const p = site.points
    const corner: Vec2 = [1258.5, 403.2]
    const pair = { bars: 1 as const, paint: teal, sill, depth: 0.08 }
    range(k, site, {
      plan: [p[2], p[3], corner, p[1]],
      eaves: 5.4,
      rise: 1.7,
      ridge: 'hip',
      wall: brick,
      ridgeTile: '#6b625c',
      front(w, base, h, grade) {
        plain(
          k,
          brick,
          () => [
            sash(-1.5, 3.42, 0.74, 1.36, pair),
            sash(-0.58, 3.42, 0.74, 1.36, pair),
            sash(1.42, 3.42, 0.74, 1.36, pair),
            sash(-1.5, 0.92, 0.74, 1.4, pair),
            sash(-0.58, 0.92, 0.74, 1.4, pair),
            {
              hole: opening(1.36, 0.92, base, 2.32, 0.1),
              draw(k) {
                const floor = grade(1.36) + 0.04
                leaf(k, 1.36, floor, -0.08, 0.9, 2.28 - floor, teal)
                k.box(1.36, 1.78, -0.05, 0.26, 0.42, 0.02, 'glass:#566b70')
                k.box(1.36, (floor + base) / 2, -0.02, 0.96, floor - base, 0.2, sill)
              },
            },
          ],
          '#d2bd9a'
        )(w, base, h, grade)
        for (const y of [3.37, 0.87]) k.box(-1.04, y, 0.02, 1.9, 0.09, 0.14, sill)
        for (const x of [-1.04, 1.42]) k.box(x, 4.88, 0.006, x < 0 ? 1.8 : 0.92, 0.2, 0.03, 'stock:#dcbf97')
        k.box(-1.04, 2.42, 0.006, 1.8, 0.2, 0.03, 'stock:#dcbf97')
      },
      right(w, base, h, grade) {
        plain(
          k,
          brick,
          () => [casement(0.5, 3.5, 0.72, 1.1, 1, 0.62, { paint: teal, sill, depth: 0.08 })],
          '#d2bd9a'
        )(w, base, h, grade)
        pipe(k, 1.5, base, h)
        // Globe lamp beside the yard gate.
        k.ball(-1.8, 2.7, 0.18, 0.13, 0.13, 0.13, '#efe9d8')
        k.box(-1.8, 2.7, 0.04, 0.08, 0.08, 0.1, iron)
      },
      back: plain(k, brick, () => [sash(-1.4, 3.5, 0.8, 1.2, pair), sash(1.4, 3.5, 0.8, 1.2, pair)], '#d2bd9a'),
      left: plain(k, brick, () => [sash(0.6, 3.5, 0.8, 1.2, pair)], '#d2bd9a'),
    })
    // A brick screen with a round-headed boarded gate closes the yard.
    range(k, site, {
      plan: [p[4], p[5], p[6], corner],
      eaves: 2.55,
      rise: 0,
      ridge: 'flat',
      wall: brick,
      front(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        const x = -w / 2 + 0.72,
          floor = grade(x) + 0.03,
          r = 0.5
        const arch: [number, number][] = [
          [x - r, floor],
          [x + r, floor],
        ]
        for (let i = 0; i <= 8; i++)
          arch.push([x + r * Math.cos((i * Math.PI) / 8), 2.02 + 0.34 * Math.sin((i * Math.PI) / 8)])
        plate(k, arch, 0, 0.03, teal)
        for (let i = 1; i < 7; i++) k.box(x - r + i / 7, 1.12, 0.034, 0.012, 1.9, 0.006, '#4a716e')
        k.ball(x + 0.36, 1.08, 0.06, 0.035, 0.035, 0.035, iron)
      },
      left: false,
      back: false,
    })
    range(k, site, {
      plan: [p[9], p[0], [1259.15, 401.38], p[8]],
      eaves: 2.75,
      rise: 0,
      ridge: 'flat',
      wall: brick,
      front: plain(k, brick, () => [casement(-0.7, 1, 1.3, 1.2, 2, 0, { paint: teal, sill })], '#d2bd9a'),
    })
    return true
  },
} satisfies BuildingDetail
