import { onEdge } from '../regional/regentRoad'
import { planted, storeys, type Run } from '../regional/youngsCourtParts'
import type { BuildingDetail } from './types'

// West and north ranges of Young's Court, Emmanuel College. The bay comes from
// the south block, which was photographed. The spacing on these sides, the stair
// doors and the rooflights are estimates. See ../regional/youngsCourtParts.ts.
const sides: [runs: Run[], doors?: number[]][] = [
  [[[0.6, 22.7, 7]]], // Service lane
  [[[0.4, 7.9, 2]]], // Towards Park Terrace
  [[[0.8, 22, 6]], [1, 4]], // Court
  [[[1, 4.6, 1]]],
  [[[1, 8.2, 2]]],
  [[[0.7, 17.2, 5]]], // Towards the older gardens
  [[[0.4, 7.7, 2]]],
]
const model: BuildingDetail = {
  id: 'r17359664',
  name: 'Young’s Court',
  aliases: ["Young's Court", 'Emmanuel College Young’s Court'],
  view: [535.4, 171.4, 540.5, 160, 6],
  wall: 'stock:#ffc49c',
  eaves: 11.2,
  roofRise: 0,
  mass(k, site) {
    const ring = site.points
    if (ring.length !== sides.length) return false
    sides.forEach(([runs, doors], i) =>
      onEdge(k, ring[i], ring[(i + 1) % ring.length], (w) => storeys(k, w, runs, i, doors))
    )
    planted(k, ring, [
      [534.5, 149.6],
      [527, 134.3],
    ])
    return true
  },
}
export default model
