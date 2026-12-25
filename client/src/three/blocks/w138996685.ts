import { gStaircase } from '../regional/selwynLodge'
import type { BuildingDetail } from './types'

// The south end of Blomfield’s Lodge has been G staircase since 1934. The
// Lodge panorama shows its court side. N Chadwick’s May 2017 photograph from
// the drive shows the stepped chimney and the low orange-brick rooms.
// https://www.geograph.org.uk/photo/5525367
// https://www.geograph.org.uk/photo/5529260
const model: BuildingDetail = {
  id: 'w138996685',
  name: 'G Staircase, Selwyn College',
  partOf: 'w112682557',
  view: [-752.4, 366, -750.3, 368.5, 4],
  mass(k, site) {
    gStaircase(k, site)
    return true
  },
}

export default model
