import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to Lichfield Road, with the store at the back on the south side.
// The stair side to Lichfield Road is not photographed. It follows the sister
// block at 70–80.
const model: BuildingDetail = {
  id: 'w173045552',
  name: '243–253 Lichfield Road',
  partOf: 'w173044319',
  view: [2323.4, 1748.8, 2334.9, 1759.5, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, numbers: [243, 253] })
    return true
  },
}
export default model
