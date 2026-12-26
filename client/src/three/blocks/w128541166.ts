import type { BuildingDetail } from './types'
import { glazed } from '../regional/placeParts'
import { numberPlate, range, retailBay, shutter, spanRoof, vent } from '../regional/histonParts'

// The fitting centre at 143 is separate from the former ATS site. The
// mapped reception projects east of the wider tyre bays. The two main
// spans, shutter widths and the finishes follow the footprint and the
// EA 2022 regional composite, with unmeasured internal lines estimated.
// https://www.kwik-fit.com/locate-a-centre/cambridge-histon-road
// https://www.michelin.co.uk/auto/dealer-locator/cambridge/ynxheob-kwik-fit-cambridge-histon-road
// https://democracy.cambridge.gov.uk/documents/s12502/12-0321-FUL%20190%20Histon%20Rd.pdf#page=2
// https://cambridge.gov.uk/news/2024/09/05/cambridge-investment-partnership-secures-planning-permission-for-the-redevelopment-of-ats-and-murketts-site-on-histon-road
const upper = 'metal:#8b9394',
  steel = 'metal:#51595b',
  paint = '#334f73',
  pale = '#dfb657'
const model: BuildingDetail = {
  id: 'w128541166',
  name: '143 Histon Road workshop',
  tenantUnverified: true,
  view: [-431.5, -1604.6, -443.3, -1616.1, 3.6],
  eaves: 6.1,
  roofRise: 2.9,
  mass(k, site) {
    const p = site.points
    range(k, site, p, 0, 6.1, 'brick:#ab775d', 'metal:#777c7c', (face, i) => {
      const { w } = face
      k.box(0, 5.37, 0.028, w + 0.02, 1.45, 0.084, upper)
      k.box(0, 6.07, 0.056, w + 0.034, 0.18, 0.18, steel)
      if (i === 6 || i === 5) {
        const n = i === 6 ? 4 : 3
        const pitch = w / n
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5 - n / 2) * pitch
          shutter(k, site, face, x, 3.96, 4.17, 'metal:#7e8585')
          k.box(x, 4.41, 0.129, pitch - 0.22, 0.24, 0.257, paint)
          k.box(x, 4.38, 0.262, 0.69, 0.045, 0.024, pale)
        }
        k.box(0, 5.27, 0.103, w, 0.93, 0.151, paint)
        k.box(0, 4.89, 0.19, w, 0.097, 0.064, pale)
        if (i === 6) vent(k, 0, 7.11, 3.42, 0.82)
      } else if (i === 8) {
        retailBay(k, site, face, 0, w - 0.43, paint, '#dedecf', 'wheels', -1.29, 2, 3.97)
        numberPlate(k, 0, 3.55, 0.319, '143')
        k.box(0, 4.81, 0.094, w, 0.123, 0.152, pale)
        glazed(k, 0, 4.23, w - 1.39, 0.47, { lights: 5, frame: steel, sill: '' })
      } else if (i === 7 || i === 9) {
        glazed(k, 0, 0.96, w - 1.61, 1.78, { lights: 4, transom: 0.76, frame: steel })
        k.box(0, 3.55, 0.091, w, 0.84, 0.19, paint)
        k.box(0, 4.81, 0.094, w, 0.123, 0.152, pale)
      } else if (i === 1 || i === 3) {
        shutter(k, site, face, 0, 4.24, 4.12, 'metal:#8b8f8f')
        for (const s of [-1, 1]) vent(k, s * 3.21, 3.16, 1.32, 0.71)
      } else if (i === 11 || i === 0 || i === 12) {
        const count = i === 11 ? 8 : 2
        for (let j = 0; j < count; j++) {
          const x = w * ((j + 0.5) / count - 0.5)
          glazed(k, x, 3.47, 3.93, 0.81, { lights: 4, frame: steel })
          if (j > 0) k.box(x - (0.5 * w) / count, 2.31, 0.041, 0.24, 4.61, 0.135, 'stone:#a99b85')
        }
      } else if (w > 4.5) vent(k, 0, 3.36, 2.58, 0.91)
      if (w > 5) k.cyl(0.22 - w / 2, 2.98, 0.127, 0.067, 0.067, 6.17, steel, 6)
    })
    // Two broad pitches stop at the stepped southwest wall. The
    // projecting reception and the small rear returns retain flat caps.
    spanRoof(k, [p[6], p[7], [-459.29, -1624.76], p[5]], 6.1, 8.94, upper, 'metal:#a0a39e')
    spanRoof(k, [p[4], [-455.8, -1633.3], [-473.3, -1641], p[0]], 6.1, 9, upper, 'metal:#a0a39e')
    return true
  },
}
export default model
