import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// West block at the bend. No photograph shows its front, so it follows its
// sisters. The 2022 survey gives both roofs the usual even gables.
const model: BuildingDetail = {
  id: 'w173044314',
  name: 'Lichfield Road estate flats (west block)',
  partOf: 'w173044319',
  view: [2297.6, 1618.4, 2304.6, 1606.6, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 11 })
    return true
  },
}
export default model
