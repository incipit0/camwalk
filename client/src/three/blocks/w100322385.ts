import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 2,
  shift: -0.105,
  slope: 9.1,
  ridge: 10.73,
  stacks: [['right', 6]],
}

const model: BuildingDetail = {
  id: 'w100322385',
  name: '2 Malcolm Street',
  view: [309.9, -475.5, 303.4, -474.0, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
