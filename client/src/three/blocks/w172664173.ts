import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to Lichfield Road. The stair side to Lichfield Road is not
// photographed. It follows the sister block at 70–80.
const model: BuildingDetail = {
  id: 'w172664173',
  name: '173–183 Lichfield Road',
  partOf: 'w173044319',
  view: [2342.6, 1661.6, 2356.7, 1665.4, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, numbers: [173, 183] })
    return true
  },
}
export default model
