import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

const house: MalcolmHouse = {
  number: 28,
  shift: 0.054,
  slope: 9.43,
  ridge: 11.06,
  stacks: [['right', 4]],
}

const model: BuildingDetail = {
  id: 'w100322361',
  name: '28 Malcolm Street',
  view: [307, -473.1, 313.5, -474.6, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
