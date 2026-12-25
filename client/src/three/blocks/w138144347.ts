import type { Vec2 } from '../../geo'
import { dress, range, red, stack, tile, type Range, type Skin, type Storey } from '../regional/brooksideParts'
import { facing, lead } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// King's Building of The Leys School, opened by King George V in 1914.
// The 1 m survey of December 2019 gives three gabled cross ranges, the height of
// the walls and roofs, and a turret on the middle of the ridge. Red brick,
// stone mullions and red tiles follow the Stamp Building beside it in
// photographs of December 2021. The bays and the form of the turret are estimates.
const a: Vec2 = [289.4, 752.8],
  b: Vec2 = [291.8, 795]
const skin: Skin = {
  wall: red,
  roof: tile,
  dress,
  sizes: { m: 2, n: 1.3 },
  glazing: 'stone',
  paint: '#4b3a2c',
  bands: [4, 7.4],
  trim: dress,
}
const three = (bays: string, ground = bays): Storey[] => [
  [bays, 7.9, 1.75],
  [bays, 4.6, 1.95],
  [ground, 1.2, 2],
]
const gable: Storey[] = [...three('m.m'), ['.n.', 11.2, 1.2]]
const middle: Storey[] = [...three('m.m'), ['.D.', 0.2, 2.8], ['.n.', 4.8, 1.7], ['.n.', 11.2, 1.2]]
const ranges: Range[] = [
  {
    at: [0.1, 42.1, 0.5, 9.1],
    eaves: 10.7,
    ridge: 14.2,
    front: three('...mmm..mmm...'),
    back: three('...mmm..mmm...'),
  },
  {
    at: [0, 8.4, 0, 9.7],
    along: 'v',
    eaves: 10.7,
    ridge: 14.7,
    front: gable,
    back: gable,
    right: [],
    left: three('m.m'),
  },
  {
    at: [20.4, 28, 0, 9.7],
    along: 'v',
    eaves: 10.7,
    ridge: 14.7,
    front: middle,
    back: middle,
    right: [],
    left: [],
  },
  { at: [33.8, 42.2, 0, 9.7], along: 'v', eaves: 10.7, ridge: 14.7, front: gable, back: gable, right: three('m.m'), left: [] }, // prettier-ignore
]
const model: BuildingDetail = {
  id: 'w138144347',
  name: "King's Building, The Leys School",
  partOf: 'w138144307',
  view: [322, 775, 300, 773, 6],
  wall: red,
  roof: tile,
  eaves: 10.7,
  roofRise: 3.5,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      for (const r of ranges) range(k, { over: 0.2, ...r }, skin)
      for (const x of [9.6, 32.6]) stack(k, [x, 4.8], [0.9, 2.2], [12, 17], red, 5)
      const [x, z] = [24.2, -4.85]
      k.box(x, 15.2, z, 1.9, 1.6, 1.9, lead)
      for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(x + s * 0.7, 16.7, z + t * 0.7, 0.18, 1.5, 0.18, '#ece8dd') // prettier-ignore
      k.box(x, 17.5, z, 2, 0.16, 2, '#ece8dd')
      k.cyl(x, 18.3, z, 0.05, 1.2, 1.5, lead, 4, Math.PI / 4)
      k.rod(x, 19, z, x, 20.2, z, 0.03, '#33383c', 4)
    })
    return true
  },
}
export default model
