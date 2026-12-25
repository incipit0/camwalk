import { wolfsonCourt } from '../regional/madingleyHomesCollege'
import type { BuildingDetail } from './types'

// Sources and estimates are in madingleyHomesCollege.ts and tools/buildings/sites/r173247.json.
const model: BuildingDetail = {
  id: 'r173247',
  name: 'Wolfson Court',
  view: [-898, -553, -898, -578, 3],
  eaves: 7.7,
  roofRise: 1.6,
  mass(k, site) {
    wolfsonCourt(k, site)
    return true
  },
}
export default model
