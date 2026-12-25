import type { Vec2 } from '../../geo'
import { buff, range, type Range, type Skin, type Storey } from '../regional/brooksideParts'
import { facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// St Mary's School. The long flat-roofed front of yellow brick on four storeys
// is of 1962 to 1964 by David Roberts and joins older villas behind it.
// History: https://capturingcambridge.org/newtown/bateman-street/st-marys-school-bateman-street/
// Heights and the extent of each part: Environment Agency 1 m survey, December 2019.
// The division of the front into bays, the place of the entrance and all
// windows at the back are estimates.
const a: Vec2 = [572.4, 980.4],
  b: Vec2 = [490, 990.4]
const skin: Skin = {
  wall: buff,
  roof: 'slate:#8d959d',
  dress: '#c9c5b8',
  sizes: { W: 2.7, w: 1.6, n: 0.9 },
  glazing: 'steel',
  frame: '#eceae3',
  paint: '#2f4a6b',
  trim: '#d8d5ca',
}
const four = (bays: string, ground = bays, lift = 0): Storey[] => [
  [bays, 10.7 + lift, 1.6],
  [bays, 7.5 + lift, 1.6],
  [bays, 4.3 + lift, 1.6],
  [ground, 1.1, 1.7],
]
const ranges: Range[] = [
  { at: [52.1, 82.8, 1.6, 9.6], eaves: 13, front: [...four('WWWWWWWWW', 'WWWW.WWWW'), ['....D....', 0.15, 2.6]], right: four('.n.'), back: four('wwwwwwwww'), left: four('n') }, // prettier-ignore
  { at: [49.3, 52.1, 5.3, 9.6], eaves: 12.6, front: four('w'), back: four('w') },
  { at: [29.9, 49.3, 0.1, 8.2], eaves: 12.9, front: four('wwwwwww'), right: four('.n'), back: four('wwwwwww'), left: [] }, // prettier-ignore
  { at: [9.4, 29.9, 0.9, 9.6], eaves: 14, front: four('WwwWwwW', undefined, 0.5), right: [], back: four('wwwwww', undefined, 0.5), left: four('.n.', '...', 0.5) }, // prettier-ignore
  {
    at: [0, 9.4, 0.9, 7.9],
    eaves: 3.6,
    front: [['wDw', 0.15, 2.4]],
    back: [['ww', 1, 1.6]],
    left: [['w', 1, 1.6]],
  },
  {
    at: [22.8, 33.2, 8.2, 24.2],
    eaves: 12.9,
    right: four('wwwwww'),
    left: four('wwwwww'),
    back: [['ww', 10.7, 1.6]],
  },
  { at: [22.8, 48.9, 24.1, 37.8], eaves: 6.4, ridge: 7.1, front: [['WWWWWW', 2.6, 2.6]], right: [], back: [['WWWWWWWW', 2.6, 2.6]], left: [['.D.', 0.15, 2.5]] }, // prettier-ignore
  { at: [48.8, 66.4, 9.6, 22.6], eaves: 7.5, right: [], back: [['wwwww', 4.4, 1.6], ['wwwww', 1.1, 1.7]], left: [['www', 4.4, 1.6]] }, // prettier-ignore
]
const model: BuildingDetail = {
  id: 'w172026859',
  name: "St Mary's School, Bateman Street",
  view: [520, 971, 512, 988, 6],
  wall: buff,
  roof: 'matte:#74777a',
  eaves: 13,
  roofRise: 0,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      for (const r of ranges) range(k, r, skin)
      // Plant room on the roof, and a canopy at the entrance
      range(k, { at: [26, 30, 5, 9], foot: 12.9, eaves: 15.2, front: [], right: [], back: [], left: [] }, skin)
      k.box(67.5, 3.05, -0.9, 4.4, 0.22, 2, '#d8d5ca')
    })
    return true
  },
}
export default model
