import { fawcettCourt } from '../regional/fawcettCourt'
import type { BuildingDetail } from './types'

// Fawcett Court, 6 Charles Babbage Road, by MacCormac Jamieson Prichard.
// The outline is mapped, the roof heights are from 1 m LiDAR, and the bands and
// windows of the south, east and west fronts follow the photographs.
// https://www.e-architect.com/architects/maccormac-jamieson-prichard
// https://www.geograph.org.uk/photo/7929059 (21 August 2024, present timber)
// https://www.geograph.org.uk/photo/6578943 (24 August 2020, avenue side)
// https://www.geograph.org.uk/photo/1290063 (21 February 2009, west and court sides)
// https://www.cambridge2000.com/cambridge2000/html/2004/PA1016609.html (10 October 2004)
// The north side and the range across the court are estimates.
const model: BuildingDetail = {
  id: 'w164348260',
  name: 'Fawcett Court',
  view: [-1846.5, -617.8, -1864.4, -635.2, 5],
  eaves: 11.4,
  roofRise: 0,
  wall: 'matte:#5a4335',
  roof: 'matte:#6a6b69',
  mass: fawcettCourt,
}
export default model
