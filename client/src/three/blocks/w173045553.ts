import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to Lichfield Road, with the store at the back on the south side.
// The stair side to Lichfield Road is not photographed. It follows the sister
// block at 70–80.
const model: BuildingDetail = {
  id: 'w173045553',
  name: '291–301 Lichfield Road',
  partOf: 'w173044319',
  view: [2311.7, 1793.9, 2324.2, 1802.4, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, numbers: [291, 301] })
    return true
  },
}
export default model
