import { pavilion } from '../regional/burrellsParts'
import type { BuildingDetail } from './types'

// Staircase T at Burrell's Field, beside the footbridge, by MacCormac Jamieson Prichard, 1995.
// The sources are in burrellsParts.ts. Estimated: the west side and the door.
const model: BuildingDetail = {
  id: 'w780057383',
  name: 'Burrell’s Field, staircase T',
  partOf: 'w133762415',
  view: [-628, -289.5, -637.5, -293.5, 5],
  eaves: 10.8,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, {
      at: [-642.6, -294.95],
      yaw: -0.089,
      sides: ['bay', 'bay', 'stair', 'bay'],
      base: 2.6,
      floors: 3,
      tower: 13.6,
      out: 1.5,
      door: true,
    })
    return true
  },
}
export default model
