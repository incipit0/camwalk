import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// The Flats, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w147318782.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w147318782',
  name: "The Flats",
  aliases: ["Flats"],
  view: [-593,-1040,-596,-1047,3],
  wall: 'brick:#b3735a',
  roof: 'slate:#8e949b',
  roofRise: 3.2,
  eaves: 5.3,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'brick:#b3735a', floors: 2, pitch: 3, door: true, dressed: false })
  },
}
export default model
