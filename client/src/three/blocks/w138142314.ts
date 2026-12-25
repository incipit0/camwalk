import type { Vec2 } from '../../geo'
import { dress, gault, range, slate, stack, white, type Skin, type Storey } from '../regional/brooksideParts'
import { canted, facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// 1 Brookside, a villa of the early nineteenth century at the edge of the
// Botanic Garden, Grade II. Grey gault brick, hipped slates, two tall stacks,
// the bay of two storeys towards Brookside and the red doors on the street:
// photographs on Wikimedia Commons of 2019 and Geograph 7780749 (16 July 2023). The 1 m survey of December
// 2019 gives the eaves and the ridge. The garden side is an estimate.
const a: Vec2 = [398.1, 1004.3],
  b: Vec2 = [373.3, 1006.4]
const skin: Skin = {
  wall: gault,
  roof: slate,
  dress,
  sizes: { s: 1.05 },
  panes: [3, 2],
  head: 'stock:#dbd6c0',
  paint: '#a02c28',
  bands: [3.9],
  trim: white,
}
const two = (bays: string, ground = bays): Storey[] => [
  [bays, 4.6, 1.75],
  [ground, 1.2, 1.9],
]
const floors: Vec2[] = [
  [1, 2.1],
  [4.6, 1.8],
]
const model: BuildingDetail = {
  id: 'w138142314',
  name: '1 Brookside, Botanic Garden',
  view: [372, 996, 384, 1006, 4],
  wall: gault,
  roof: slate,
  eaves: 7.5,
  roofRise: 2.3,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      range(k, { at: [0, 23.1, 0.1, 10], eaves: 7.5, ridge: 9.9, hips: [true, true], over: 0.45, front: [...two('ssssss', 's.ss.s'), ['.D..D.', 0.15, 2.5]], right: two('s...s'), back: two('s.....s'), left: two('s.s') }, skin) // prettier-ignore
      facing(k, [23.1, -0.1], [23.1, -10], () =>
        canted(k, 5, [2.6, 1.5, 1.5], [-0.4, 7.45], gault, floors, dress, { cols: 3 })
      )
      facing(k, [23.1, -10], [0, -10], () =>
        canted(k, 14.5, [3.4, 2, 2.9], [-0.4, 7.45], gault, floors, dress, { cols: 3 })
      )
      stack(k, [19.4, 5], [1.5, 0.8], [8, 13.4], gault, 3)
      stack(k, [6, 5], [1.9, 0.8], [8, 12.4], gault, 4)
    })
    return true
  },
}
export default model
