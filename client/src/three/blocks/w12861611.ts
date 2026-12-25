import { twinPavilion } from '../regional/bulstrodePavilion'
import type { BuildingDetail } from './types'

// Pavilion B, 2000, the long curved one towards Wilberforce Road.
// Sources and what is measured: ../regional/bulstrodePavilion.ts.
const model: BuildingDetail = {
  id: 'w12861611',
  name: 'Pavilion B, Centre for Mathematical Sciences',
  aliases: ['Märit and Hans Rausing Pavilion'],
  partOf: 'w12861748',
  view: [-1125, -752, -1118, -722, 6],
  wall: 'stock:#ecca92',
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    // Another outline falls back to the default building
    if (site.points.length !== 23) return false
    twinPavilion(k, site)
    return true
  },
}
export default model
