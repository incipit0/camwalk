import { linkedHouses } from '../regional/madingleyHomesCollege'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w135774105',
  name: 'Wolfson Court, west houses',
  partOf: 'r173247',
  view: [-940, -676, -931, -678, 4],
  eaves: 8,
  roofRise: 1.2,
  mass(k, site) {
    linkedHouses(k, site, true)
    return true
  },
}
export default model
