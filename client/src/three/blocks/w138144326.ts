import type { Vec2 } from '../../geo'
import { dress, range, red, stack, tile, type Range, type Skin, type Storey } from '../regional/brooksideParts'
import { facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// Stamp Building of The Leys School. Red brick, red tiles, mullioned windows
// and the gable to Trumpington Road with its stone bay of three storeys:
// Geograph 7200261 (24 December 2021). The 1 m survey of
// December 2019 gives the ranges and their heights. The windows away from the
// road are estimates.
// https://www.geograph.org.uk/photo/7200261
const a: Vec2 = [269.2, 878.2],
  b: Vec2 = [304.4, 876]
const skin: Skin = {
  wall: red,
  roof: tile,
  dress,
  sizes: { m: 2, n: 1.25 },
  glazing: 'stone',
  paint: '#4b3a2c',
  bands: [4],
  trim: dress,
}
const four = (bays: string, ground = bays): Storey[] => [
  [bays, 11, 1.5],
  [bays, 7.8, 1.7],
  [bays, 4.5, 1.8],
  [ground, 1.1, 1.9],
]
const ranges: Range[] = [
  { at: [20.3, 28.1, 0.1, 23.7], along: 'v', eaves: 13.5, ridge: 17, front: [...four('m.m'), ['.n.', 14, 1.2]], right: four('mm..mmm', 'mm..m.m'), back: [...four('m.m'), ['.n.', 14, 1.2]], left: four('mm..mm') }, // prettier-ignore
  { at: [0, 20.4, 5.8, 15.3], eaves: 13.5, ridge: 17.2, front: [...four('mmnmm', 'mm.mm'), ['..D..', 0.2, 2.6]], back: four('mmnmm'), left: [...four('m.m'), ['.n.', 14, 1.2]] }, // prettier-ignore
  {
    at: [28, 34.2, 7.8, 15.5],
    eaves: 12.6,
    ridge: 16.4,
    front: four('m'),
    right: [['.n.', 13.2, 1.3]],
    back: four('m'),
  },
]
const model: BuildingDetail = {
  id: 'w138144326',
  name: 'Stamp Building, The Leys School',
  partOf: 'w138144307',
  view: [323, 872, 303, 865, 7],
  wall: red,
  roof: tile,
  eaves: 13.5,
  roofRise: 3.6,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      for (const r of ranges) range(k, { over: 0.2, ...r }, skin)
      const bay: Storey[] = [
        ['m', 8.3, 2.2],
        ['m', 4.8, 2.2],
        ['m', 1.2, 2.3],
      ]
      range(k, { at: [34.2, 35.2, 9.4, 13.9], eaves: 11.4, front: [], right: bay, back: [] }, { ...skin, wall: dress, sizes: { m: 3.4 }, bands: [4.2, 7.7] }) // prettier-ignore
      stack(k, [19, 10.5], [2.2, 0.9], [15, 20], red, 5)
      stack(k, [2.4, 10.5], [2, 0.9], [15, 19.4], red, 4)
    })
    return true
  },
}
export default model
