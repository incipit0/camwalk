import { officePorch } from '../regional/clareStreetParts'
import type { BuildingDetail } from './types'

// Number 7 of Journey Campus, the offices of Castle Park. The street file of Clare Street
// draws the building and lists the sources. This adds the porch, whose place on the
// south-west side is an estimate.
const model: BuildingDetail = {
  id: 'w48439189',
  name: 'Godwin House',
  aliases: ['7 Journey Campus'],
  view: [-300, -1131.5, -294, -1138.2, 3],
  extra: (k, site) => officePorch(k, site, 3, 7.2, 'NO.7'),
}
export default model
