import { pavilion } from '../regional/burrellsParts'
import type { BuildingDetail } from './types'

// Staircase U at Burrell's Field, beside the footbridge, by MacCormac Jamieson Prichard, 1995.
// The sources are in burrellsParts.ts. Estimated: the north side and the door.
const model: BuildingDetail = {
  id: 'w780057385',
  name: 'Burrell’s Field, staircase U',
  partOf: 'w133762415',
  view: [-622, -283, -630.5, -300.5, 5],
  eaves: 10.8,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, {
      at: [-629.95, -305.6],
      yaw: -0.089,
      sides: ['bay', 'bay', 'bay', 'stair'],
      base: 2.6,
      floors: 3,
      tower: 13.4,
      out: 1.2,
      door: true,
    })
    return true
  },
}
export default model
