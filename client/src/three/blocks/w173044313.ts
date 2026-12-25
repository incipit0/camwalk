import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to Lichfield Road, beside the community hall. The stair side to
// Lichfield Road is not photographed. It follows the sister block at 70–80.
const model: BuildingDetail = {
  id: 'w173044313',
  name: '161–171 Lichfield Road',
  partOf: 'w173044319',
  view: [2349.9, 1634.7, 2361.9, 1643.6, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, numbers: [161, 171] })
    return true
  },
}
export default model
