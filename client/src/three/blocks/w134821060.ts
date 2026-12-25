import { door, sash } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 18 Mawson Road at Mill Street. Redfarn the butcher had the shop here in
// about 1904. The front and the gable are now painted dark grey, with
// white sashes and a line of round tie plates above the ground floor.
// https://capturingcambridge.org/petersfield/mawson-road/18-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/12-mawson-road/
const grey = 'paintedStock:#6a6c71',
  trim = '#5f6166'

export default {
  id: 'w134821060',
  name: '18 Mawson Road',
  view: [1245.6, 451.8, 1241.4, 450.4, 3],
  mass(k, site) {
    const [a, b, c, d] = site.points
    range(k, site, {
      plan: [a, b, c, d],
      eaves: 5.55,
      rise: 2.4,
      wall: grey,
      ridgeTile: '#5c5654',
      join: 'left',
      left: false,
      front(w, base, h, grade) {
        const style = { bars: 2 as const, sill: '#eceae4' }
        plain(
          k,
          grey,
          () => [
            sash(-0.45, 3.6, 0.86, 1.42, style),
            sash(1.9, 3.6, 0.86, 1.42, style),
            sash(-0.45, 0.8, 0.92, 1.62, style),
            door(2.08, 0.86, 2.4, grade(2.08), base, '#e9e7e0'),
          ],
          trim
        )(w, base, h, grade)
        pipe(k, 0.1 - w / 2, base, h)
        stack(k, 0.35 - w / 2, -3.7, h + 1.5, h + 3.3, 'stock:#9f9482', 4)
      },
      right(w, base, h, grade) {
        plain(k, grey, () => [sash(-1.4, 1.22, 0.92, 1.46, { sill: '#eceae4' })], trim)(w, base, h, grade)
        for (const x of [-2.75, -1.95, -1.1, -0.2, 0.75]) {
          k.cyl(x, 3.04, 0.018, 0.13, 0.13, 0.03, '#3e4044', 14, Math.PI / 2)
          k.cyl(x, 3.04, 0.04, 0.035, 0.035, 0.03, '#2f3134', 8, Math.PI / 2)
        }
        k.sign(-2.45, 3.42, 0.02, 0.86, 0.16, 'MILL STREET', '#f1f0ea', '#202224', 0, {
          font: 'Arial,sans-serif',
          weight: 700,
          height: 0.62,
          border: true,
          pixelsPerMetre: 420,
        })
      },
      back(w, base, h, grade) {
        plain(k, grey)(w, base, h, grade)
        plainSash(k, -1.2, 4.2, 0.004, 0.9, 1.2)
      },
    })
    return true
  },
} satisfies BuildingDetail
