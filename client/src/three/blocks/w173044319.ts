import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// The block on the bend. Its ridge lies well off centre, so the gable to the
// road rises slowly from the stair side and drops at the back. John Sutton, 20
// July 2025:
// https://www.geograph.org.uk/photo/8100718
const model: BuildingDetail = {
  id: 'w173044319',
  name: 'Lichfield Road estate flats',
  aliases: ['Lichfield Road flats', 'Lichfield Road estate'],
  view: [2330.6, 1632.2, 2336.9, 1623.8, 3.1],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, {
      edge: 12,
      bar: { near: 5.4, ridge: 7.9, far: 7.2, at: 0.77 },
      plate: ['right', 'left'],
      screen: true,
    })
    return true
  },
}
export default model
