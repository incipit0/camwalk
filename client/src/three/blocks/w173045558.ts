import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the southern path. The site plan puts the store at the back on
// the west side.
const model: BuildingDetail = {
  id: 'w173045558',
  name: '209–219 Lichfield Road',
  partOf: 'w173044319',
  view: [2360.3, 1699.1, 2373.2, 1709.9, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 11, flight: 1, numbers: [209, 219] })
    return true
  },
}
export default model
