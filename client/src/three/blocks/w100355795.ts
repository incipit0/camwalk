import { jesusHouse, type JesusHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: JesusHouse = {
  number: 37,
  door: 0.96,
  sitting: 4.2,
  dormers: [1.3, 4.4],
  gable: 'left',
  stack: 'right',
  guards: true,
}

const model: BuildingDetail = {
  id: 'w100355795',
  name: '37 Jesus Lane',
  view: [330.4, -509.8, 331.5, -499.3, 3.4],
  mass: (k, b) => jesusHouse(k, b, house),
}

export default model
