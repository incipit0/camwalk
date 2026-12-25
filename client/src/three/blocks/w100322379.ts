import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 5,
  shift: 0.056,
  slope: 9.26,
  ridge: 10.9,
  stacks: [['right', 6]],
}

const model: BuildingDetail = {
  id: 'w100322379',
  name: '5 Malcolm Street',
  view: [311.2, -457.1, 304.7, -455.6, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
