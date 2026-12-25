import { laboratory, mapped } from '../regional/labPavilions'
import type { BuildingDetail } from './types'

// Sanger Building, Department of Biochemistry, by R H Partnership, 1995 to 1997. It reads as
// one design with the Gurdon Institute: see regional/labPavilions.ts.
// West side with the gable of the north wing and the range beside it: Cambridge 2000,
//   taken in 2000, P4060484. East end on Tennis Court Road: N Chadwick, 27 October 2013,
//   https://www.geograph.org.uk/photo/3860609. Shapes of the roofs and the plant rooms:
//   Environment Agency 1 m survey. Outline: OpenStreetMap.
// Estimated: the sides that no photograph shows, which repeat those two, and the doors to
// the northern forecourt.
const model: BuildingDetail = {
  id: 'w134121284',
  name: 'Sanger Building',
  view: [330, 590, 336, 574, 6],
  eaves: 12,
  roofRise: 0,
  mass(k) {
    if (!mapped) return false
    laboratory(k, 'sanger')
    return true
  },
}
export default model
