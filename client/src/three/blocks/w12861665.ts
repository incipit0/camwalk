import { pavilion } from '../regional/mathsCentreParts'
import type { BuildingDetail } from './types'

// Pavilion E, 2002, on the north side of the lawn.
// Sources and what is measured: ../regional/mathsCentreParts.ts.
const model: BuildingDetail = {
  id: 'w12861665',
  name: 'Pavilion E, Centre for Mathematical Sciences',
  partOf: 'w12861748',
  view: [-1008, -672, -1020, -697, 6],
  wall: 'stock:#f6e2ba',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, true)
    return true
  },
}
export default model
