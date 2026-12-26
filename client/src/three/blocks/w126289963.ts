import type { BuildingDetail } from './types'
import { glazedEntrance } from './shopDisplays'
import { numberPlate, paradeFlats, range, retailBay, shutter, vent } from '../regional/histonParts'
import { glazed, threshold } from '../regional/placeParts'

// Windsor Road end of the Histon Road parade. The main shop door is on
// the east at 175 and deliveries are off Windsor Road behind the flats.
// https://democracy.cambridge.gov.uk/documents/g1108/Public%20reports%20pack%2005th-Feb-2014%2009.30%20Planning.pdf?T=10#page=18
// https://www.geograph.org.uk/photo/4835105
// https://www.coop.co.uk/store-finder/CB4-3HL/Histon-Road
// Camera, upper depth, cash point position and glazing divisions estimated.
const brick = 'brick:#b7765c',
  metal = 'metal:#525b5a'
const model: BuildingDetail = {
  id: 'w126289963',
  name: '175 Histon Road',
  view: [-396.1, -1800.5, -406.6, -1809.5, 3.25],
  eaves: 6.53,
  roofRise: 1.69,
  mass(k, site) {
    const p = site.points
    range(k, site, p, 0, 4, brick, 'metal:#756f67', (face, i) => {
      const { w } = face
      if (i === 12) return
      k.box(0, 3.94, 0.044, w, 0.174, 0.238, 'stone:#cbc1ad')
      if (i === 11) {
        // The shorter eastern frontage lies between two broad brick piers.
        const ink = '#324e52'
        retailBay(k, site, face, 0.93, w - 2.6, '#387d87', ink, 'shelves', -2.56, 1, 3.73)
        k.box(0.93, 3.61, 0.309, w - 2.74, 0.052, 0.038, '#d8e8dc')
        k.box(-1.63, 2.87, 0.47, 3.04, 0.147, 0.99, metal)
        // Cashpoint at the corner. Keep its face behind the pavement line.
        const x = 1.12 - w / 2
        k.box(x, 1.42, 0.054, 1.38, 2.03, 0.16, metal)
        k.box(x, 1.36, 0.153, 1.15, 1.56, 0.061, '#939c97')
        k.box(x, 1.62, 0.197, 0.77, 0.56, 0.046, 'glass:#3a555b')
        k.box(x, 1.15, 0.223, 0.91, 0.12, 0.16, 'metal:#444848')
        k.box(x, 0.887, 0.211, 0.53, 0.054, 0.05, '#2f3537')
        numberPlate(k, x, 2.67, 0.068, '175')
      } else if (i === 8 || i === 10) {
        glazed(k, 0, 0.88, w - 0.96, 1.72, { lights: i === 8 ? 5 : 2, transom: 0.72, frame: metal })
      } else if (i === 4) {
        const ground = threshold(k, site, face, 0)
        k.at(0, ground, 0, 0, () => glazedEntrance(k, 1.58, 2.48, metal, true))
        k.box(0, 2.68, 0.484, 2.34, 0.152, 1.12, metal)
        for (const s of [-1, 1]) vent(k, 2.51 * s, 2.35, 1.12, 0.75)
      } else if (i === 2) {
        shutter(k, site, face, -3.08, 3.54, 3.26, 'metal:#888b88')
        shutter(k, site, face, 1.12, 3.54, 3.26, 'metal:#888b88')
        vent(k, 5.16, 2.16, 2.1, 1.18)
      } else if (i === 0 || i === 14) {
        vent(k, 0, 2.57, 2.34, 0.91)
      }
      if (w > 6) k.cyl(0.18 - w / 2, 1.89, 0.1, 0.061, 0.061, 4.01, metal, 6)
    })
    paradeFlats(
      k,
      site,
      [p[11], p[12]],
      [
        [-418.12, -1804.24],
        [-414.8, -1820.01],
      ],
      [5],
      'south'
    )
    return true
  },
}
export default model
