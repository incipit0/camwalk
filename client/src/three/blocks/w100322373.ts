import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

// The north gable faces Jesus Lane above the garden wall.
const house: MalcolmHouse = {
  number: 1,
  shift: -0.34,
  slope: 8.86,
  ridge: 10.5,
  gable: 'right',
  stacks: [['right', 5]],
}

const model: BuildingDetail = {
  id: 'w100322373',
  name: '1 Malcolm Street',
  view: [309.7, -481.6, 303.0, -480.1, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
