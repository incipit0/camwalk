import { rng } from '../../art/pixel'
import { terrain } from '../kit'
import { paintFlats } from '../regional/estateFlats'
import { flatsHedge } from '../regional/lichfieldPlan'
import { bush, yew } from '../regional/newnhamPlanting'
import type { BuildingDetail } from './types'

// Beside the community hall. The stair side stands at the right of the first
// photograph, with a clipped hedge in front. The others show the gable and the
// kitchen side with its small windows, glazed doors, ramp and white rails. The
// south half of that side and the side of the flight are estimates.
// https://www.geograph.org.uk/photo/7729869 (March 2024)
// https://www.geograph.org.uk/photo/7716014 (February 2024)
// https://www.geograph.org.uk/photo/7112953 (March 2022)
// https://www.geograph.org.uk/photo/8251200 (February 2026)
const model: BuildingDetail = {
  id: 'w173044313',
  name: '161–171 Lichfield Road',
  partOf: 'w173044319',
  view: [2349.9, 1634.7, 2361.9, 1643.6, 3],
  eaves: 5.4,
  roofRise: 1.5,
  mass(k, site) {
    paintFlats(k, site, { edge: 10, numbers: [161, 171], plate: ['left', 'right'], gardenDoors: true })
    if (k.scope === 'building') return true
    // The hedge is clipped to a round back, like a row of low domes.
    const { a, b, h, deep } = flatsHedge
    const domes = 7,
      r = rng(173044313)
    terrain(k, () => {
      for (let i = 0; i < domes; i++) {
        const t = (i + 0.5) / domes
        const x = a[0] + t * (b[0] - a[0]),
          z = a[1] + t * (b[1] - a[1])
        bush(k, r, x, z, deep * (0.98 + r(0.06)), h * (i ? 1 : 0.86), yew)
      }
    })
    return true
  },
}
export default model
