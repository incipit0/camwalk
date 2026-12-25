import { paintFlats } from '../regional/estateFlats'
import type { BuildingDetail } from './types'

// The council’s photograph shows this side: number plate, glazed box, passage
// with a dark red rail and the flight on its left. It carries no date. The
// gable to Lichfield Road has a plate at its south corner:
// https://www.cambridge.gov.uk/lichfield-road-sheltered-housing-scheme
// https://www.geograph.org.uk/photo/7716014 (February 2024)
// https://www.geograph.org.uk/photo/6389643 (February 2020)
const model: BuildingDetail = {
  id: 'w172664131',
  name: '70–80 Lichfield Road',
  partOf: 'w173044319',
  view: [2336.2, 1637.7, 2327.4, 1647.2, 2.9],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 9, numbers: [70, 80], plate: ['left', 'left'] })
    return true
  },
}
export default model
