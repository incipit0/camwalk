import { jesusHouse, type JesusHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

// The blank west gable closes the view across the mouth of Malcolm Street.
// Its garden wall starts beside the railings and runs to the gable of No 29.
// https://www.geograph.org.uk/photo/8222020
const house: JesusHouse = {
  number: 35,
  door: 0.72,
  sitting: 3.97,
  dormers: [0.76, 4.02],
  gable: 'right',
  stack: 'right',
  garden: [
    [312.53, -502.95],
    [311.3, -494],
    [313, -482.4],
  ],
}

const model: BuildingDetail = {
  id: 'w100355794',
  name: '35 Jesus Lane',
  view: [317.3, -512.3, 318.4, -501.2, 3.4],
  mass: (k, b) => jesusHouse(k, b, house),
}

export default model
