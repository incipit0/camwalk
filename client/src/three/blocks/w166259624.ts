import { studio } from '../regional/madingleyHomesSchool'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w166259624',
  name: 'St John’s College School, studio',
  partOf: 'w166259620',
  view: [-825.8, -610.3, -825.2, -619.3, 3],
  eaves: 3.1,
  roofRise: 1.7,
  mass(k, site) {
    studio(k, site)
    return true
  },
}
export default model
