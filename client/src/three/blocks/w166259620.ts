import { seniorHouse } from '../regional/madingleyHomesSchool'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w166259620',
  name: 'Senior House, St John’s College School',
  view: [-762, -632, -787.8, -634, 4],
  eaves: 6.6,
  roofRise: 4.3,
  mass(k, site) {
    seniorHouse(k, site)
    return true
  },
}
export default model
