import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'
import { deck, frame, guard, opening, sliders } from '../regional/accordiaParts'
import { pierced, type Opening } from '../regional/ironworksParts'
import { sheet, stack, threshold, walls } from '../regional/placeParts'
import { doorway, hip, sash } from '../regional/shaftesburyVillas'

// No. 5 is the Shaftesbury Road nursery. The locally listed house with
// the classical porch and double-height bays is its neighbour, No. 4.
// https://www.spfschools.com/schools/early-years
// https://www.greatercambridgeplanning.org/media/1614/brooklands-avenue-conservation-area-appraisal-2013.pdf
// https://democracy.cambridge.gov.uk/documents/s43780/180768FUL%20-%20Report.pdf
// Old house and modern teaching wing share an outline. The first-floor
// balcony, rounded bay and slate roof follow the 2013 appraisal. The
// link height, glazing layout, colour of the door and plaque are estimates.
const brick = 'stock:#e6d6b5',
  stone = 'stone:#e0dacc'
const h = 6.4
const model: BuildingDetail = {
  id: 'w171043448',
  name: 'Stephen Perse Nursery (Shaftesbury Road)',
  aliases: [
    'Stephen Perse Nursery (Shaftesbury House)',
    'Stephen Perse Early Years',
    'Stephen Perse Nursery (Shaftesbury Building)',
  ],
  view: [905.5, 1523.8, 912.1, 1525.4, 3.13],
  wall: brick,
  roof: 'slate:#73828b',
  eaves: h,
  roofRise: 3,
  mass(k, site) {
    walls(k, site, h, (face, base, i) => {
      const { w } = face,
        cuts: Opening[] = []
      if (i === 13) {
        const step = threshold(k, site, face, -3.97) + 0.37
        cuts.push(doorway(k, -3.97, base, step, '#548088'))
        for (const x of [-4.93, -1.82, 1.68, 4.88]) cuts.push(sash(k, x, 3.94, 1.31, 1.91, true))
        cuts.push(sash(k, 4.88, 0.86, 1.47, 1.93, true))
        k.sign(-2.31, 1.41, 0.107, 0.96, 0.45, 'Stephen Perse', '#2a5f65', '#fffaef')
        // Faceted approximation to the later bowed window.
        const centre = 0.45
        const point = (angle: number, y: number): [number, number, number] => [
          centre + 2.35 * Math.sin(angle),
          y,
          1.16 * Math.cos(angle),
        ]
        for (let j = 0; j < 7; j++) {
          const a = (j / 7 - 0.5) * Math.PI,
            b = a + Math.PI / 7
          const [x, , z] = point(a, 0),
            [u, , v] = point(b, 0),
            d = Math.hypot(u - x, v - z)
          k.at((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x), () => {
            k.box(0, (base + 3.07) / 2, -0.091, d + 0.02, 3.07 - base, 0.18, brick)
            plainSash(k, 0, 1.74, 0.02, d - 0.114, 1.9)
            for (const y of [0.71, 2.81, 3.03]) k.box(0, y, 0.041, d + 0.05, 0.117, 0.26, stone)
          })
          sheet(k, [point(a, 3.08), point(b, 3.08), [centre, 3.22, -0.06]], 'metal:#646967')
        }
      } else if (i >= 1 && i <= 7) {
        // The link has a vertical glass stair strip. The south range
        // is deliberately flatter and plainer than the original villa.
        if (i === 1 || i === 7) cuts.push(opening(0, 0.42, w - 0.9, 5.46, sliders(4, 0, true), 0.21, frame))
        else if (w > 4) {
          const span = w / 3
          for (let j = -1; j <= 1; j++) {
            const x = j * span
            for (const y of [0.78, 3.69]) {
              const fill = i === 5 ? sliders(3, 1.88) : sliders(3, 0, true)
              cuts.push(opening(x, y, span - 0.42, 2.02, fill, 0.16, frame))
            }
          }
          if (i === 3) {
            k.box(0, 3.32, 0.76, w - 0.61, 0.185, 1.67, stone)
            guard(k, 0, 3.42, 1.51, w - 0.72, true)
            for (const s of [-1, 1])
              k.at((s * (w - 0.72)) / 2, 3.42, 0.78, (s * Math.PI) / 2, () => guard(k, 0, 0, 0, 1.48, true))
          }
        }
      } else if (w > 4) {
        for (const s of [-1, 1]) for (const y of [0.96, 4.04]) cuts.push(sash(k, s * w * 0.234, y, 1.32, 1.78))
      }
      pierced(k, [-w / 2, w / 2], [base, h], brick, cuts)
      k.box(0, h - 0.093, 0.057, w + 0.093, 0.19, 0.21, i === 13 || i > 7 ? stone : frame)
      if (w > 7) k.box(w / 2 - 0.17, h / 2, 0.115, 0.091, h + 0.21, 0.094, frame)
    })
    const p = site.points
    deck(k, p, h - 0.023, 'metal:#90918b')
    hip(k, [p[13], p[0], p[1], p[11]], h, 9.4)
    hip(k, [p[8], p[9], p[10], p[11]], h, 8.07)
    stack(k, 916.2, 1521.4, h, 9.88, brick, 2)
    stack(k, 918, 1529.1, h, 9.81, brick, 2)
    return true
  },
}
export default model
