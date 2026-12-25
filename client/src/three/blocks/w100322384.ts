import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 3,
  shift: 0.105,
  slope: 9.3,
  ridge: 10.95,
  stacks: [['right', 4]],
}

const model: BuildingDetail = {
  id: 'w100322384',
  name: '3 Malcolm Street',
  view: [310.4, -469.4, 303.9, -467.9, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
