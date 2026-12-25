import { band, panel, pierced, wall } from '../regional/libraryParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Store between the Gatehouse and the community centre, with louvred doors to the
// street. Plan and views of September 2023:
//   https://www.rocktownsend.co.uk/community-projects/mill-road-community-centre-cambridge
// The height is an estimate.
const brick = 'stock:#b9a48e',
  grey = 'metal:#7c8183',
  top = 3
const model: BuildingDetail = {
  id: 'w1062467399',
  name: 'Mill Road Community Centre, store',
  partOf: 'w1005422081',
  view: [1560, 486.6, 1558.2, 493.8, 1.8],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, { points }) {
    if (points.length !== 4) return false
    points.forEach((a, i) =>
      wall(k, a, points[(i + 1) % 4], (w) => {
        const n = w / 2
        band(k, -n - 0.03, n + 0.03, top - 0.02, top + 0.06, 0.05, 'metal:#b4b7b5')
        if (i !== 1) return panel(k, -n, n, -0.3, top, brick)
        pierced(k, [-n, n], [-0.3, top], [[-1.55, 1.55, 0, 2.35]], brick)
        panel(k, -1.55, 1.55, 0, 2.35, 'metal:#5d6264', -0.1)
        for (const x of [-1.5, 0, 1.5]) k.box(x, 1.17, -0.06, 0.08, 2.35, 0.08, grey)
        for (let j = 0; j < 15; j++) k.box(0, 0.12 + j * 0.155, -0.075, 3, 0.05, 0.07, grey, 0.5)
      })
    )
    sheet(
      k,
      points.map(([x, z]): P3 => [x, top, z]),
      '#8b8d89'
    )
    return true
  },
}
export default model
