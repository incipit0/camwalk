import type { Vec2 } from '../../geo'
import { buff, range, type Skin } from '../regional/brooksideParts'
import { facing } from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// Flat-roofed block behind St Mary's School. Extent and height: Environment
// Agency 1 m survey, December 2019. Its walls and windows are estimates that
// follow the front of 1962 to 1964.
const a: Vec2 = [512, 1025.6],
  b: Vec2 = [528.3, 1023.6]
const skin: Skin = {
  wall: buff,
  roof: 'matte:#74777a',
  dress: '#c9c5b8',
  sizes: { W: 2.7, w: 1.6 },
  glazing: 'steel',
  frame: '#eceae3',
  paint: '#2f4a6b',
  trim: '#d8d5ca',
}
const model: BuildingDetail = {
  id: 'w172026888',
  name: "Garden block of St Mary's School",
  partOf: 'w172026859',
  view: [521.2, 1033.5, 520.2, 1024.6, 4],
  wall: buff,
  roof: 'matte:#74777a',
  eaves: 7.8,
  roofRise: 0,
  facade: () => true,
  mass(k) {
    facing(k, a, b, () => {
      range(k, { at: [0, 16.4, 0, 12.9], eaves: 7.8, front: [['WWWW', 4.5, 1.8], ['WW.W', 1, 1.9], ['..D.', 0.15, 2.5]], right: [], back: [['ww...', 4.5, 1.6]], left: [['www', 4.5, 1.6], ['www', 1, 1.7]] }, skin) // prettier-ignore
      range(k, { at: [7, 16.4, 12.9, 14.7], eaves: 7.8, back: [['ww', 4.5, 1.6]], left: [] }, skin)
    })
    return true
  },
}
export default model
