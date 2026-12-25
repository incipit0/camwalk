import { pavilion } from '../regional/mathsCentreParts'
import type { BuildingDetail } from './types'

// Pavilion F, 2003, on the south side of the lawn.
// Sources and what is measured: ../regional/mathsCentreParts.ts.
const model: BuildingDetail = {
  id: 'w12861717',
  name: 'Pavilion F, Centre for Mathematical Sciences',
  partOf: 'w12861748',
  view: [-1010, -668, -1036, -652, 6],
  wall: 'stock:#f6e2ba',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, true)
    return true
  },
}
export default model
