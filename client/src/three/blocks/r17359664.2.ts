import { eastRange } from '../regional/youngsCourtParts'
import type { BuildingDetail } from './types'

// East range of Young's Court, two storeys under standing seam metal. Its south
// gable shows at the edge of the photograph of 28 May 2023. The windows of the
// other sides are estimates. See ../regional/youngsCourtParts.ts.
const model: BuildingDetail = {
  id: 'r17359664.2',
  name: 'Young’s Court, east range',
  partOf: 'r17359664',
  view: [566.5, 142.9, 555.1, 136, 4],
  wall: 'stock:#ffc49c',
  roof: 'metal:#6f7374',
  eaves: 6.2,
  roofRise: 2.6,
  mass(k, site) {
    if (site.points.length !== 7) return false
    eastRange(k, site.points)
    return true
  },
}
export default model
