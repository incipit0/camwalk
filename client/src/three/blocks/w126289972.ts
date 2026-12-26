import type { BuildingDetail } from './types'
import { numberPlate, paradeFlats, range, retailBay, shutter, vent } from '../regional/histonParts'
import { glazed } from '../regional/placeParts'

// Histon Road, west side. Six street bays in the February 2014 drawings,
// with the tool shop at 181–183 and a grocery at 185–187. The displays
// turn by three degrees. The flats keep a separate domestic window rhythm.
// https://democracy.cambridge.gov.uk/documents/g1108/Public%20reports%20pack%2005th-Feb-2014%2009.30%20Planning.pdf?T=10#page=39
// https://www.geograph.org.uk/photo/4835105
// https://www.machinemart.co.uk/stores/cambridge/
// https://jmorientalcambridge.com/
// https://www.nhs.uk/services/pharmacy/jardines-pharmacy/XFML16
// https://goldenwokcambridge.com/
// Colours, divisions behind the frontage, roof depth and loading doors
// are estimated. No shop lettering is inferred.
const brick = 'brick:#bd8063',
  iron = 'metal:#4c5253'
const model: BuildingDetail = {
  id: 'w126289972',
  name: '181–191 Histon Road shops',
  view: [-389.6, -1836.3, -402.4, -1832.3, 3.1],
  eaves: 6.53,
  roofRise: 1.69,
  mass(k, site) {
    const p = site.points
    range(k, site, p, 0, 4, brick, 'metal:#74716b', (face, i) => {
      const { w } = face
      if (i === 8) return
      k.box(0, 3.94, 0.04, w, 0.175, 0.239, 'stone:#c9bfab')
      if (i === 0) {
        const bay = w / 4
        retailBay(k, site, face, -bay, 2 * bay, '#b63d30', '#474242', 'tools', 0.28, 4)
        // One continuous red fascia over two bays. The double frame below
        // still marks the line between the original shop units.
        for (const s of [-1, 1]) k.box(-bay, 3.25 + s * 0.244, 0.312, 2 * bay - 0.32, 0.045, 0.038, '#f5dfb2')
        numberPlate(k, -bay, 3.25, 0.327, '181–183')
        retailBay(k, site, face, bay, 2 * bay, '#435a66', '#d9dacf', 'shelves', -2.14, 2)
        numberPlate(k, bay, 3.25, 0.322, '185–187')
      } else if (i === 1) {
        const half = w / 2
        retailBay(k, site, face, -half / 2, half, '#e1e4db', '#436d59', 'shelves', -1.27, 1)
        retailBay(k, site, face, half / 2, half, '#90342b', '#3e3633', 'prints', 1.39, 3)
        // Pharmacy cross and the dark timber-framed takeaway window.
        for (const vertical of [false, true])
          k.box(-half / 2, 3.23, 0.337, vertical ? 0.175 : 0.573, vertical ? 0.573 : 0.175, 0.066, '#357650')
        for (const x of [0.66, 2.21]) {
          k.cyl(x, 3.09, 0.407, 0.013, 0.013, 0.49, iron, 6)
          k.cyl(x, 2.65, 0.407, 0.184, 0.184, 0.38, '#d4a573', 10)
          for (const y of [2.45, 2.85]) k.cyl(x, y, 0.407, 0.132, 0.132, 0.045, iron, 10)
        }
        numberPlate(k, half - 1.72, 3.23, 0.33, '191')
      } else if (i === 2) {
        glazed(k, -6.73, 1.18, 3.71, 1.35, { lights: 4, frame: iron, transom: 0.7 })
        vent(k, 5.88, 2.31, 2.42, 0.92)
      } else if (i === 5) {
        shutter(k, site, face, -4.95, 3, 3.26, iron)
        for (const x of [0.84, 5.36]) glazed(k, x, 1.86, 2.42, 1.02, { lights: 3 })
      } else if (i === 6 || i === 7) {
        if (i === 7) shutter(k, site, face, 0, 4.34, 3.26, 'metal:#777d7a')
        else for (const x of [-4, 0, 4]) vent(k, x, 2.6, 2.32, 0.94)
      }
      if (w > 6) k.cyl(0.13 - w / 2, 1.94, 0.165, 0.052, 0.052, 4.03, iron, 6)
    })
    paradeFlats(
      k,
      site,
      [p[0], p[1], p[2]],
      [
        [-414.8, -1820.01],
        [-410.9, -1843.04],
        [-407.9, -1856.52],
      ],
      [8, 4],
      'north'
    )
    return true
  },
}
export default model
