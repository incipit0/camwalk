import { buff, stationTwin } from '../regional/stationOffices'
import type { BuildingDetail } from './types'

// 20 Station Road by tp bennett, completed in 2022 to 2023 as a pair with No. 22.
// Front bays, stone bands, entrance and wall lights: developer's photographs.
// https://www.cb1cambridge.co.uk/offices/20-station-road
// Same outline and parapet as No. 22: officer report on 15/0864/FUL.
// https://democracy.cambridge.gov.uk/documents/s30243/150864FUL%20Report.pdf
// Plant height: the street section in the plans pack for 25/04039/FUL, scaled.
// Estimated: both sides beyond the first bays, and the rear.
const model: BuildingDetail = {
  id: 'w1416318379',
  name: '20 Station Road',
  view: [1090.6, 1025.4, 1092.4, 1044.4, 8],
  wall: buff,
  eaves: 19.7,
  roofRise: 0,
  mass: (k, site) => stationTwin(k, site, 20),
}
export default model
