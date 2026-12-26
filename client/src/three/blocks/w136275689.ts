import type { BuildingDetail } from './types'
import { displayCase, glazedEntrance } from './shopDisplays'
import { numberPlate, range } from '../regional/histonParts'
import { glazed, threshold } from '../regional/placeParts'

// Windsor Road and Histon Road meet at a splayed corner. The OSM charity
// shop is opposite the older parade. The EA 2022 regional composite gives
// a flat top at 6.2 m. Sills, fascia, door position and stock are estimates.
// https://www.volunteercambs.org.uk/o/EACH-East-Anglias-Childrens-Hospices/activities/Charity-Shop-Retail-Volunteer---EACH-Histon-Road/130992
// https://democracy.cambridge.gov.uk/documents/s12502/12-0321-FUL%20190%20Histon%20Rd.pdf#page=10
const cream = 'stone:#e6dcca',
  plum = '#64475c',
  steel = 'metal:#4c4c4d'
const model: BuildingDetail = {
  id: 'w136275689',
  name: '171–173 Histon Road',
  tenantUnverified: true,
  view: [-400.4, -1777.7, -413.2, -1779, 3],
  eaves: 6.2,
  roofRise: 0,
  mass(k, site) {
    range(k, site, site.points, 0, 6.2, 'brick:#b8795c', 'metal:#62615e', (face, i) => {
      const { w } = face
      k.box(0, 6.17, 0.012, w + 0.072, 0.164, 0.326, cream)
      if (i > 2) return
      const n = i === 1 ? 1 : 3
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        glazed(k, x, 3.96, i === 1 ? 1.59 : j === 1 ? 2.18 : 1.83, 1.51, {
          lights: i === 1 ? 2 : 3,
          transom: 0.72,
          frame: '#eeeee5',
          lintel: 'brick:#a96652',
          sill: cream,
        })
      }
      k.box(0, 5.88, 0.029, w + 0.034, 0.083, 0.164, cream)
      k.box(0, 3.49, 0.074, w + 0.08, 0.126, 0.274, cream)
      k.box(0, 3.074, 0.133, w + 0.084, 0.704, 0.31, plum)
      k.box(0, 2.735, 0.165, w + 0.13, 0.078, 0.379, cream)
      if (i === 1) {
        const y = threshold(k, site, face, 0)
        k.at(0, y, 0, 0, () => glazedEntrance(k, 2.26, 2.71 - y, steel, true))
        for (const s of [-1, 1]) {
          k.box(s * 1.3, 1.31, 0.133, 0.317, 2.86, 0.288, plum)
          k.box(s * 1.3, 0.21, 0.146, 0.361, 0.473, 0.326, cream)
        }
        numberPlate(k, 0, 3.08, 0.304, '171–173')
        return
      }
      // The charity shop windows wrap round the entrance. Leave a brick
      // bay and a separate upper-floor access at the far end of Windsor.
      const span = i === 0 ? w - 1.01 : w - 3.11
      const centre = i === 0 ? 0 : -1.05
      for (const side of [-1, 1]) {
        const x = centre + (side * span) / 4
        const y = threshold(k, site, face, x)
        k.at(x, y, 0, 0, () =>
          displayCase(
            k,
            span / 2 - 0.095,
            2.71 - y,
            plum,
            i === 0 ? (side > 0 ? 'fashion' : 'folds') : side > 0 ? 'prints' : 'home',
            side + 2
          )
        )
      }
      for (const s of [-1, 0, 1]) k.box(centre + (s * span) / 2, 1.32, 0.131, 0.13, 2.82, 0.358, steel)
      if (i === 2) {
        const x = w / 2 - 1.46
        k.at(x, threshold(k, site, face, x), 0, 0, () => glazedEntrance(k, 1.06, 2.26, steel, false))
      }
    })
    return true
  },
}
export default model
