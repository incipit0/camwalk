import { pavilion } from '../regional/mathsCentreParts'
import type { BuildingDetail } from './types'

// Pavilion G, 2003, towards Clarkson Road.
// Sources and what is measured: ../regional/mathsCentreParts.ts.
const model: BuildingDetail = {
  id: 'w12861696',
  name: 'Pavilion G, Centre for Mathematical Sciences',
  partOf: 'w12861748',
  view: [-1077.3, -637.7, -1073.45, -645.85, 7],
  wall: 'stock:#f6e2ba',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site)
    return true
  },
}
export default model
