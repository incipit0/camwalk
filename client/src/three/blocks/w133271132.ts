import { eaves, range, ridge } from '../regional/danesburyCourt'
import type { BuildingDetail } from './types'

// The south range backs on to the recreation ground.
// https://www.geograph.org.uk/photo/5694574 (28 February 2018)
const model: BuildingDetail = {
  id: 'w133271132',
  name: 'Danesbury Court, south range',
  partOf: 'w133271117',
  view: [2374.6, 357.9, 2370.2, 370.2, 2.8],
  wall: 'stock:#c9a883',
  roof: 'slate:#6d5c52',
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    range(k, site, 'south')
    return true
  },
}
export default model
