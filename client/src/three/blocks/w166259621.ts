import { classrooms } from '../regional/madingleyHomesSchool'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w166259621',
  name: 'St John’s College School, classrooms',
  partOf: 'w166259620',
  view: [-849.9, -587.8, -849.45, -594.8, 3],
  eaves: 6.1,
  roofRise: 0.2,
  mass(k, site) {
    classrooms(k, site)
    return true
  },
}
export default model
