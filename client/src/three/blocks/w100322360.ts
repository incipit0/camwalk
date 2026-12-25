import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 27,
  shift: 0.215,
  slope: 9.6,
  ridge: 11.22,
  stacks: [['right', 6]],
}

const model: BuildingDetail = {
  id: 'w100322360',
  name: '27 Malcolm Street',
  view: [307.5, -467, 314.0, -468.5, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
