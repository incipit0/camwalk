import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// North block at the bend. The bar has even gables. The end unit against
// w173044319 has its high wall on the west and falls to the east, the mirror
// image of that roof.
const model: BuildingDetail = {
  id: 'w173044322',
  name: 'Lichfield Road estate flats (north block)',
  partOf: 'w173044319',
  view: [2319.4, 1619.7, 2329.5, 1604.4, 3.6],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, end: { near: 5.4, ridge: 7.9, far: 7.2, at: 0.77 } })
    return true
  },
}
export default model
