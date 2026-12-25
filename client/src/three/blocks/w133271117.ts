import { eaves, range, ridge } from '../regional/danesburyCourt'
import type { BuildingDetail } from './types'

// The west range of Danesbury Court faces the end of the road.
// https://www.geograph.org.uk/photo/743121 (29 March 2008)
const model: BuildingDetail = {
  id: 'w133271117',
  name: 'Danesbury Court',
  view: [2374.5, 357.8, 2358.9, 356.6, 2.8],
  wall: 'stock:#c9a883',
  roof: 'slate:#6d5c52',
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    range(k, site, 'west')
    return true
  },
}
export default model
