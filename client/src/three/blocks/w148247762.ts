import { blocksOf, library } from '../regional/churchillCollegeCentre'
import { band, blades, blank, brick, felt, lights, shell } from '../regional/churchillCollegeParts'
import { quad } from '../regional/churchillGlass'
import type { BuildingDetail } from './types'

// Bracken Library and Bevin Rooms, Churchill College, by Richard Sheppard, Robson and
// Partners, 1960s. The west side appears in part on Geograph 5273968, 2 February 2017,
// Wikimedia Commons: brick, a broad concrete band and timber lights.
// Heights and set-backs: Environment Agency 1 m lidar, December 2019.
// Estimated: the number of lights, and all of the south and west sides near the ground.
const id = 'w148247762'
const model: BuildingDetail = {
  id,
  name: 'Bracken Library, Churchill College',
  view: [-1066, -957, -1052, -951, 4],
  wall: brick,
  roof: felt,
  eaves: 10.35,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 18) return false
    shell(k, site, library, blocksOf(id), (wall, base) => {
      const { look, w, low, top } = wall
      if (look === 'blades') return blades(k, wall, base)
      if (look !== 'library' || w < 4 || low > 2 || top < 5) return blank(k, wall, base)
      // Rooms on the ground floor, then the library under its deep concrete head
      quad(k, 0, w, base, 0.5, 0.02, brick)
      lights(k, 0, w, 0.5, 2.8, { pitch: 1.3, z: 0, drawn: 1 })
      band(k, w, 2.8, 4.1)
      lights(k, 0, w, 4.1, 6.4, { pitch: 1.3, z: 0 })
      band(k, w, 6.4, 7.2)
      lights(k, 0, w, 7.2, 8.7, { pitch: 1.3, z: 0 })
      band(k, w, 8.7, top)
      // Brick piers divide the long side.
      const n = Math.max(2, Math.round(w / 6.5))
      for (let i = 0; i <= n; i++)
        k.box(0.35 + (i * (w - 0.7)) / n, (base + top - 0.1) / 2, 0.14, 0.7, top - base - 0.1, 0.4, brick)
    })
    return true
  },
}
export default model
