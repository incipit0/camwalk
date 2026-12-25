import { barFence, cycleRow, gabledShelter } from '../regional/stEdmundsCycles'
import { collegeYaw } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// Open cycle shelter whose south gable faces the lawn beside the Flats.
// Local X follows the lawn front, local Z runs south under the ridge.
const w = 5.08,
  l = 11.08

const model: BuildingDetail = {
  id: 'w147318793',
  name: 'St Edmund’s College cycle shelter by the Flats',
  partOf: 'w60375445',
  view: [-606.6, -1038.4, -609.2, -1044.2, 1.7],
  wall: 'matte:#5a5d60',
  roof: 'slate:#85796f',
  eaves: 2.12,
  roofRise: 0.86,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [x, z] = site.points[2]
    k.at(x, 0, z, collegeYaw, () => {
      gabledShelter(k, w, l)
      barFence(k, 0.32, 0.5, 0.32, l - 0.55)
      barFence(k, w - 0.32, 0.5, w - 0.32, l - 0.55)
      barFence(k, 0.32, l - 0.55, w - 0.32, l - 0.55)
      barFence(k, 0.32, 0.5, w - 0.32, 0.5)
      k.box(1.75, 1.05, l - 0.5, 0.1, 0.16, 0.05, 'metal:#b4b6b5')
      cycleRow(k, 1.4, 1.2, l - 1.25, 0.95, (i) => [1, 0, 1, 1, 0, 1, 0, 0, 1, 1][i % 10])
      cycleRow(k, w - 1.4, 1.2, l - 1.25, 0.95, (i) => [0, 1, 1, 0, 1, 0, 1, 0, 1, 1][i % 10])
    })
    return true
  },
}
export default model
