import { officePorch } from '../regional/clareStreetParts'
import type { BuildingDetail } from './types'

// Number 8 of Journey Campus, the offices of Castle Park. The street file of Clare Street
// draws the building and lists the sources. This adds the porch, whose place on the
// south-west side is an estimate.
const model: BuildingDetail = {
  id: 'w48629921',
  name: '8 Journey Campus',
  tenantUnverified: true,
  view: [-284.9, -1124.2, -278.8, -1130.9, 3],
  extra: (k, site) => officePorch(k, site, 3, 7.6, 'NO.8'),
}
export default model
