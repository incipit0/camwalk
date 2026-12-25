import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

// The stack on the left stands beside the central half of the terrace.
const house: MalcolmHouse = {
  number: 6,
  shift: -0.17,
  slope: 9.03,
  ridge: 10.67,
  stacks: [
    ['left', 5],
    ['right', 4],
  ],
}

const model: BuildingDetail = {
  id: 'w100322378',
  name: '6 Malcolm Street',
  view: [311.7, -451, 305.2, -449.4, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
