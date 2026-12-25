import { officePorch } from '../regional/clareStreetParts'
import type { BuildingDetail } from './types'

// Number 6 of Journey Campus, the offices of Castle Park. The street file of Clare Street
// draws the building and lists the sources. This adds the porch, whose place on the
// south-west side is an estimate.
const model: BuildingDetail = {
  id: 'w48439224',
  name: 'Park House',
  aliases: ['6 Journey Campus'],
  view: [-306.7, -1155.8, -302.4, -1163.6, 3],
  extra: (k, site) => officePorch(k, site, 1, 13.55, 'NO.6'),
}
export default model
