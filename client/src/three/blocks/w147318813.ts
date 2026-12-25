import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// St Edmund’s College Chapel, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w147318813.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w147318813',
  name: "St Edmund’s College Chapel",
  aliases: ["St Edmund’s Chapel","College Chapel"],
  view: [-612,-996,-606,-998,3.5],
  wall: 'brick:#a85f48',
  roof: 'slate:#8e949b',
  roofRise: 2,
  eaves: 7.9,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'brick:#a85f48', floors: 1, pitch: 3.2, door: true, dressed: true })
  },
}
export default model
