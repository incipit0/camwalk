import { door, iron, lintel, plate, ring, sash, sashes, white } from '../regional/mawsonJoinery'
import { gault, pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// 26 Mawson Road, once the end house beside a florist's glasshouses. The
// white bay with its pierced cornice, round-headed door and gable stack
// appear in the photograph of about 1900. The 2020 view south shows the
// bay still in place. The projection is reduced to fit the mapped street.
// https://capturingcambridge.org/petersfield/mawson-road/26-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/38-mawson-road/
const tint = 'stock:#dccfb1'

export default {
  id: 'w134834429',
  name: '26 Mawson Road',
  view: [1234.8, 475.6, 1229.9, 472.4, 2.8],
  mass(k, site) {
    const [a, b, c, d] = site.points
    range(k, site, {
      plan: [a, b, c, d],
      eaves: 5,
      rise: 2.3,
      wall: tint,
      front(w, base, h, grade) {
        const floor = grade(1.42)
        plain(
          k,
          tint,
          () => [
            sash(-0.85, 3.32, 0.95, 1.4, { bars: 2, head: lintel(0.2, 0.1) }),
            door(1.42, 0.86, 2.66, floor, base, '#2d3f48', { light: 0.5 }),
          ],
          '#cdbd9b'
        )(w, base, h, grade)
        ring(k, 1.42, 2.24, 0.42, 0.62, -0.12, 0.05, 'stone:#d9cba9')
        plate(
          k,
          [
            [1.36, 2.62],
            [1.48, 2.62],
            [1.53, 2.95],
            [1.31, 2.95],
          ],
          0,
          0.11,
          'stone:#e2d5b5'
        )
        // Square bay on a brick base, with two sashes and narrow returns.
        const x = -0.95,
          half = 0.98,
          out = 0.3,
          sill = 0.95,
          head = 2.5
        k.box(x, (sill + base) / 2, out / 2, 2 * half, sill - base, out, tint)
        k.box(x, sill, out / 2 + 0.03, 2 * half + 0.1, 0.1, out + 0.08, white)
        k.box(x, head + 0.13, out / 2, 2 * half, 0.28, out, white)
        k.box(x, 2.99, out / 2 + 0.05, 2 * half + 0.2, 0.09, out + 0.12, white)
        k.box(x, 2.85, out / 2 - 0.01, 2 * half - 0.02, 0.2, out, white)
        for (let i = 0; i < 9; i++) {
          const u = x + (i - 4) * 0.205
          k.cyl(u, 2.855, out + 0.006, 0.062, 0.062, 0.02, '#5e5a52', 12, Math.PI / 2)
          k.box(u, 2.855, out + 0.014, 0.014, 0.12, 0.016, white)
          k.box(u, 2.855, out + 0.014, 0.12, 0.014, 0.016, white)
        }
        for (const s of [-1, 0, 1])
          k.box(x + s * (half - 0.09), (sill + head) / 2, out - 0.07, 0.18, head - sill, 0.14, white)
        k.at(0, 0, out, 0, () => {
          for (const s of [-1, 1]) sashes(k, opening(x + s * 0.445, 0.72, sill + 0.05, head, 0.1), 1)
        })
        for (const s of [-1, 1])
          k.at(x + s * half, 0, out / 2, (s * Math.PI) / 2, () => {
            panel(k, 0, (sill + head) / 2, 0.004, out, head - sill, white)
            panel(k, 0, (sill + head) / 2, 0.012, out - 0.16, head - sill - 0.16, 'glass:#354153')
          })
        k.box(x, 3.045, out / 2, 2 * half + 0.1, 0.03, out + 0.06, 'metal:#8f969d')
        k.box(x + half + 0.05, 1.5, 0.08, 0.05, 2.8, 0.05, iron)
        stack(k, 0.36 - w / 2, -3.7, h + 1.4, h + 3.35, tint, 3, { d: 1.15 })
        pipe(k, w / 2 - 0.09, base, h)
      },
      back: plain(k, tint, () => [sash(-0.9, 3.2, 0.85, 1.3), sash(0.9, 0.9, 1.1, 1.3)], '#cdbd9b'),
      left: plain(k, gault),
    })
    return true
  },
} satisfies BuildingDetail
