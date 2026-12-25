import { thirty } from '../regional/brookgateOffices'
import type { BuildingDetail } from './types'

// 30 Station Road by tp bennett, opened in May 2022.
// Stone frame, two-storey openings and ground floor towards Warren Close, July 2023:
// https://www.geograph.org.uk/photo/7563754
// It is newer than the lidar of December 2019, so its height is an estimate
// from its neighbours and seven storeys. The entrance, the rear, the west side,
// the set-back top floor and the planted beds are estimates too.
const model: BuildingDetail = {
  id: 'w45826573',
  name: '30 Station Road',
  view: [1168.6, 1037, 1171.8, 1061.4, 10],
  wall: 'matte:#d2c5b1',
  eaves: 27.6,
  roofRise: 0,
  mass: thirty,
}
export default model
