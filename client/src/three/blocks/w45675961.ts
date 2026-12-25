import { buff, stationTwin } from '../regional/stationOffices'
import type { BuildingDetail } from './types'

// 22 Station Road by Grimshaw, about 2015. The building before No. 20, its pair.
// Bays, stone base, glass corners, cornice and set-back top: developer's photograph.
// https://www.cb1cambridge.co.uk/offices/22-station-road
// Parapet, top floor and plant: Environment Agency 1 m lidar, 11 December 2019.
// "Identical" outlines of the pair: officer report on 15/0864/FUL.
// Estimated: rear, ground floor of both sides, and the split of the plant roof.
const model: BuildingDetail = {
  id: 'w45675961',
  name: '22 Station Road',
  view: [1131.6, 1034.3, 1133.4, 1052.7, 9],
  wall: buff,
  eaves: 19.7,
  roofRise: 0,
  mass: (k, site) => stationTwin(k, site, 22),
}
export default model
