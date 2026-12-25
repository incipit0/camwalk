import { lodge } from '../regional/wollastonLodge'
import type { BuildingDetail } from './types'

// The eastern house of the pair. ./w135037410.ts gives the evidence for both.
const model: BuildingDetail = {
  id: 'w136176027',
  name: 'Wollaston Lodge (east house)',
  partOf: 'w135037410',
  view: [1036, 364, 1035, 348.5, 5],
  mass(k, site) {
    if (site.points.length !== 10) return false
    lodge(k, site, true)
    return true
  },
}
export default model
