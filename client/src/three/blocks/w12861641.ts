import { pavilion } from '../regional/mathsCentreParts'
import type { BuildingDetail } from './types'

// Pavilion C, 2001, between Pavilion B and the common room.
// Seen: https://www.cms.cam.ac.uk/pavilion-c (from the service road, when new) and
//   https://www.cullinanstudio.com/project-cms (about 2003).
// What is measured for all square pavilions: ../regional/mathsCentreParts.ts.
const model: BuildingDetail = {
  id: 'w12861641',
  name: 'Pavilion C, Centre for Mathematical Sciences',
  partOf: 'w12861748',
  view: [-1079, -752, -1083, -724, 6],
  wall: 'stock:#ecca92',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site)
    return true
  },
}
export default model
