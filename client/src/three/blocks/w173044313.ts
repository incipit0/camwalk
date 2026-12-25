import { rng } from '../../art/pixel'
import { terrain } from '../kit'
import { paintFlats } from '../regional/estateFlats'
import { courts, flatsHedge, garageHedge } from '../regional/lichfieldPlan'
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
        // The end domes stay inside the ends of the solid.
        const t = 0.15 + (0.7 * i) / (domes - 1)
        const x = a[0] + t * (b[0] - a[0]),
          z = a[1] + t * (b[1] - a[1])
        bush(k, r, x, z, deep * (0.98 + r(0.06)), h * (i ? 1 : 0.86), yew)
      }
      const { at, long, deep: wide, h: high, turn } = garageHedge
      // Close together, so that they grow into one round back.
      for (const t of [-1, -0.5, 0, 0.5, 1]) {
        const d = t * (long / 2 - wide / 2)
        const [x, z] = [at[0] + d * Math.cos(turn), at[1] + d * Math.sin(turn)]
        bush(k, r, x, z, wide * (t % 1 ? 1 : 0.94), high * (1 - 0.16 * t * t), yew)
      }
      for (const ring of courts.north) k.convexGround(ring, -0.012, 'asphalt:#8d8a85')
    })
    return true
  },
}
export default model
