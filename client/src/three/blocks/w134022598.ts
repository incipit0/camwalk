import { laboratory, mapped } from '../regional/labPavilions'
import type { BuildingDetail } from './types'

// Gurdon Institute (Henry Wellcome Building of Cancer and Developmental Biology), by R H
// Partnership, 2001 to 2004. It reads as one design with the Sanger Building: see
// regional/labPavilions.ts.
// Entrance front, steps and canopy: Cambridge 2000, taken in 2004, P71915831. Shapes of the
// roofs and the plant rooms: Environment Agency 1 m survey. Outline: OpenStreetMap.
// Estimated: the other sides, which repeat the west side of Sanger, and the depth of the
// steps, which stop short of the mapped ramp.
const model: BuildingDetail = {
  id: 'w134022598',
  name: 'Gurdon Institute',
  view: [394, 584, 383, 588, 5],
  eaves: 12,
  roofRise: 0,
  mass(k) {
    if (!mapped) return false
    laboratory(k, 'gurdon')
    return true
  },
}
export default model
