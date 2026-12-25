import { door, lintel, sash, wall, type Part } from '../regional/mawsonJoinery'
import { mawsonStreet } from '../regional/mawsonLanes'
import { pipe, plain, range, soot, stack } from '../regional/mawsonTerraces'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 2–16 Mawson Road. Eight small cottages, one sash over one sash with
// the doors at the party lines. Nos. 10–16 follow the closer 2020 view,
// Nos. 2–8 a distant one that shows a cream and a pale blue front.
// https://capturingcambridge.org/petersfield/mawson-road/12-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/2-mawson-road/
type Cottage = { door: number; window: number; w: number; paint: string; coat?: string; frame?: string }
// In order from No. 16 at Mill Street to No. 2.
const row: Cottage[] = [
  { door: -1.42, window: 0.68, w: 0.78, paint: '#6e352b', coat: 'paintedStock:#f1efe8', frame: '#33373a' },
  { door: 1.5, window: -0.5, w: 0.92, paint: '#c4d3d8' },
  { door: -1.42, window: 0.62, w: 1.16, paint: '#8d8b86' },
  { door: 1.5, window: -0.6, w: 1.16, paint: '#4a5450' },
  { door: 1.32, window: -0.62, w: 0.92, paint: '#a5cbcb', coat: 'paintedStock:#c6dedc' },
  { door: 1.32, window: -0.62, w: 0.92, paint: '#ddd4b0', coat: 'paintedStock:#efe5c4' },
  { door: -1.36, window: 0.62, w: 0.92, paint: '#e4e2da' },
  { door: -1.36, window: 0.7, w: 0.92, paint: '#5d2c2b' },
]
const dark = 'stock:#bdb59a'

export default {
  id: 'w134834433',
  name: '2–16 Mawson Road',
  view: [1251.8, 436.8, 1250.4, 432.8, 2.4],
  mass(k, site) {
    const [a, b, back, , c] = site.points
    range(k, site, {
      plan: [a, b, back, c],
      eaves: 4.9,
      rise: 2.2,
      wall: soot,
      ridgeTile: '#5c5654',
      front(w, base, h, grade) {
        const unit = w / row.length
        for (const [i, home] of row.entries()) {
          const x = (i + 0.5) * unit - w / 2,
            coat = home.coat
          const plainHead = i === 0 || !!coat
          const head = plainHead ? undefined : lintel(0.25, 0.14)
          const parts: Part[] = [
            sash(home.window, 0.74, home.w, 1.52, {
              head,
              bars: i === 2 || i === 3 ? 1 : 2,
              paint: home.frame,
            }),
            sash(home.window, 3.2, home.w, 1.44, {
              bars: i === 2 || i === 3 ? 1 : 2,
              paint: home.frame,
              sill: coat && i ? coat.slice(13) : undefined,
            }),
            door(home.door, 0.82, 2.28, grade(x + home.door), base, home.paint, {
              light: i ? 0.3 : 0,
              head: plainHead ? undefined : lintel(0.25, home.w > 1 ? 0.12 : 0.08),
            }),
          ]
          k.at(x, 0, 0, 0, () => {
            wall(k, unit, base, h, coat ?? (i > 5 ? dark : soot), parts, coat ? coat.slice(13) : '#e4e0d4')
            if (coat) k.box(0, h - 0.17, 0.02, unit, 0.1, 0.06, coat.slice(13))
          })
          if (i % 2) stack(k, x + unit / 2 - (i === 7 ? 0.36 : 0), -3.8, h + 1.4, h + 3.15, dark, 4, { row: 1 })
          if (i === 1 || i === 3 || i === 5) pipe(k, x + unit / 2, base, h)
        }
        pipe(k, 0.09 - w / 2, base, h)
      },
      left: plain(k, soot, () => [sash(-1.7, 1.3, 0.9, 1.15)], '#e4e0d4'),
      right: plain(k, dark),
      back(w, base, h, grade) {
        plain(k, soot)(w, base, h, grade)
        for (let i = 0; i < 8; i++) {
          const x = (i - 3.5) * (w / 8)
          plainSash(k, x - 0.7, 3.9, 0.004, 0.85, 1.2)
          plainSash(k, x + 0.6, 1.55, 0.004, 1, 1.3)
        }
      },
    })
    mawsonStreet(k)
    return true
  },
} satisfies BuildingDetail
