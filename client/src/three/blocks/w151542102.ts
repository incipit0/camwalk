import { deck, frame, opening, sliders } from '../regional/accordiaParts'
import { pierced, type Opening } from '../regional/ironworksParts'
import { walls, threshold } from '../regional/placeParts'
import { hip, mix } from '../regional/shaftesburyVillas'
import type { BuildingDetail } from './types'

// The Junior School is the former sixth form building south of Fitzwilliam Road.
// https://www.stephenperse.com/_site/data/files/documents/2023/parent-handbooks/E363B85AFA941A3A47F1726AF01EE019.pdf
// https://mynewterm.com/school/Stephen-Perse-Cambridge-Junior-School/918656354
// Eaves and ridge from the EA 2022 composite. Window groups, roof divisions,
// entrance position and lower links are estimates. View from the public pavement.
const stock = 'stock:#e5d8be',
  faience = 'stone:#cfc9b9',
  paint = 'metal:#336f71'
const h = 5.1
const model: BuildingDetail = {
  id: 'w151542102',
  name: 'Stephen Perse Junior School (Fitzwilliam Building)',
  aliases: ['Stephen Perse Cambridge Junior School', 'Fitzwilliam Building'],
  view: [930.4, 1574.05, 934.6, 1587.2, 2.9],
  eaves: h,
  roofRise: 2.2,
  wall: stock,
  roof: 'slate:#727b82',
  mass(k, site) {
    const p = site.points
    // Number of bays facing each straight run of wall, including the
    // returns of both links. The last two are the north and west elevations.
    const bays = [3, 2, 2, 2, 1, 2, 5, 0, 0, 2, 0, 1, 2, 4, 1, 6, 7, 7]
    walls(k, site, h, (face, foot, i) => {
      const { w } = face,
        n = bays[i]
      const cuts: Opening[] = []
      const main = i === 16,
        flank = i === 17
      const brick = i === 1 || i === 12 ? faience : stock
      for (let j = 0; j < n; j++) {
        const width = w / n,
          x = width * (j + 0.5 - n / 2)
        const wide = width - (main || flank ? 0.46 : 0.78)
        if (main && j === 3) {
          const sill = threshold(k, site, face, x) + 0.03
          cuts.push(
            opening(
              x,
              sill,
              2.9,
              2.37 - sill,
              (k, w, h, d) => {
                sliders(4)(k, w, h, d)
                for (const side of [-1, 1]) {
                  k.box(side * 0.155, 1.02, 0.087, 0.034, 0.59, 0.057, 'metal:#cdcec8')
                  k.box(side * (w / 2 - 0.035), h / 2, 0.035, 0.069, h, 0.12, paint)
                }
              },
              0.39,
              paint
            )
          )
          k.box(x, 2.5, 0.7, 4.23, 0.19, 1.74, paint)
          k.box(x, 2.394, 0.72, 4.11, 0.05, 1.64, 'matte:#dedacf')
          k.sign(x, 2.81, 0.094, 3.27, 0.416, 'Stephen Perse Junior School', '#27585b', '#faf9e9')
        } else {
          cuts.push(
            opening(x, 0.67, wide, 1.66, sliders(3, (j + i) % 5 === 0 ? 0.36 : 0, true), 0.145, faience)
          )
          k.box(x, 0.612, 0.034, wide + 0.15, 0.091, 0.23, faience)
        }
        cuts.push(
          opening(
            x,
            main && j === 3 ? 3.11 : 2.98,
            wide,
            main && j === 3 ? 1.48 : 1.61,
            sliders(3, 0, true),
            0.15,
            faience
          )
        )
        if (main || flank) {
          k.box(x - width / 2 + 0.085, (h + foot) / 2, 0.066, 0.168, h - foot, 0.157, stock)
          if (main && j !== 3) k.box(x, 2.67, 0.021, wide, 0.42, 0.082, 'matte:#888b80')
        }
      }
      pierced(k, [-w / 2, w / 2], [foot, h], brick, cuts)
      k.box(0, h - 0.16, 0.094, w + 0.19, 0.196, 0.26, faience)
      k.box(0, h - 0.053, 0.22, w + 0.22, 0.107, 0.132, frame)
      if (n > 1) k.box(w / 2 - 0.17, (h + foot) / 2, 0.137, 0.089, h - foot, 0.095, frame)
    })
    // Close all returns beneath the roof. Fit the two main ranges to
    // their own corners, stepping down behind the east link.
    deck(k, p, h - 0.024, 'metal:#888a88')
    const south = mix(p[1], p[2], 0.16)
    hip(k, [p[16], p[17], p[0], p[15]], h, 7.3, 'slate:#727b82', 0.22, 0.22)
    hip(k, [p[14], mix(p[0], p[1], 0.95), p[2], p[13]], h, 6.82, 'slate:#7a8284', 0.18, 0.24)
    hip(k, [p[6], p[7], p[12], p[3]], h, 7.05, 'slate:#707d86')
    k.box(south[0] + 2.31, 5.53, south[1] + 2.88, 1.24, 1.03, 1.91, 'metal:#8a9190')
    return true
  },
}
export default model
