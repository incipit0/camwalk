import type { Vec2 } from '../../geo'
import { range, red, type Skin } from '../regional/brooksideParts'
import { deep, facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// Music School of The Leys School by Cowper Griffith, 2005. Orange brick with
// pale copings, a steep dark tiled roof, copper vents on the ridge and a drum in
// timber: Geograph 7184160 (24 December 2021). The 1 m survey of December 2019 gives the
// heights and the place of the vents and the drum. The windows are estimates.
// https://www.geograph.org.uk/photo/7184160
const a: Vec2 = [294.1, 909.4],
  b: Vec2 = [309.5, 908.2]
const copper = 'metal:#6f9c86',
  roof = 'slate:#6f5f57',
  timber = 'matte:#9b7650'
const skin: Skin = {
  wall: red,
  roof,
  dress: 'stone:#e8d6b0',
  sizes: { W: 2.2, n: 0.6 },
  glazing: 'steel',
  frame: '#4a4d4e',
  paint: '#6d5641',
  trim: 'stone:#e8d6b0',
}
const model: BuildingDetail = {
  id: 'w138144321',
  name: 'Music School, The Leys School',
  partOf: 'w138144307',
  view: [322, 905, 305, 896, 5],
  wall: red,
  roof,
  eaves: 7.6,
  roofRise: 6,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      range(k, { at: [1.8, 13.6, 0.1, 24.8], along: 'v', eaves: 7.6, ridge: 13.6, over: 0.15, front: [['n.W.n', 1.2, 2.4], ['.n.n.', 5, 1.8]], right: [['n.n.....n.n', 1.2, 4.4]], back: [['n...n', 1.2, 2.4]], left: [['n.n.....n.n', 1.2, 4.4]] }, skin) // prettier-ignore
      range(k, { at: [4.9, 10.8, 24.8, 27], along: 'v', eaves: 6.4, ridge: 9.4, over: 0.12, right: [], back: [['W', 1, 3.6]], left: [] }, skin) // prettier-ignore
      // Lower aisles in the middle of both long sides
      range(k, { at: [0.2, 1.9, 9, 16.5], eaves: 4.6, front: [], back: [], left: [['WDW', 0.2, 2.6]] }, skin)
      range(k, { at: [13.5, 15.2, 9, 17], eaves: 4.6, front: [], right: [['nnnnnn', 1, 2.6]], back: [] }, skin)
      for (const v of [5, 20.6]) {
        k.box(7.7, 14, -v, 1.5, 1.8, 2.2, copper)
        for (const y of [13.8, 14.2, 14.6]) k.box(7.7, y, -v, 1.62, 0.1, 2.32, '#4f7565')
        k.box(7.7, 14.98, -v, 1.8, 0.14, 2.5, copper)
      }
      k.cyl(1.6, (6.1 + deep) / 2, -4.6, 2.1, 2.1, 6.1 - deep, timber, 20)
      k.cyl(1.6, 6.15, -4.6, 2.2, 2.2, 0.14, copper, 20)
    })
    return true
  },
}
export default model
