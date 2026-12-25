import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// Richard Laws Building, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w60375457.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w60375457',
  name: "Richard Laws Building",
  aliases: [],
  view: [-609.91,-1024.4,-614.65,-1026,4],
  wall: 'brick:#b3735a',
  roof: 'slate:#9099a3',
  roofRise: 3.2,
  eaves: 11.2,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'brick:#b3735a', floors: 4, pitch: 2.9, door: true, dressed: false })
  },
}
export default model
