import type { Vec2 } from '../../geo'
import {
  buff,
  dress,
  pantile,
  range,
  stack,
  type Range,
  type Skin,
  type Storey,
} from '../regional/brooksideParts'
import { deep, facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// Freemasons' Hall, built as Cheshunt College in 1913 and 1914 by P. Morley
// Horder, Grade II, with a west range of 1997 to 1999 by Freeland Rees Roberts.
// Pale brick, buff stone, dark pantiles, coped gables, leaded lights between
// mullions and tall stacks: photograph by Jo Edkins of the corner of Bateman
// Street (2019) and an old postcard of the front. The 1 m survey of
// December 2019 gives the ranges, eaves and ridges.
// The number of windows, the court and the west range are estimates.
const a: Vec2 = [476.7, 979.3],
  b: Vec2 = [467.3, 920.6]
const skin: Skin = {
  wall: buff,
  roof: pantile,
  dress,
  sizes: { m: 1.9, n: 1.25 },
  glazing: 'stone',
  paint: '#5b4634',
  trim: dress,
}
const both = (bays: string): Storey[] => [
  [bays, 1.1, 1.6],
  [bays, 4.7, 1.45],
]
const gable: Storey[] = [...both('m.m'), ['.n.', 8, 1.05]]
const ranges: Range[] = [
  // Along St Eligius Street, with four gables before it
  { at: [3.4, 56.5, 7.5, 15.7], eaves: 7.8, ridge: 11.3, front: [['...D......D...', 0.3, 2.5], ['...m......m...', 4.7, 1.45]], right: both('.m.'), back: both('..mmmmmmmmm..'), left: [] }, // prettier-ignore
  {
    at: [3.3, 13, 0.1, 9],
    along: 'v',
    eaves: 7.8,
    ridge: 11.7,
    front: gable,
    right: both('.n'),
    left: both('m.m'),
  },
  { at: [21.2, 29.8, 0.2, 9], along: 'v', eaves: 7, ridge: 10.6, front: gable, left: both('.n') },
  { at: [29.8, 38.5, 0.2, 9], along: 'v', eaves: 7, ridge: 10.6, front: gable, right: both('.n') },
  {
    at: [48, 58.3, 0.4, 9],
    along: 'v',
    eaves: 7,
    ridge: 10.6,
    front: gable,
    right: both('m.m'),
    left: both('.n'),
  },
  // South wing on Bateman Street, and north wing behind the car park
  { at: [0, 9.3, 8.8, 36.3], along: 'v', eaves: 7.6, ridge: 10.6, front: [], back: gable, right: both('...mmmm'), left: both('mmmnmmm') }, // prettier-ignore
  {
    at: [47.3, 55.8, 15.5, 49],
    along: 'v',
    eaves: 7.8,
    ridge: 11.2,
    right: both('mmmnmmmm'),
    left: both('mmmmmmmm'),
  },
  // West range
  { at: [30.6, 55.9, 48.6, 62.4], eaves: 7.8, ridge: 11.4, front: both('mmm...'), right: gable, back: both('mmmnnmmm'), left: gable }, // prettier-ignore
]
const model: BuildingDetail = {
  id: 'w172026858',
  name: "Freemasons' Hall",
  view: [487, 985.4, 470, 960, 5],
  wall: buff,
  roof: pantile,
  eaves: 7.8,
  roofRise: 3.4,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      for (const r of ranges) range(k, { over: 0.22, foot: deep, ...r }, skin)
      for (const [x, v, top] of [
        [14.2, 9.4, 15.2],
        [30, 13, 14.4],
        [46.5, 9.4, 14.8],
        [4.7, 22, 14],
      ])
        stack(k, [x, v], [1.9, 0.85], [7.8, top], buff, 4)
      // Balcony with stone balusters over the way in between the gables
      for (const x of [17.1, 43.2]) {
        range(k, { at: [x - 2.2, x + 2.2, 5.6, 7.6], eaves: 3.4, front: [['D', 0.3, 2.5]], right: [], left: [] }, skin) // prettier-ignore
        k.box(x, 4.3, -5.75, 4.4, 0.14, 0.24, dress)
        for (let i = 0; i <= 10; i++) k.box(x - 2.1 + i * 0.42, 3.85, -5.75, 0.13, 0.8, 0.13, dress)
      }
    })
    return true
  },
}
export default model
