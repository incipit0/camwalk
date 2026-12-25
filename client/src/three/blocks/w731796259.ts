import { fiftySixty } from '../regional/brookgateOffices'
import type { BuildingDetail } from './types'

// 50/60 Station Road by Grimshaw, completed in April 2019.
// Fronts, colonnade, link, pod and lettering: architect's photographs,
// https://grimshaw.global/projects/workplace/50-60-station-road/
// Side towards Warren Close, July 2023: https://www.geograph.org.uk/photo/7563754
// East side and the low yard building, 2025: https://www.geograph.org.uk/photo/8010124
// Parapets and plant: Environment Agency 1 m lidar, December 2019.
// Estimated: the walls between the two blocks, the yard front to the south and west,
// and every position in the forecourt.
const model: BuildingDetail = {
  id: 'w731796259',
  name: '50/60 Station Road',
  view: [1216, 1046.4, 1222.2, 1067.4, 12],
  wall: 'matte:#e6dbc7',
  eaves: 29.8,
  roofRise: 0,
  mass: fiftySixty,
}
export default model
