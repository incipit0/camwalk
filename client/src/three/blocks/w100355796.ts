import { jesusHouse, type JesusHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: JesusHouse = {
  number: 36,
  door: 0.9,
  sitting: 4.08,
  dormers: [1.02, 4.17],
  stack: 'right',
  downpipe: 2.58,
}

const model: BuildingDetail = {
  id: 'w100355796',
  name: '36 Jesus Lane',
  view: [323.6, -511.2, 324.9, -500.3, 3.4],
  mass: (k, b) => jesusHouse(k, b, house),
}

export default model
