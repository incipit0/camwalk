import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// Stair side to the inner path. The site plan puts the store at the back on
// the west side.
const model: BuildingDetail = {
  id: 'w172664145',
  name: '255–265 Lichfield Road',
  partOf: 'w173044319',
  view: [2343.4, 1776.4, 2357.8, 1770.3, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 9, numbers: [255, 265] })
    return true
  },
}
export default model
