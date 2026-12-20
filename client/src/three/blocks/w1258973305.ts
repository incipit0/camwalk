import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import { rigid } from '../kit'
import { front, honey, lodge } from '../regional/emmanuelFront'
import type { BuildingDetail } from './types'

// Main Porters’ Lodge, not the former entrance across Emmanuel Street.
// https://www.emma.cam.ac.uk/contact/findus
// https://www.greatercambridgeplanning.org/media/idupd2qv/downing-street.pdf#page=4
const essex = region.buildings.find((b) => b.id === 'w161131042')!
const model: BuildingDetail = {
  id: 'w1258973305',
  name: 'Emmanuel College Porters’ Lodge',
  // Match the existing exterior stop, including the 0.21 radian pitch.
  view: [414.4, 50.6, 422.03, 46, 3.579],
  eaves: 8.02,
  wall: honey,
  roofRise: 1.79,
  mass(k) {
    // This room is within the Essex range. A second automatic shell would
    // protrude through its roof. Give the GLB a backing only in isolation.
    rigid(k, foundationLevel(essex), () =>
      front(k, () => {
        if (k.scope === 'building') {
          k.box(0, 3.95, -2.76, 5.192, 8.14, 5.52, honey)
          k.box(0, 8.057, -2.76, 5.256, 0.11, 5.602, 'slate:#969a99')
        }
        lodge(k)
      })
    )
    return true
  },
}
export default model
