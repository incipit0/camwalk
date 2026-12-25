import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// Luzio Building, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w60375463.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w60375463',
  name: "Luzio Building",
  aliases: ["Luzio Library"],
  view: [-653.13,-938.12,-651.5,-942.85,4],
  wall: 'brick:#b86f55',
  roof: 'slate:#9099a3',
  roofRise: 2.4,
  eaves: 10.6,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'brick:#b86f55', floors: 3, pitch: 3, door: true, dressed: false })
  },
}
export default model
