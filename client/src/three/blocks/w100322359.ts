import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 26,
  shift: 0.091,
  slope: 9.47,
  ridge: 11.1,
  gable: 'right',
  stacks: [['right', 5]],
}

const model: BuildingDetail = {
  id: 'w100322359',
  name: '26 Malcolm Street',
  view: [308, -460.8, 314.5, -462.3, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
