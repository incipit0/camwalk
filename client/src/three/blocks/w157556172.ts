import { gisborneRange, white } from '../regional/leysPeterhouse'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// North range of Gisborne Court. Sources and estimates are with the shared
// parts in regional/leysPeterhouse.ts.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8242173.html
export default {
  id: 'w157556172',
  name: 'Gisborne Court, Peterhouse',
  partOf: 'w157556168',
  view: [5.3, 397.2, -2.9, 368.1, 5],
  wall: white,
  eaves: 7.3,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10 || !near(p[0], -5.8, 369.3)) return false
    gisborneRange(k, site, [p[0], p[7], p[8], p[9]], false)
    return true
  },
} satisfies BuildingDetail
