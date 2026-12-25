import { nursery } from '../regional/madingleyHomesCollege'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w157567661',
  name: 'Wolfson Court Day Nursery',
  tenantUnverified: true,
  view: [-932, -702, -924, -712, 3],
  eaves: 3,
  roofRise: 5.3,
  mass(k, site) {
    nursery(k, site)
    return true
  },
}
export default model
