import { officePorch } from '../regional/clareStreetParts'
import type { BuildingDetail } from './types'

// Number 9 of Journey Campus, the offices of Castle Park. The street file of Clare Street
// draws the building and lists the sources. This adds the porch, whose place on the
// south-west side is an estimate.
const model: BuildingDetail = {
  id: 'w48439209',
  name: 'Sheraton House',
  aliases: ['9 Journey Campus'],
  view: [-251.7, -1085.1, -246.3, -1092.3, 3],
  extra: (k, site) => officePorch(k, site, 3, 4.7, 'NO.9'),
}
export default model
