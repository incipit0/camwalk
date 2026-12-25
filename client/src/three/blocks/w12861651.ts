import { pavilion } from '../regional/mathsCentreParts'
import type { BuildingDetail } from './types'

// Pavilion D, north of the common room.
// Sources and what is measured: ../regional/mathsCentreParts.ts.
const model: BuildingDetail = {
  id: 'w12861651',
  name: 'Pavilion D, Centre for Mathematical Sciences',
  partOf: 'w12861748',
  view: [-1040, -735, -1052, -710, 7],
  wall: 'stock:#f6e2ba',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site)
    return true
  },
}
export default model
