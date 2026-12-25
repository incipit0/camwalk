import { officePorch } from '../regional/clareStreetParts'
import type { BuildingDetail } from './types'

// Number 5 of Journey Campus, the offices of Castle Park. The street file of Clare Street
// draws the building and lists the sources. This adds the porch, whose place on the
// south-east side is an estimate.
const model: BuildingDetail = {
  id: 'w48439144',
  name: 'Poseidon House',
  aliases: ['5 Journey Campus'],
  view: [-326.2, -1122.5, -332.8, -1128.6, 3],
  extra: (k, site) => officePorch(k, site, 2, 4.35, 'NO.5'),
}
export default model
