import { onEdge } from '../regional/regentRoad'
import { planted, stairSide, storeys } from '../regional/youngsCourtParts'
import type { BuildingDetail } from './types'

// South block of Young's Court on Park Terrace. The street front and its east
// side follow the photograph of 28 May 2023. The other two sides repeat the bay.
// See ../regional/youngsCourtParts.ts.
const model: BuildingDetail = {
  id: 'r17359664.3',
  name: 'Young’s Court, Park Terrace range',
  partOf: 'r17359664',
  view: [565.5, 154, 557, 152, 5.6],
  wall: 'stock:#ffc49c',
  eaves: 11.2,
  roofRise: 0,
  mass(k, site) {
    const [a, b, c, d] = site.points
    if (site.points.length !== 4) return false
    onEdge(k, a, b, (w) => storeys(k, w, [[0.15, w - 0.15, 5]], 2))
    onEdge(k, b, c, (w) => stairSide(k, w))
    onEdge(k, c, d, (w) => storeys(k, w, [[0.8, w - 0.8, 4]], 1, [2]))
    onEdge(k, d, a, (w) => storeys(k, w, [[0.8, w - 0.8, 3]], 3))
    planted(k, site.points, [
      [554.5, 150],
      [550, 146.6],
    ])
    return true
  },
}
export default model
