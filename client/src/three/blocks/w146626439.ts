import { bicycle } from '../furniture'
import { honeyGreen } from '../regional/castleEndGround'
import { brick, front, roof, tile } from '../regional/honeyHill'
import type { BuildingDetail } from './types'

// This home stands across the end of its neighbour. Three white lights
// over a painted panel fill the gable beside Kettle's Yard.
// https://www.geograph.org.uk/photo/2210783
// https://www.geograph.org.uk/photo/4434676
export const eaves = 2.45,
  ridge = 5.3

const model: BuildingDetail = {
  id: 'w146626439',
  name: 'Honey Hill bungalows, green side',
  partOf: 'w146626436',
  view: [-254.5, -747.5, -256.3, -761, 2.6],
  wall: brick,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    front(k, site, p[0], p[1], eaves, { bay: 4.25 })
    front(k, site, p[1], p[2], eaves)
    front(k, site, p[2], p[3], eaves, { windows: [5.4] })
    front(k, site, p[3], p[0], eaves, { windows: [1.5, 3.7, 5.7], doors: [7.4] })
    roof(k, [p[3], p[0], p[1], p[2]], eaves, ridge, [6.2])
    if (k.scope !== 'building') honeyGreen(k, bicycle)
    return true
  },
}
export default model
