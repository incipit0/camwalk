import { linkedHouses } from '../regional/madingleyHomesCollege'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w135774081',
  name: 'Wolfson Court, east houses',
  partOf: 'r173247',
  view: [-879, -668, -874, -668, 4],
  eaves: 8,
  roofRise: 1.2,
  mass(k, site) {
    linkedHouses(k, site, false)
    return true
  },
}
export default model
