import { lodge } from '../regional/wollastonLodge'
import type { BuildingDetail } from './types'

// Wollaston Lodge, a pair of houses of 1886-7 by E. S. Prior, now part of Hughes Hall.
// This is the western house, and ./w136176027.ts the eastern one.
// Date and architect: https://www.hughes.cam.ac.uk/about/anniversary
// Front, January 2008:
// https://commons.wikimedia.org/wiki/File:Wollaston_Lodge_%26_Margaret_Wileman_Building,_Hughes_Hall.JPG
// Roof, dormers and stacks from the cricket ground, 15 November 2010:
// https://www.geograph.org.uk/photo/2161274
// Rear gables, front steps and the lowest row of windows: undated aerial photograph and
// drawing by Feilden Fowles. https://www.feildenfowles.co.uk/projects/hughes-hall/
// Roof heights: Environment Agency 1 m lidar on the mapped outline. The storeys are scaled
// from the photographs against those eaves. Estimated: the rear and end openings.
const model: BuildingDetail = {
  id: 'w135037410',
  name: 'Wollaston Lodge',
  view: [1019, 358, 1029.5, 345.1, 5],
  mass(k, site) {
    if (site.points.length !== 8) return false
    lodge(k, site, false)
    return true
  },
}
export default model
