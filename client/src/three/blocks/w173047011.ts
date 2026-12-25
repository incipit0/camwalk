import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the court. An estate agent’s undated photographs show this
// front and the bridge of the next block. Mapped path w1276413598 runs below
// the bridge of this one.
// https://www.guildproperty.co.uk/property-for-sale/cambridge/cb1-3tr/4439122
const model: BuildingDetail = {
  id: 'w173047011',
  name: '98–108 Lichfield Road',
  partOf: 'w173044319',
  view: [2317.5, 1747.3, 2310.2, 1734.2, 2.9],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 11, numbers: [98, 108] })
    return true
  },
}
export default model
