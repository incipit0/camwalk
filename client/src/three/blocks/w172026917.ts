import type { Vec2 } from '../../geo'
import {
  dress,
  gault,
  range,
  slate,
  stack,
  type Range,
  type Skin,
  type Storey,
} from '../regional/brooksideParts'
import { facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// West end of St Mary's School: early Victorian villas joined to it since 1929.
// History: https://capturingcambridge.org/newtown/bateman-street/st-marys-school-bateman-street/
// Extent and heights: Environment Agency 1 m survey, December 2019. Their sashes,
// doors and stacks are estimates from the type and date.
const a: Vec2 = [507.3, 997.8],
  b: Vec2 = [473.7, 1003.1]
const skin: Skin = {
  wall: gault,
  roof: slate,
  dress,
  sizes: { s: 1.15, n: 0.8 },
  panes: [3, 2],
  head: 'stock:#dbd6c0',
  paint: '#2f4a6b',
  trim: '#ece8dd',
}
const three = (bays: string, ground = bays): Storey[] => [
  [bays, 8.3, 1.45],
  [bays, 4.9, 1.8],
  [ground, 1.3, 2],
]
const ranges: Range[] = [
  { at: [23.8, 34, 0.1, 23.6], along: 'v', eaves: 11.1, ridge: 12.9, hips: [true, true], front: [...three('sss', 's.s'), ['.D.', 0.3, 2.6]], right: three('s.ss.ss'), back: three('ss'), left: three('.s....') }, // prettier-ignore
  { at: [14.3, 23.8, 5.3, 21.6], along: 'v', eaves: 11, ridge: 12.7, hips: [true, true], front: three('ss'), back: three('ss'), left: three('.ss') }, // prettier-ignore
  { at: [0, 14.3, 5.3, 12.7], eaves: 10.2, ridge: 11.5, hips: [true, false], front: three('ssss'), back: three('sss'), left: three('.') }, // prettier-ignore
  { at: [6.3, 14.3, 12.7, 19.4], eaves: 2.9, back: [['ss', 0.9, 1.5]], left: [['s', 0.9, 1.5]] },
]
const model: BuildingDetail = {
  id: 'w172026917',
  name: "Villas of St Mary's School",
  partOf: 'w172026859',
  view: [478, 984, 487, 1006, 5],
  wall: gault,
  roof: slate,
  eaves: 11,
  roofRise: 1.8,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      for (const r of ranges) range(k, { over: 0.4, ...r }, skin)
      for (const [x, v] of [
        [33, 6],
        [24.6, 14],
        [14.8, 9],
        [2, 9],
      ])
        stack(k, [x, v], [0.75, 1.9], [10.5, 14.4], gault, 4)
    })
    return true
  },
}
export default model
