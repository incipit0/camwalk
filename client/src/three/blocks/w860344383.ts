import { length, yawOf } from '../roadPlan'
import type { BuildingDetail } from './types'

// The community rooms occupy the first two levels of H1. The kit draws
// the shared block, including the D bays in the twelve-bay Plaza elevation.
// The photograph shows the steel-framed entrance and the high lettering.
// https://www.cambridge.gov.uk/darwin-green-community-rooms
// https://democracy.cambridge.gov.uk/documents/s34066/DG1%20LC%20Final%20JDCC%20report%20May%202016.pdf
export default {
  id: 'w860344383',
  name: 'Darwin Green Community Rooms',
  view: [-1150.8, -2333.7, -1160.37, -2323.2, 3.12],
  extra(k, { points }) {
    const a = points[5],
      b = points[6]
    const bay = length(a, b) / 12
    const pier = 'stock:#b39678',
      steel = 'metal:#9b9c98'
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      // A deeper brick frame spans pairs of lights across the public floors.
      for (let i = 0; i <= 12; i += 2) {
        const x = i === 0 ? 0.14 : i === 12 ? 12 * bay - 0.14 : i * bay
        k.box(x, 3.66, 0.09, 0.275, 7.45, 0.24, pier)
      }
      k.box(6 * bay, 7.51, 0.13, 12 * bay, 0.29, 0.29, pier)
      k.box(6 * bay, 7.69, 0.16, 12 * bay, 0.06, 0.31, steel)

      const entry = 2.5 * bay
      for (const side of [-1, 1]) {
        k.box(entry + side * 1.055, 1.34, 0.036, 0.145, 2.75, 0.28, steel)
        k.box(entry + side * 1.055, 0.116, 0.043, 0.155, 0.24, 0.29, '#626768')
      }
      k.box(entry, 2.72, 0.28, 2.31, 0.11, 0.81, steel)
      k.box(entry, 3.11, 0.035, 2.79, 0.56, 0.15, '#445051')
      k.sign(entry, 3.11, 0.118, 2.64, 0.32, 'COMMUNITY ROOMS', 'transparent', '#eceae1', 0, { height: 0.8 })
    })
  },
} satisfies BuildingDetail
