import { pavilion } from '../regional/mathsCentreParts'
import type { BuildingDetail } from './types'

// Pavilion H, 2003, towards Clarkson Road.
// Sources and what is measured: ../regional/mathsCentreParts.ts.
const model: BuildingDetail = {
  id: 'w12861681',
  name: 'Pavilion H, Centre for Mathematical Sciences',
  partOf: 'w12861748',
  view: [-1105, -635, -1095, -670, 7],
  wall: 'stock:#f6e2ba',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site)
    return true
  },
}
export default model
