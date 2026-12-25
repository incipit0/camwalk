import { brick, front, roof, tile, valley } from '../regional/honeyHill'
import type { BuildingDetail } from './types'

// The rear half of the stepped pair. Its ridge turns into the slope of the
// home beside the green. The survey shows the change of direction.
// https://www.geograph.org.uk/photo/6308667
export const eaves = 2.45,
  ridge = 5

const model: BuildingDetail = {
  id: 'w192235931',
  name: 'Honey Hill bungalows, churchyard side',
  partOf: 'w146626436',
  view: [-240.2, -763, -249.2, -769.8, 2.6],
  wall: brick,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    front(k, site, p[0], p[1], eaves, { windows: [1.7, 5.4], doors: [3.6] })
    front(k, site, p[1], p[2], eaves, { windows: [3.7] })
    front(k, site, p[2], p[3], eaves, { windows: [1.6, 4.6] })
    front(k, site, p[3], p[0], eaves)
    roof(k, [p[0], p[1], p[2], p[3]], eaves, ridge, [5.2])
    valley(k, p[3], p[0], eaves, ridge, 4)
    return true
  },
}
export default model
