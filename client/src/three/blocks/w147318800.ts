import { barFence, cycleRow, gabledShelter } from '../regional/stEdmundsCycles'
import { collegeYaw } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// Long cycle shelter between the overflow car park and the Richard Laws
// Building. Its ridge runs east to west, square to its shorter neighbour.
const w = 5.15,
  l = 18

const model: BuildingDetail = {
  id: 'w147318800',
  name: 'St Edmund’s College cycle shelter by the car park',
  partOf: 'w60375445',
  view: [-637.2, -1050.6, -628.4, -1054, 1.7],
  wall: 'matte:#5a5d60',
  roof: 'slate:#85796f',
  eaves: 2.12,
  roofRise: 0.86,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [x, z] = site.points[2]
    // Local Z runs east along the ridge, local X north across the shelter.
    k.at(x, 0, z, collegeYaw, () =>
      k.at(0, 0, w + 0.05, Math.PI / 2, () => {
        gabledShelter(k, w, l, { bays: 6 })
        barFence(k, 0.32, l - 6.6, 0.32, l - 0.5)
        barFence(k, 0.32, l - 0.5, w - 0.32, l - 0.5)
        barFence(k, w - 0.32, 0.5, w - 0.32, l - 0.5, 2.05, 0.2)
        k.box(0.3, 1.62, l - 3.4, 0.012, 0.3, 0.21, '#e9e9e4')
        // Three hoops to a bay keep the bicycles clear of the posts.
        cycleRow(k, 1.4, 0.78, 15.28, 0.96, (i) => [0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1][i % 11])
        cycleRow(k, w - 1.4, 0.78, 15.28, 0.96, (i) => [0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0][i % 11])
      })
    )
    return true
  },
}
export default model
