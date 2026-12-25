import { library } from '../regional/madingleyHomesCollege'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w157567657',
  name: 'Wolfson Court Library',
  partOf: 'r173247',
  view: [-908, -678, -899, -680, 4],
  eaves: 5.5,
  roofRise: 1.6,
  mass(k, site) {
    library(k, site)
    return true
  },
}
export default model
