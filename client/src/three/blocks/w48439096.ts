import { officePorch } from '../regional/clareStreetParts'
import type { BuildingDetail } from './types'

// Number 4 of Journey Campus, the offices of Castle Park. The street file of Clare Street
// draws the building and lists the sources. This adds the porch, whose place on the
// south-east side is an estimate.
const model: BuildingDetail = {
  id: 'w48439096',
  name: 'Abacus House',
  aliases: ['4 Journey Campus'],
  view: [-343.7, -1098.5, -350.2, -1104.8, 3],
  extra: (k, site) => officePorch(k, site, 2, 11.9, 'NO.4'),
}
export default model
