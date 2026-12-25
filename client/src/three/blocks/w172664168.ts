import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the lawn on Lichfield Road. The site plan puts the store at
// the back on the south side.
const model: BuildingDetail = {
  id: 'w172664168',
  name: '134–144 Lichfield Road',
  partOf: 'w173044319',
  view: [2316.9, 1758.4, 2305.3, 1768.1, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 4, flight: 1, numbers: [134, 144] })
    return true
  },
}
export default model
