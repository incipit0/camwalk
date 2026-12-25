import { terrain } from '../kit'
import { paintFlats } from '../regional/estateFlats'
import { courts } from '../regional/lichfieldPlan'
import type { BuildingDetail } from './types'

// Stair side to Lichfield Road at the south end of the estate, with the store
// at the back on the south side. The stair side to Lichfield Road is not
// photographed. It follows the sister block at 70–80. The garage court behind it
// is on the council's site plan of 2023.
const model: BuildingDetail = {
  id: 'w173045555',
  name: '303–313 Lichfield Road',
  partOf: 'w173044319',
  view: [2306.6, 1815.3, 2319.3, 1823.9, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, numbers: [303, 313] })
    if (k.scope !== 'building')
      terrain(k, () => {
        for (const ring of courts.south) k.convexGround(ring, -0.012, 'asphalt:#8d8a85')
      })
    return true
  },
}
export default model
