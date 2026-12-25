import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// The Maisonettes, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w147318776.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w147318776',
  name: "The Maisonettes",
  aliases: ["Maisonettes"],
  view: [-581.16,-1044.36,-582.7,-1039.6,4],
  wall: 'plaster:#e2d8c3',
  roof: 'slate:#8e949b',
  roofRise: 1.2,
  eaves: 5.5,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'plaster:#e2d8c3', floors: 2, pitch: 3, door: true, dressed: false })
  },
}
export default model
