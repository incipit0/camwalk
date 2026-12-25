import { court } from '../regional/madingleyHomesSchool'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w166259623',
  name: 'St John’s College School, courtyard rooms',
  partOf: 'w166259620',
  view: [-834, -676, -847, -657, 3],
  eaves: 3.5,
  roofRise: 0.3,
  mass(k, site) {
    court(k, site)
    return true
  },
}
export default model
