import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the southern court. Its east gable faces Lichfield Road. The
// site plan puts the store at the back on the east side.
const model: BuildingDetail = {
  id: 'w173047010',
  name: '146–156 Lichfield Road',
  partOf: 'w173044319',
  view: [2307.9, 1807.6, 2296.4, 1797.3, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 11, numbers: [146, 156] })
    return true
  },
}
export default model
