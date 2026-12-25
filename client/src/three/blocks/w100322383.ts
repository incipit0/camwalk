import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 4,
  shift: 0.178,
  slope: 9.38,
  ridge: 11.02,
  stacks: [['right', 5]],
}

const model: BuildingDetail = {
  id: 'w100322383',
  name: '4 Malcolm Street',
  view: [310.8, -463.2, 304.3, -461.7, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
