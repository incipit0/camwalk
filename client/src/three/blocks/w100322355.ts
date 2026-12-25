import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

// The north gable faces Jesus Lane above the garden wall.
const house: MalcolmHouse = {
  number: 29,
  shift: -0.189,
  slope: 9.19,
  ridge: 10.82,
  gable: 'left',
  stacks: [
    ['left', 5],
    ['right', 5],
  ],
}

const model: BuildingDetail = {
  id: 'w100322355',
  name: '29 Malcolm Street',
  view: [306.3, -479.3, 313.0, -480.8, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
