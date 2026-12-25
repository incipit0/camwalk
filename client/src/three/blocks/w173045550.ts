import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the back path. Mapped path w173045556 runs below the bridge.
const model: BuildingDetail = {
  id: 'w173045550',
  name: '267–277 Lichfield Road',
  partOf: 'w173044319',
  view: [2345.5, 1766.7, 2352.3, 1783, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 4, flight: 1, numbers: [267, 277] })
    return true
  },
}
export default model
