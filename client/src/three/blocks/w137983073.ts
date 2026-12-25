import { front, setback } from '../regional/castleEndTimber'
import { coryWest } from '../regional/castleEndCory'
import type { BuildingDetail } from './types'

// The west house of Cory House. Keep the 2.4 m service way beside it open.
const model: BuildingDetail = {
  id: 'w137983073',
  name: 'Cory House',
  partOf: 'w137983089',
  view: [-190, -745.5, -190.6, -731, 3.6],
  mass(k, site) {
    front(k, site, 2, 0.12, (f) => {
      coryWest(f)
      setback(k, f, ['w3792618'], 0, f.w)
    })
    return true
  },
}
export default model
