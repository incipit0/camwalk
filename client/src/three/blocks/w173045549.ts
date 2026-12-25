import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the gardens of Perne Road. Mapped path w173044331 runs below
// the bridge. The site plan puts the store at the back on the south side.
const model: BuildingDetail = {
  id: 'w173045549',
  name: '197–207 Lichfield Road',
  partOf: 'w173044319',
  view: [2367.7, 1673.1, 2374.6, 1689.3, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 4, flight: 1, numbers: [197, 207] })
    return true
  },
}
export default model
