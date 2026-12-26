import type { BuildingDetail } from './types'
import { glazedEntrance } from './shopDisplays'
import { numberPlate, range, retailBay, shutter, vent } from '../regional/histonParts'
import { glazed, threshold } from '../regional/placeParts'

// HTS estate. From north to south the two street units and three-storey
// frontage at 182–184, then the recessed workshop and 164, then the
// two-storey street office at 162. OSM nodes 1495444330, 4555389483,
// 4555391591, 8828174375 and 1495444324 fix that order.
// The August 2015 officer's report describes the mansard-like top. Here
// it is a dark band beneath the mapped flat roof. EA 2022 composite.
// https://www.htsestates.co.uk/property/histon-road
// https://democracy.cambridge.gov.uk/documents/g2776/Public%20reports%20pack%2005th-Aug-2015%2010.00%20Planning.pdf?T=10#page=164
// Widths of the subdivisions, loading bays, office depth and colours estimated.
const brick = 'brick:#9f644f',
  steel = 'metal:#4e545b',
  silver = 'metal:#bcbfbc',
  cap = 'metal:#797b7a'
const model: BuildingDetail = {
  id: 'w122106993',
  name: '162–184 Histon Road',
  view: [-410.8, -1660, -398.8, -1677.6, 4.05],
  eaves: 9.8,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    range(k, site, p, 0, 4.29, brick, cap, (face, i) => {
      const { w } = face
      k.box(0, 4.22, 0.048, w, 0.16, 0.205, silver)
      if (i === 4) {
        // Workshop shutters run south to the glazed reception. The
        // quieter frosted frontage at 164 occupies the southern end.
        const y = threshold(k, site, face, 8.9)
        k.at(8.9, y, 0, 0, () => glazedEntrance(k, 1.99, 2.74 - y, silver, true))
        k.box(8.9, 2.84, 0.349, 2.73, 0.16, 0.814, steel)
        k.at(12.35, threshold(k, site, face, 12.35), 0, 0, () => glazedEntrance(k, 1.47, 2.57, steel, false))
        for (const x of [14.83, 18.03]) {
          glazed(k, x, 0.42, 2.87, 2.15, { lights: 2, frame: steel })
          k.box(x, 1.19, 0.069, 2.7, 1.28, 0.018, '#a5b0ac')
        }
        k.box(15.51, 3.01, 0.12, 8.28, 0.739, 0.289, '#455460')
        numberPlate(k, 12.36, 3.01, 0.281, '164')
        for (let j = 0; j < 6; j++) {
          const x = -17.54 + 4.52 * j
          shutter(k, site, face, x, 3.74, 3.46, 'metal:#797f85')
          k.box(x, 3.79, 0.074, 4.1, 0.364, 0.229, steel)
          k.box(x, 3.73, 0.199, 4.13, 0.048, 0.046, '#c58241')
        }
      } else if (i === 2) {
        retailBay(k, site, face, -w / 4, w / 2 - 0.37, '#556758', '#dbdbd2', 'shelves', 0.93, 1, 3.91)
        retailBay(k, site, face, w / 4, w / 2 - 0.37, '#61443d', '#c4b29d', 'home', -1.09, 2, 3.91)
        numberPlate(k, -w / 4, 3.49, 0.325, '184B')
        numberPlate(k, w / 4, 3.49, 0.325, '184A')
      } else if (i === 6) {
        const y = threshold(k, site, face, 1.26)
        k.at(1.26, y, 0, 0, () => glazedEntrance(k, 1.24, 2.47 - y, steel, false))
        glazed(k, -1.06, 0.63, 2.41, 1.84, { lights: 3, frame: steel })
        k.box(0, 2.83, 0.177, w - 0.53, 0.51, 0.392, steel)
        numberPlate(k, 1.26, 2.84, 0.39, '162')
      } else if (i === 3 || i === 5) {
        glazed(k, 0, 0.8, w - 1.32, 1.92, { lights: 4, frame: steel, transom: 0.77 })
      } else if (i === 0) {
        for (const x of [-21.17, -15.88, 11.39, 16.68]) shutter(k, site, face, x, 4.09, 3.67, steel)
        for (const x of [-25.9, -9.3, -2.91, 3.74, 24.8]) vent(k, x, 3.08, 2.08, 0.84)
      } else {
        for (let j = 0; j < 5; j++) glazed(k, (j - 2) * 6.43, 2.87, 3.86, 0.79, { frame: silver, lights: 3 })
      }
      if (w > 5.5) k.cyl(0.23 - w / 2, 2.13, 0.114, 0.062, 0.062, 4.45, steel, 6)
    })
    range(k, site, [[-380.4, -1707.8], p[2], p[3], [-382.9, -1695.24]], 4.27, 9.8, brick, cap, ({ w }, i) => {
      // The narrow copper-coloured transom continues across every mullion.
      k.box(0, 8.43, 0.027, w, 2.65, 0.086, steel)
      k.box(0, 7.06, 0.054, w, 0.169, 0.161, 'metal:#907058')
      k.box(0, 9.77, 0.072, w + 0.069, 0.154, 0.228, silver)
      const n = [4, 4, 5, 3][i]
      if (i === 0) return
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        const width = Math.min(2.46, w / n - 0.48)
        glazed(k, x, 5.01, width, 1.48, { lights: 3, frame: steel })
        k.at(0, 0, 0.076, 0, () => glazed(k, x, 7.74, width, 1.35, { lights: 3, frame: silver, sill: '' }))
      }
    })
    // A shallow raised cap at the mezzanine instead of a full office
    // storey over the vehicle bays.
    range(k, site, [p[4], p[5], [-390.7, -1655.3], [-382.9, -1695.24]], 4.27, 5.06, steel, cap, ({ w }, i) => {
      k.box(0, 5.01, 0.028, w, 0.11, 0.17, silver)
      if (i === 0) for (const x of [-15, -9, -3, 3, 9, 15]) vent(k, x, 4.62, 3.11, 0.33)
    })
    range(
      k,
      site,
      [p[5], p[6], p[7], [-399.7, -1651.3], [-398.6, -1656.9]],
      4.27,
      6.96,
      brick,
      cap,
      ({ w }, i) => {
        k.box(0, 6.91, 0.05, w + 0.034, 0.154, 0.208, silver)
        if (i === 1 || i === 2)
          for (const s of [-1, 1]) glazed(k, (w * s) / 4, 4.93, 1.93, 1.43, { lights: 2, frame: steel })
      }
    )
    return true
  },
}
export default model
