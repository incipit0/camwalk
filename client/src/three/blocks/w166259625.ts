import { saxmeadham } from '../regional/madingleyHomesSchool'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w166259625',
  name: 'Saxmeadham',
  partOf: 'w166259620',
  view: [-765, -599, -783.1, -600.5, 4],
  eaves: 6.5,
  roofRise: 2.8,
  mass(k, site) {
    saxmeadham(k, site)
    return true
  },
}
export default model
