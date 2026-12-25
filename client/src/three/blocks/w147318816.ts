import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// Brian Heap Building, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w147318816.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w147318816',
  name: "Brian Heap Building",
  aliases: [],
  view: [-636.94,-956.28,-641.65,-957.95,4],
  wall: 'brick:#b3735a',
  roof: 'slate:#9099a3',
  roofRise: 3.6,
  eaves: 13.8,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'brick:#b3735a', floors: 5, pitch: 2.9, door: true, dressed: false })
  },
}
export default model
