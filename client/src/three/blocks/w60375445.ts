import type { BuildingDetail } from './types'
import { collegeFace } from '../regional/stEdmunds'

// Norfolk Building, St Edmund's College (batch w5n8). Eaves and ridge come from the
// LiDAR estimate in the building record. Materials, bay pitch and window
// proportions are estimates. See tools/buildings/sites/w60375445.json.
// https://www.st-edmunds.cam.ac.uk/college-life/accommodation/
const model: BuildingDetail = {
  id: 'w60375445',
  name: "Norfolk Building",
  aliases: ["Norfolk Building","Dining Hall","College Bar"],
  view: [-570,-1000,-566,-990,4],
  wall: 'brick:#a85f48',
  roof: 'slate:#8e949b',
  roofRise: 3.4,
  eaves: 9.9,
  facade(k, face) {
    return collegeFace(k, face, { wall: 'brick:#a85f48', floors: 3, pitch: 2.6, door: true, dressed: true })
  },
}
export default model
