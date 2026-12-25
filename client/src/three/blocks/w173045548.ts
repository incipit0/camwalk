import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the inner court. The path runs below its bridge on the south
// side.
const model: BuildingDetail = {
  id: 'w173045548',
  name: '185–195 Lichfield Road',
  partOf: 'w173044319',
  view: [2364.6, 1677.1, 2380.6, 1675, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 9, numbers: [185, 195] })
    return true
  },
}
export default model
