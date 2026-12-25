import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the southern court. The site plan puts the store at the back
// on the west side.
const model: BuildingDetail = {
  id: 'w173045554',
  name: '279–289 Lichfield Road',
  partOf: 'w173044319',
  view: [2336.8, 1795.1, 2351, 1803.4, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 11, flight: 1, numbers: [279, 289] })
    return true
  },
}
export default model
