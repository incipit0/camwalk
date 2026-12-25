import { malcolmHouse, type MalcolmHouse } from '../regional/malcolmHouses'
import type { BuildingDetail } from './types'

// A gated passage separates this house from No 26.
const house: MalcolmHouse = {
  number: 25,
  shift: -0.081,
  slope: 9.3,
  ridge: 10.93,
  gable: 'left',
  stacks: [
    ['left', 4],
    ['right', 6],
  ],
  passage: 2.82,
}

const model: BuildingDetail = {
  id: 'w100322365',
  name: '25 Malcolm Street',
  view: [308.7, -451.9, 315.2, -453.4, 3.2],
  mass: (k, b) => malcolmHouse(k, b, house),
}

export default model
